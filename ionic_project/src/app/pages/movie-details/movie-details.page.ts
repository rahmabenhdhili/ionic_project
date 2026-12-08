import { Component, OnInit, computed, inject, signal } from '@angular/core';   
import { ActivatedRoute } from '@angular/router';
import {
  IonContent, IonBackButton, IonButtons, IonIcon, IonButton, ToastController   
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  star, timeOutline, calendarOutline, personOutline, sadOutline, refreshOutline, filmOutline,
  heart, heartOutline                                                            // + 2 icônes
} from 'ionicons/icons';

import { Tmdb } from '../../services/tmdb';
import { MovieDetails } from '../../models/movie.model';
import { Auth } from '../../services/auth';              // + 2 imports
import { Favorites } from '../../services/favorites';
import { CustomMovies } from '../../services/custom-movies';

@Component({
  selector: 'app-movie-details',
  templateUrl: './movie-details.page.html',
  styleUrls: ['./movie-details.page.scss'],
  imports: [IonContent, IonBackButton, IonButtons, IonIcon, IonButton]
})
export class MovieDetailsPage implements OnInit {

  movie   = signal<MovieDetails | null>(null);
  loading = signal(true);
  error   = signal('');

  private movieId = 0;
    // ---------- Favoris ----------
  private authService = inject(Auth);
  private favService = inject(Favorites);
  private toastCtrl = inject(ToastController);
  private customService = inject(CustomMovies);
  isFavorite = signal(false);     // ce film est-il dans ma playlist ?
  busy = signal(false);           // clic en cours de traitement

  // ---------- Valeurs calculées à partir du film ----------

  // Les 15 premiers acteurs de la distribution
  cast = computed(() => this.movie()?.credits.cast.slice(0, 15) ?? []);

  // Le ou les réalisateurs (dans l'équipe technique)
  directors = computed(() =>
    (this.movie()?.credits.crew ?? [])
      .filter(person => person.job === 'Director')
      .map(person => person.name)
      .join(', ')
  );

  year = computed(() => this.movie()?.release_date?.slice(0, 4) ?? '');

  // 135 min → "2 h 15"
  duration = computed(() => {
    const minutes = this.movie()?.runtime ?? 0;
    if (!minutes) return '';
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return h ? `${h} h ${m.toString().padStart(2, '0')}` : `${m} min`;
  });

  percent = computed(() => Math.round((this.movie()?.vote_average ?? 0) * 10));

  ratingColor = computed(() => {
    const value = this.percent();
    if (value >= 70) return '#34d399';
    if (value >= 50) return '#fbbf24';
    return '#f87171';
  });

  // Injection des dépendances via le constructeur (méthode du cours)
  constructor(
    private route: ActivatedRoute,
    public tmdb: Tmdb
  ) {
        addIcons({
      star, timeOutline, calendarOutline, personOutline, sadOutline, refreshOutline, filmOutline,
      heart, heartOutline
    });
  }

  ngOnInit() {
    // L'id du film vient de l'URL : /movies/:id
    this.movieId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadMovie();
  }

 async loadMovie() {
  this.loading.set(true);
  this.error.set('');

  // Film ajouté par l'admin ? On le lit dans Firestore au lieu de TMDB
  if (this.customService.isCustom(this.movieId)) {
    try {
      const custom = await this.customService.getById(this.movieId);

      if (!custom) throw new Error('introuvable');

      this.movie.set(custom);
      this.loading.set(false);
      this.checkFavorite(custom.id);
    } catch {
      this.error.set("Ce film n'existe pas.");
      this.loading.set(false);
    }

    return;
  }

  // Sinon, on récupère le film depuis TMDB
  this.tmdb.getMovieDetails(this.movieId).subscribe({
    next: (movie) => {
      this.movie.set(movie);
      this.loading.set(false);
      this.checkFavorite(movie.id);
    },
    error: (err) => {
      console.error('Erreur de chargement du film :', err);
      this.error.set(err?.status === 404
        ? "Ce film n'existe pas."
        : 'Impossible de charger ce film.');
      this.loading.set(false);
    }
  });
}

  // Initiales affichées quand un acteur n'a pas de photo
  initials(name: string): string {
    return name.split(' ').map(part => part[0]).slice(0, 2).join('');
  }
  // ---------- Favoris ----------

  // Au chargement : le film est-il déjà dans ma playlist ? (pour colorer le cœur)
  private async checkFavorite(movieId: number) {
    const uid = this.authService.getCurrentUser()?.uid;
    if (!uid) return;
    try {
      this.isFavorite.set(await this.favService.isFavorite(uid, movieId));
    } catch {
      this.isFavorite.set(false);
    }
  }

  // Clic sur le bouton cœur : ajoute ou retire le film de ma playlist
  async toggleFavorite() {
    const movie = this.movie();
    const uid = this.authService.getCurrentUser()?.uid;
    if (!movie || !uid) return;

    this.busy.set(true);
    try {
      if (this.isFavorite()) {
        await this.favService.remove(uid, movie.id);
        this.isFavorite.set(false);
        this.showToast('Retiré de vos favoris', 'medium');
      } else {
        await this.favService.add(uid, this.favService.fromDetails(movie));
        this.isFavorite.set(true);
        this.showToast('Ajouté à vos favoris ✓', 'success');
      }
        } catch (err: any) {
      console.error('Erreur favoris :', err?.code, err?.message);   // ← nouvelle ligne
      this.showToast('Action impossible. Réessayez.', 'danger');
    } finally {
      this.busy.set(false);
    }
  }

  private async showToast(message: string, color: 'success' | 'danger' | 'medium') {
    const toast = await this.toastCtrl.create({ message, duration: 2000, color, position: 'top' });
    await toast.present();
  }
}