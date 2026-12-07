import { Component, ChangeDetectorRef } from '@angular/core';
import {
  IonContent, IonButtons, IonBackButton, IonSearchbar, IonButton, IonIcon, IonSpinner,
  AlertController, ToastController
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  person, peopleOutline, checkmarkCircleOutline, banOutline,
  refreshOutline, lockOpenOutline, lockClosedOutline, star
} from 'ionicons/icons';

import { Users } from '../../services/users';
import { Auth } from '../../services/auth';
import { UserProfile } from '../../services/profile';

type Filter = 'all' | 'active' | 'disabled';

@Component({
  selector: 'app-admin-users',
  templateUrl: './admin-users.page.html',
  styleUrls: ['./admin-users.page.scss'],
  imports: [IonContent, IonButtons, IonBackButton, IonSearchbar, IonButton, IonIcon, IonSpinner]
})
export class AdminUsersPage {

  users: UserProfile[] = [];
  loading = true;
  search = '';
  filter: Filter = 'all';
  busyUid: string | null = null;     // utilisateur en cours de modification
  myUid: string | undefined;         // l'admin connecté (il ne peut pas se désactiver)

  // Injection des dépendances via le constructeur (méthode du cours)
  constructor(
    private usersService: Users,
    private authService: Auth,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
    private cdr: ChangeDetectorRef    // pour rafraîchir l'écran après un await
  ) {
    addIcons({
      person, peopleOutline, checkmarkCircleOutline, banOutline,
      refreshOutline, lockOpenOutline, lockClosedOutline, star
    });
  }

  // Appelé par Ionic à chaque arrivée sur la page
  ionViewWillEnter() {
    this.myUid = this.authService.getCurrentUser()?.uid;
    this.load();
  }

  // Charger la liste depuis Firestore
  async load() {
    this.loading = true;
    this.cdr.markForCheck();
    try {
      this.users = await this.usersService.getAll();
    } catch {
      this.showToast('Impossible de charger les utilisateurs.', 'danger');
    } finally {
      this.loading = false;
      this.cdr.markForCheck();
    }
  }

  // ---------- Compteurs ----------
  get activeCount(): number {
    return this.users.filter(u => !u.disabled).length;
  }

  get disabledCount(): number {
    return this.users.filter(u => u.disabled).length;
  }

  // ---------- Liste filtrée (recherche + filtre) ----------
  get filtered(): UserProfile[] {
    const s = this.search.trim().toLowerCase();
    return this.users.filter(u => {
      const okFilter =
        this.filter === 'all' ||
        (this.filter === 'active' && !u.disabled) ||
        (this.filter === 'disabled' && u.disabled);
      const okSearch =
        !s || `${u.prenom} ${u.nom} ${u.email}`.toLowerCase().includes(s);
      return okFilter && okSearch;
    });
  }

  onSearch(value: string | null | undefined) {
    this.search = value ?? '';
  }

  setFilter(f: Filter) {
    this.filter = f;
  }

  // ---------- Désactiver / réactiver ----------

  // Demande une confirmation avant de changer le statut
  async toggle(user: UserProfile) {
    const disable = !user.disabled;

    const alert = await this.alertCtrl.create({
      cssClass: 'logout-alert',          // même style que l'alerte de déconnexion (global.scss)
      header: disable ? 'Désactiver ce compte ?' : 'Réactiver ce compte ?',
      message: disable
        ? `${user.prenom} ${user.nom} ne pourra plus se connecter. Ses données sont conservées.`
        : `${user.prenom} ${user.nom} pourra de nouveau se connecter.`,
      buttons: [
        { text: 'Annuler', role: 'cancel', cssClass: 'btn-cancel' },
        {
          text: disable ? 'Désactiver' : 'Réactiver',
          role: 'confirm',
          cssClass: 'btn-logout',
          handler: () => { this.applyToggle(user, disable); }
        }
      ]
    });
    await alert.present();
  }

  // Écrit le nouveau statut dans Firestore (on ne supprime jamais l'utilisateur)
  private async applyToggle(user: UserProfile, disable: boolean) {
    this.busyUid = user.uid;
    this.cdr.markForCheck();
    try {
      await this.usersService.setDisabled(user.uid, disable);
      user.disabled = disable;
      this.showToast(disable ? 'Compte désactivé' : 'Compte réactivé', 'success');
    } catch {
      this.showToast('Action impossible.', 'danger');
    } finally {
      this.busyUid = null;
      this.cdr.markForCheck();
    }
  }

  private async showToast(message: string, color: 'success' | 'danger') {
    const toast = await this.toastCtrl.create({ message, duration: 2500, color, position: 'top' });
    await toast.present();
  }
}
