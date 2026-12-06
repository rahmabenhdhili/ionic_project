import { Component, inject, OnInit, signal } from '@angular/core';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonButtons, IonBackButton,
  IonGrid, IonRow, IonCol, IonCard, IonCardContent,
  IonIcon, IonSpinner, IonSearchbar,
  ToastController,
} from '@ionic/angular';

import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { imageOutline, star } from 'ionicons/icons';

import { GestionFilms } from '../../services/gestion-films';
import type { Movie } from '../../models/movie.model';

@Component({
  selector: 'app-movies',
  templateUrl: './movies.page.html',
  styleUrls: ['./movies.page.scss'],
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonButtons, IonBackButton,
    IonGrid, IonRow, IonCol, IonCard, IonCardContent,
    IonIcon, IonSpinner, IonSearchbar,
  ],
})
export class MoviesPage implements OnInit {
  tabMovies = signal<Movie[]>([]);
  chargement = signal(true);

  private filmsService = inject(GestionFilms);
  private toastCtrl = inject(ToastController);
  private router = inject(Router);

  constructor() {
    addIcons({ imageOutline, star });
  }

  ngOnInit() {
    this.charger();
  }

  async charger(texte = '') {
    this.chargement.set(true);
    try {
      const films = texte
        ? await this.filmsService.rechercherFilms(texte)
        : await this.filmsService.getFilmsPopulaires();
      this.tabMovies.set(films);
    } catch {
      this.presentToast('Impossible de charger les films', 'danger');
    } finally {
      this.chargement.set(false);
    }
  }

  rechercher(event: CustomEvent) {
    this.charger((event.detail.value ?? '').trim());
  }

  goToDetails(id: number) {
    this.router.navigate(['/movies', id]);
  }

  affiche(film: Movie) {
    return this.filmsService.urlImage(film.poster_path);
  }

  annee(film: Movie) {
    return film.release_date ? film.release_date.slice(0, 4) : '';
  }

  async presentToast(msg: string, cl: string) {
    const toast = await this.toastCtrl.create({
      message: msg,
      duration: 2000,
      position: 'bottom',
      color: cl,
    });
    await toast.present();
  }
}