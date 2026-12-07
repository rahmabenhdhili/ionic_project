import { Component, OnInit, inject, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  IonContent, IonButtons, IonBackButton, IonInput, IonTextarea, IonSelect, IonSelectOption,
  IonButton, IonChip, IonIcon, IonSpinner, AlertController, ToastController
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { addOutline, closeCircle, trashOutline, filmOutline } from 'ionicons/icons';
import { firstValueFrom } from 'rxjs';                                
import { normalizeTitle } from '../../utils/normalize';              
import { Tmdb } from '../../services/tmdb';
import { CustomMovies } from '../../services/custom-movies';
import { CustomMovie } from '../../models/custom-movie.model';
import { Genre } from '../../models/movie.model';

@Component({
  selector: 'app-admin-movies',
  templateUrl: './admin-movies.page.html',
  styleUrls: ['./admin-movies.page.scss'],
  imports: [
    FormsModule,
    ReactiveFormsModule,
    IonContent, IonButtons, IonBackButton, IonInput, IonTextarea, IonSelect, IonSelectOption,
    IonButton, IonChip, IonIcon, IonSpinner
  ]
})
export class AdminMoviesPage implements OnInit {

  // Injection des dépendances avec inject() (comme dans le TP2)
  private tmdb = inject(Tmdb);
  private moviesService = inject(CustomMovies);
  private toastCtrl = inject(ToastController);
  private alertCtrl = inject(AlertController);
  public tmdbService = this.tmdb;                 // pour afficher les images dans le HTML

  // ---------- Le formulaire (ReactiveForm, comme AddCoursePage) ----------
  addMovieForm = new FormGroup({
    title:        new FormControl('', [Validators.required, Validators.minLength(2)]),
    release_date: new FormControl('', [Validators.required]),                    // "AAAA-MM-JJ"
    overview:     new FormControl('', [Validators.required, Validators.minLength(10)]),
    vote_average: new FormControl(7, [Validators.required, Validators.min(0), Validators.max(10)]),
    runtime:      new FormControl(120, [Validators.required, Validators.min(1)]),
    poster_path:  new FormControl(''),                                           // adresse (URL) de l'affiche
    genreIds:     new FormControl<number[]>([], [Validators.required])
  });

  // ---------- Acteurs (chips, comme les mots-clés du TP2) ----------
  inputActor = '';
  tabActors: string[] = [];

  // ---------- État de la page ----------
  tabGenres = signal<Genre[]>([]);          // liste des genres (vient de TMDB)
  tabMovies = signal<CustomMovie[]>([]);    // films déjà ajoutés par l'admin
  loading = signal(true);
  saving = signal(false);
  duplicateMsg = signal('');                // message affiché si le film existe déjà

  constructor() {
    addIcons({ addOutline, closeCircle, trashOutline, filmOutline });
  }

  ngOnInit() {
    this.tmdb.getGenres().subscribe({ next: (genres) => this.tabGenres.set(genres) });
    this.loadMovies();
  }

  async loadMovies() {
    this.loading.set(true);
    try {
      this.tabMovies.set(await this.moviesService.getAll());
    } catch {
      this.showToast('Impossible de charger les films.', 'danger');
    } finally {
      this.loading.set(false);
    }
  }

  // ---------- Acteurs ----------
  addActor() {
    const name = this.inputActor.trim();
    if (!name) return;
    if (this.tabActors.some(a => a.toLowerCase() === name.toLowerCase())) {
      this.showToast('Acteur déjà ajouté', 'danger');
    } else {
      this.tabActors.push(name);
    }
    this.inputActor = '';
  }

  deleteActor(i: number) {
    this.tabActors.splice(i, 1);
  }

  // ---------- Enregistrer le film ----------
  async submitHandler() {
    if (this.addMovieForm.invalid) {
      this.addMovieForm.markAllAsTouched();
      return;
    }
    const v = this.addMovieForm.value;
    // ---------- Vérification des doublons (AVANT d'écrire dans Firestore) ----------
    this.duplicateMsg.set('');
    this.saving.set(true);
    const duplicate = await this.findDuplicate(v.title!, Number(v.release_date!.slice(0, 4)));
    if (duplicate) {
      this.duplicateMsg.set(duplicate);
      this.saving.set(false);
      return;
    }
    // Les noms de genres viennent de la liste TMDB (id → nom)
    const genres = this.tabGenres().filter(g => v.genreIds!.includes(g.id));

    const movie: CustomMovie = {
      id: Date.now(),                                   // id unique, énorme : jamais en conflit avec TMDB
      title: v.title!.trim(),
      tagline: '',
      overview: v.overview!.trim(),
      poster_path: v.poster_path?.trim() || null,
      backdrop_path: null,
      release_date: v.release_date!,
      runtime: Number(v.runtime),
      vote_average: Number(v.vote_average),
      vote_count: 0,
      genres,
      credits: {
        // id négatif = fictif : le matching compare les acteurs par leur NOM
        cast: this.tabActors.map((name, i) => ({ id: -(i + 1), name, character: '', profile_path: null })),
        crew: []
      },
      createdAt: Date.now()
    };

    
    try {
      await this.moviesService.add(movie);
      this.showToast('Film ajouté au catalogue ✓', 'success');
      this.tabMovies.update(list => [movie, ...list]);   // on l'affiche tout de suite
      this.resetForm();
    } catch (err: any) {
      console.error('Erreur ajout film :', err?.code, err?.message);
      this.showToast("Ajout impossible (êtes-vous admin ?).", 'danger');
    } finally {
      this.saving.set(false);
    }
  }
  // Retourne un message si le film existe déjà, sinon null.
  // Deux films sont "le même" s'ils ont le même titre (normalisé) ET la même année.
  private async findDuplicate(title: string, year: number): Promise<string | null> {
    const key = normalizeTitle(title);

    // 1) Déjà ajouté par un admin ? (liste déjà en mémoire : aucune requête)
    const local = this.tabMovies().find(m =>
      normalizeTitle(m.title) === key && Number(m.release_date.slice(0, 4)) === year
    );
    if (local) return `« ${local.title} » (${year}) a déjà été ajouté au catalogue.`;

    // 2) Existe-t-il déjà sur TMDB ? (une seule requête)
    try {
      const found = await firstValueFrom(this.tmdb.findByTitleAndYear(title, year));
      if (found) return `« ${found.title} » (${year}) existe déjà dans la base TMDB : inutile de l'ajouter.`;
    } catch {
      // TMDB injoignable : on ne bloque pas l'admin pour autant
    }
    return null;
  }
  private resetForm() {
    this.addMovieForm.reset({ title: '', release_date: '', overview: '', vote_average: 7, runtime: 120, poster_path: '', genreIds: [] });
    this.tabActors = [];
    this.duplicateMsg.set('');
  }

  // ---------- Supprimer un film (avec confirmation) ----------
  async confirmDelete(movie: CustomMovie) {
    const alert = await this.alertCtrl.create({
      cssClass: 'logout-alert',
      header: 'Supprimer ce film ?',
      message: `« ${movie.title} » disparaîtra du catalogue.`,
      buttons: [
        { text: 'Annuler', role: 'cancel', cssClass: 'btn-cancel' },
        { text: 'Supprimer', role: 'confirm', cssClass: 'btn-logout', handler: () => this.deleteMovie(movie) }
      ]
    });
    await alert.present();
  }

  private async deleteMovie(movie: CustomMovie) {
    try {
      await this.moviesService.remove(movie.id);
      this.tabMovies.update(list => list.filter(m => m.id !== movie.id));
      this.showToast('Film supprimé', 'success');
    } catch {
      this.showToast('Suppression impossible.', 'danger');
    }
  }

  private async showToast(message: string, color: 'success' | 'danger') {
    const toast = await this.toastCtrl.create({ message, duration: 2200, color, position: 'top' });
    await toast.present();
  }
}
