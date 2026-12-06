import { Component, ChangeDetectorRef } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import {
  IonButtons, IonBackButton, IonContent, IonInput, IonButton, IonIcon, IonSpinner,
  ToastController
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  person, camera, personOutline, calendarOutline, saveOutline,
  createOutline, filmOutline, star
} from 'ionicons/icons';

import { Auth } from '../../services/auth';
import { Profile, UserProfile } from '../../services/profile';
import { Photo } from '../../services/photo';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  imports: [
    ReactiveFormsModule,
    IonButtons, IonBackButton, IonContent, IonInput, IonButton, IonIcon, IonSpinner
  ]
})
export class ProfilePage {

  form: FormGroup;
  profile: UserProfile | null = null;
  photo: string | null = null;      // photo affichée
  photoChanged = false;             // vrai si une nouvelle photo a été prise
  editing = false;                  // false = mode lecture, true = mode édition
  loading = true;                   // chargement du profil
  saving = false;                   // enregistrement en cours

  constructor(
    private fb: FormBuilder,
    private authService: Auth,
    private profileService: Profile,
    private photoService: Photo,
    private toastCtrl: ToastController,
    private cdr: ChangeDetectorRef    // pour demander à Angular de rafraîchir l'écran
  ) {
    addIcons({ person, camera, personOutline, calendarOutline, saveOutline, createOutline, filmOutline, star });

    this.form = this.fb.group({
      nom:    ['', [Validators.required, Validators.minLength(2)]],
      prenom: ['', [Validators.required, Validators.minLength(2)]],
      age:    [null, [Validators.required, Validators.min(12), Validators.max(120)]]
    });
  }

  // Appelé par Ionic à chaque arrivée sur la page : on recharge le profil
  async ionViewWillEnter() {
    this.editing = false;
    const uid = this.authService.getCurrentUser()?.uid;
    if (!uid) {
      this.loading = false;
      this.cdr.markForCheck();
      return;
    }

    this.loading = true;
    try {
      this.profile = await this.profileService.getProfile(uid);
      this.resetFromProfile();
    } catch {
      this.showToast('Impossible de charger le profil.', 'danger');
    } finally {
      this.loading = false;
      this.cdr.markForCheck();
    }
  }

  // Date d'inscription courte (ex. : déc. 2026)
  get memberSinceShort(): string {
    return this.profile?.createdAt
      ? new Date(this.profile.createdAt).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })
      : '—';
  }

  // Le bouton "Enregistrer" n'est actif que s'il y a un changement
  get hasChanges(): boolean {
    return this.form.dirty || this.photoChanged;
  }

  showError(field: string): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && control.touched;
  }

  // Passe en mode édition
  startEdit() {
    this.resetFromProfile();
    this.editing = true;
  }

  // Annule les modifications et revient en mode lecture
  cancelEdit() {
    this.resetFromProfile();
    this.editing = false;
  }

  // Remet le formulaire et la photo aux valeurs enregistrées
  private resetFromProfile() {
    if (!this.profile) return;
    this.form.reset({
      nom: this.profile.nom,
      prenom: this.profile.prenom,
      age: this.profile.age
    });
    this.photo = this.profile.photoURL || null;
    this.photoChanged = false;
  }

  // Prendre une nouvelle photo (seulement en mode édition)
  async changePhoto() {
    if (!this.editing) return;
    try {
      this.photo = await this.photoService.takePhoto();
      this.photoChanged = true;
      this.cdr.markForCheck();
    } catch {
      // caméra fermée sans photo : on ne fait rien
    }
  }

  // Enregistrer les modifications dans Firestore
  async save() {
    const uid = this.authService.getCurrentUser()?.uid;
    if (!uid || this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;
    const { nom, prenom, age } = this.form.value;

    try {
      await this.profileService.updateProfile(uid, {
        nom,
        prenom,
        age: Number(age),
        ...(this.photoChanged && this.photo ? { photoURL: this.photo } : {})
      });

      // On met à jour l'affichage local, puis retour en mode lecture
      if (this.profile) {
        this.profile = { ...this.profile, nom, prenom, age: Number(age), photoURL: this.photo ?? '' };
      }
      this.form.markAsPristine();
      this.photoChanged = false;
      this.editing = false;
      this.showToast('Profil mis à jour ✓', 'success');
    } catch {
      this.showToast("Erreur lors de l'enregistrement.", 'danger');
    } finally {
      this.saving = false;
      this.cdr.markForCheck();
    }
  }

  private async showToast(message: string, color: 'success' | 'danger') {
    const toast = await this.toastCtrl.create({ message, duration: 2500, color, position: 'top' });
    await toast.present();
  }
}
