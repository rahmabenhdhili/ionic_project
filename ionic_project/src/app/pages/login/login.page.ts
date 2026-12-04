import { Component } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonContent, IonInput, IonInputPasswordToggle, IonButton, IonIcon,
  ToastController
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { filmOutline, mailOutline, lockClosedOutline, arrowForward } from 'ionicons/icons';

import { Auth } from '../../services/auth';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  imports: [
    ReactiveFormsModule, RouterLink,
    IonContent, IonInput, IonInputPasswordToggle, IonButton, IonIcon
  ]
})
export class LoginPage {

  form: FormGroup;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private authService: Auth,
    private router: Router,
    private toastCtrl: ToastController
  ) {
    // Icônes utilisées dans la page
    addIcons({ filmOutline, mailOutline, lockClosedOutline, arrowForward });

    this.form = this.fb.group({
      email:    ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  // Affiche l'erreur d'un champ seulement s'il a été touché
  showError(field: string): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && control.touched;
  }

  async submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    const { email, password } = this.form.value;

    try {
      await this.authService.login(email, password);
      this.router.navigateByUrl('/home', { replaceUrl: true });
    } catch (error: any) {
      this.showToast(this.translateError(error));
    } finally {
      this.loading = false;
    }
  }

  // Traduit les erreurs Firebase en français
  private translateError(error: any): string {
    switch (error?.code) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':         return 'E-mail ou mot de passe incorrect.';
      case 'auth/invalid-email':          return "L'adresse e-mail est invalide.";
      case 'auth/too-many-requests':      return 'Trop de tentatives. Réessayez dans quelques minutes.';
      case 'auth/network-request-failed': return 'Pas de connexion Internet.';
      default: return error?.message ?? 'Une erreur est survenue.';   // ex. compte désactivé
    }
  }

  private async showToast(message: string) {
    const toast = await this.toastCtrl.create({ message, duration: 3000, color: 'danger' });
    await toast.present();
  }
}
