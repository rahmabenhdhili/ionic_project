import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent, IonButtons, IonBackButton, IonButton, IonIcon, IonSpinner, ToastController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { heart, trashOutline, filmOutline, star } from 'ionicons/icons';

import { Auth } from '../../services/auth';
import { Favorites } from '../../services/favorites';
import { Tmdb } from '../../services/tmdb';
import { FavoriteMovie } from '../../models/favorite.model';

@Component({
  selector: 'app-favorites',
  templateUrl: './favorites.page.html',
  styleUrls: ['./favorites.page.scss'],
  imports: [RouterLink, IonContent, IonButtons, IonBackButton, IonButton, IonIcon, IonSpinner]
})
export class FavoritesPage {

  private authService = inject(Auth);
  private favService = inject(Favorites);
  private toastCtrl = inject(ToastController);
  public tmdb = inject(Tmdb);

  tabFavorites = signal<FavoriteMovie[]>([]);
  loading = signal(true);

  constructor() {
    addIcons({ heart, trashOutline, filmOutline, star });
  }

  // Appelé par Ionic à chaque arrivée sur la page : on recharge la playlist
  async ionViewWillEnter() {
    const uid = this.authService.getCurrentUser()?.uid;
    if (!uid) return;

    this.loading.set(true);
    try {
      this.tabFavorites.set(await this.favService.getMine(uid));
    } catch {
      this.showToast('Impossible de charger vos favoris.', 'danger');
    } finally {
      this.loading.set(false);
    }
  }

  async remove(movie: FavoriteMovie, event: Event) {
    event.preventDefault();      // le bouton est dans un lien : on bloque la navigation
    event.stopPropagation();

    const uid = this.authService.getCurrentUser()?.uid;
    if (!uid) return;

    try {
      await this.favService.remove(uid, movie.id);
      this.tabFavorites.update(list => list.filter(m => m.id !== movie.id));
      this.showToast('Film retiré de vos favoris', 'success');
    } catch {
      this.showToast('Action impossible.', 'danger');
    }
  }

  year(movie: FavoriteMovie): string {
    return movie.release_date ? movie.release_date.slice(0, 4) : '—';
  }

  private async showToast(message: string, color: 'success' | 'danger') {
    const toast = await this.toastCtrl.create({ message, duration: 2500, color, position: 'top' });
    await toast.present();
  }
}