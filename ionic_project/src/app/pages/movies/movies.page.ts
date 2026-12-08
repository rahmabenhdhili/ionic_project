import { Component, OnInit, computed, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  IonContent, IonSearchbar, IonIcon, IonButton,
  IonInfiniteScroll, IonInfiniteScrollContent,
  IonRefresher, IonRefresherContent,
  InfiniteScrollCustomEvent, RefresherCustomEvent,
  AlertController
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  logOutOutline, personCircleOutline, star, playCircle, searchOutline, sadOutline, refreshOutline, filmOutline,
  shieldCheckmarkOutline, heartOutline, peopleOutline, addCircleOutline
} from 'ionicons/icons';
import { Observable } from 'rxjs';

import { Tmdb } from '../../services/tmdb';
import { Auth } from '../../services/auth';
import { Profile } from '../../services/profile';
import { CustomMovies } from '../../services/custom-movies';
import { Genre, Movie, MoviePage } from '../../models/movie.model';

@Component({
  selector: 'app-movies',
  templateUrl: './movies.page.html',
  styleUrls: ['./movies.page.scss'],
  imports: [
    RouterLink,
    IonContent, IonSearchbar, IonIcon, IonButton,
    IonInfiniteScroll, IonInfiniteScrollContent,
    IonRefresher, IonRefresherContent
  ]
})
export class MoviesPage implements OnInit {

  // ---------- État de la page (signaux : l'écran se met à jour tout seul) ----------
  tabMovies     = signal<Movie[]>([]);
  tabGenres     = signal<Genre[]>([]);
  query         = signal('');                  // texte de la recherche
  selectedGenre = signal<Genre | null>(null);  // genre choisi (null = tous)
  loading       = signal(true);
  error         = signal('');
  isAdmin       = signal(false);               // vrai si l'utilisateur connecté est admin

  private page = 1;
  private totalPages = 1;
  private loaded = false;                      // vrai après le premier chargement

  // Cartes grises affichées pendant le chargement
  skeletons = Array.from({ length: 8 });

  // ---------- Valeurs calculées ----------

  // La recherche TMDB ne filtre pas par genre : on filtre nous-mêmes les résultats
  visibleMovies = computed(() => {
    const genre = this.selectedGenre();
    const movies = this.tabMovies();
    return this.query() && genre
      ? movies.filter(movie => movie.genre_ids.includes(genre.id))
      : movies;
  });

  // Film mis en avant en haut de la page (seulement sur la liste "Populaires")
  featured = computed(() =>
    this.query() || this.selectedGenre()
      ? null
      : this.tabMovies().find(movie => movie.backdrop_path) ?? null
  );

  // Titre de la section affichée sous les filtres
  sectionTitle = computed(() => {
    if (this.query()) return `Résultats pour « ${this.query()} »`;
    return this.selectedGenre()?.name ?? 'Place à la découverte';
  });

  // Accès rapide au nom d'un genre à partir de son id
  private genreNames = computed(() =>
    new Map(this.tabGenres().map(genre => [genre.id, genre.name]))
  );

  // Injection des dépendances via le constructeur (méthode du cours)
  constructor(
    public tmdb: Tmdb,
    private authService: Auth,
    private profileService: Profile,
    private customService: CustomMovies,
    private router: Router,
    private alertCtrl: AlertController
  ) {
    addIcons({
      logOutOutline, personCircleOutline, star, playCircle, searchOutline, sadOutline, refreshOutline, filmOutline,
      shieldCheckmarkOutline, heartOutline, peopleOutline, addCircleOutline
    });
  }

  ngOnInit() {
    this.tmdb.getGenres().subscribe({
      next: (genres) => this.tabGenres.set(genres)
    });
    this.loadMovies();
  }

  // ---------- Rôle de l'utilisateur (bouton Administration) ----------

  // Appelé par Ionic à chaque arrivée sur la page : on revérifie le rôle
  ionViewWillEnter() {
    this.checkAdmin();
    // Retour sur la page (ex. après un ajout par l'admin) : on recharge ses films
    if (this.loaded) this.refreshCustomMovies();
  }

  // Lit le profil dans Firestore et regarde si role === 'admin'
  private async checkAdmin() {
    const uid = this.authService.getCurrentUser()?.uid;
    if (!uid) {
      this.isAdmin.set(false);
      return;
    }
    try {
      const profile = await this.profileService.getProfile(uid);
      this.isAdmin.set(profile?.role === 'admin');
    } catch {
      this.isAdmin.set(false);
    }
  }

  // ---------- Chargement des films ----------

  // Choisit la bonne requête selon la recherche / le genre sélectionné
  private request(page: number): Observable<MoviePage> {
    const query = this.query();
    const genre = this.selectedGenre();

    if (query) return this.tmdb.searchMovies(query, page);
    if (genre) return this.tmdb.getMoviesByGenre(genre.id, page);
    return this.tmdb.getPopular(page);
  }

  // Recharge la liste depuis la première page
  loadMovies(onDone?: () => void) {
    this.page = 1;
    this.loading.set(true);
    this.error.set('');

    this.request(1).subscribe({
      next: async (response) => {
        // Les films ajoutés par l'admin passent en premier
        const custom = await this.customMovies();

        this.tabMovies.set([...custom, ...response.results]);
        this.totalPages = response.total_pages;
        this.loading.set(false);
        this.loaded = true;
        onDone?.();
      },
      error: (err) => {
        console.error('Erreur de chargement des films :', err);
        this.error.set(err?.status === 401
          ? 'Le token TMDB est manquant ou invalide (voir environment.ts).'
          : 'Impossible de charger les films. Vérifiez votre connexion.');
        this.loading.set(false);
        onDone?.();
      }
    });
  }

  // Films ajoutés par l'admin (filtrés selon la recherche ou le genre choisi)
  private async customMovies(): Promise<Movie[]> {
    try {
      const query = this.query().toLowerCase();
      const genre = this.selectedGenre();

      return (await this.customService.getAll())
        .map(m => this.customService.toMovie(m))
        .filter(m => !query || m.title.toLowerCase().includes(query))
        .filter(m => !genre || m.genre_ids.includes(genre.id));
    } catch {
      return [];
    }
  }

  // Met à jour seulement les films de l'admin, sans recharger toute la liste TMDB
  private async refreshCustomMovies() {
    const custom = await this.customMovies();
    this.tabMovies.update(list => [
      ...custom,
      ...list.filter(m => !this.customService.isCustom(m.id))
    ]);
  }

  // Défilement infini : ajoute la page suivante à la fin de la liste
  loadMore(event: InfiniteScrollCustomEvent) {
    if (this.page >= this.totalPages) {
      event.target.complete();
      return;
    }

    this.page++;
    this.request(this.page).subscribe({
      next: (response) => {
        // On évite les doublons (TMDB en renvoie parfois d'une page à l'autre)
        const ids = new Set(this.tabMovies().map(movie => movie.id));
        const news = response.results.filter(movie => !ids.has(movie.id));
        this.tabMovies.update(movies => [...movies, ...news]);
        event.target.complete();
      },
      error: () => event.target.complete()
    });
  }

  // Tirer vers le bas pour actualiser
  refresh(event: RefresherCustomEvent) {
    this.loadMovies(() => event.target.complete());
  }

  // ---------- Actions de l'utilisateur ----------

  // Recherche (le debounce du searchbar évite une requête à chaque lettre)
  onSearch(value: string | null | undefined) {
    this.query.set((value ?? '').trim());
    this.loadMovies();
  }

  // Clic sur un genre (un 2e clic sur le même genre l'enlève)
  selectGenre(genre: Genre | null) {
    this.selectedGenre.set(this.selectedGenre()?.id === genre?.id ? null : genre);
    // Pendant une recherche, le filtre se fait sur place, pas besoin de recharger
    if (!this.query()) this.loadMovies();
  }

  // ---------- Déconnexion (reprise de l'ancienne page Home) ----------

  // Demande une confirmation avant de se déconnecter
  async confirmLogout() {
    const alert = await this.alertCtrl.create({
      cssClass: 'logout-alert',                  // style personnalisé (global.scss)
      header: 'Déconnexion',
      message: 'Voulez-vous vraiment vous déconnecter ?',
      buttons: [
        { text: 'Annuler', role: 'cancel', cssClass: 'btn-cancel' },
        { text: 'Se déconnecter', role: 'confirm', cssClass: 'btn-logout', handler: () => this.logout() }
      ]
    });
    await alert.present();
  }

  // Déconnexion puis retour à la page Login
  private async logout() {
    await this.authService.logout();
    this.isAdmin.set(false);
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }

  // ---------- Aides pour l'affichage ----------

  year(movie: Movie): string {
    return movie.release_date ? movie.release_date.slice(0, 4) : '—';
  }

  firstGenres(movie: Movie, count: number = 1): string {
    return movie.genre_ids
      .slice(0, count)
      .map(id => this.genreNames().get(id))
      .filter(Boolean)
      .join(' · ');
  }

  // Note sur 10 → pourcentage (pour l'anneau de couleur)
  percent(movie: Movie): number {
    return Math.round(movie.vote_average * 10);
  }

  // Couleur de l'anneau selon la note
  ratingColor(movie: Movie): string {
    const value = this.percent(movie);
    if (value >= 70) return '#34d399';
    if (value >= 50) return '#fbbf24';
    return '#f87171';
  }
}
