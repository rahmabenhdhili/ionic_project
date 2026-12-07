import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonButtons, IonButton, IonIcon,
  AlertController
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { logOutOutline, filmOutline, arrowForward } from 'ionicons/icons';

import { Auth } from '../services/auth';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [RouterLink, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonButton, IonIcon],
})
export class HomePage {

  constructor(
    private authService: Auth,
    private router: Router,
    private alertCtrl: AlertController
  ) {
     addIcons({ logOutOutline, filmOutline, arrowForward });
  }

  // E-mail de l'utilisateur connecté
  get email(): string {
    return this.authService.getCurrentUser()?.email ?? '';
  }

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
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}
