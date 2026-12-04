import { Component } from '@angular/core';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  ValidationErrors,
  ValidatorFn
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonContent, IonInput, IonInputPasswordToggle, IonButton, IonIcon,
  IonDatetime, IonModal,
  ToastController
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  filmOutline, arrowForward, person, camera, checkmark, chevronDown,
  personOutline, calendarOutline, mailOutline, lockClosedOutline
} from 'ionicons/icons';

import { Auth } from '../../services/auth';
import { Photo } from '../../services/photo';

// Calcule l'âge à partir d'une date de naissance
function computeAge(dateISO: string): number {
  const birth = new Date(dateISO);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

// Validateur : l'âge doit être compris entre min et max
function ageBetween(min: number, max: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    const age = computeAge(control.value);
    return age < min || age > max ? { ageRange: true } : null;
  };
}

// Validateur : les deux mots de passe doivent être identiques
function passwordsMatch(group: AbstractControl): ValidationErrors | null {
  const password = group.get('password')?.value;
  const confirm = group.get('confirm')?.value;
  return password === confirm ? null : { mismatch: true };
}

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  imports: [
    ReactiveFormsModule, RouterLink,
    IonContent, IonInput, IonInputPasswordToggle, IonButton, IonIcon,
    IonDatetime, IonModal
  ]
})
export class RegisterPage {

  form: FormGroup;
  loading = false;
  photo: string | null = null;                          // photo prise avec la caméra
  maxDate = new Date().toISOString().split('T')[0];   // pas de date dans le futur

  constructor(
    private fb: FormBuilder,
    private authService: Auth,
    private photoService: Photo,
    private router: Router,
    private toastCtrl: ToastController
  ) {
    // Icônes utilisées dans la page
    addIcons({
      filmOutline, arrowForward, person, camera, checkmark, chevronDown,
      personOutline, calendarOutline, mailOutline, lockClosedOutline
    });

    this.form = this.fb.group({
      nom:       ['', [Validators.required, Validators.minLength(2)]],
      prenom:    ['', [Validators.required, Validators.minLength(2)]],
      birthDate: ['', [Validators.required, ageBetween(12, 120)]],
      email:     ['', [Validators.required, Validators.email]],
      password:  ['', [Validators.required, Validators.minLength(6)]],
      confirm:   ['', [Validators.required]]
    }, { validators: passwordsMatch });
  }

  // Âge calculé à partir de la date de naissance
  get age(): number | null {
    const value = this.form.get('birthDate')?.value;
    return value ? computeAge(value) : null;
  }

  // Texte affiché dans le champ date
  get birthDateLabel(): string {
    const value = this.form.get('birthDate')?.value;
    return value ? new Date(value).toLocaleDateString('fr-FR') : '';
  }

  // Appelé quand l'utilisateur clique sur "Valider" dans le calendrier
  onBirthDateChosen(modal: any) {
    this.form.get('birthDate')?.markAsTouched();
    modal.dismiss();
  }

  // Ouvre la caméra
  async takePhoto() {
    try {
      this.photo = await this.photoService.takePhoto();
    } catch {
      // l'utilisateur a fermé la caméra sans prendre de photo : on ne fait rien
    }
  }

  // Affiche l'erreur d'un champ seulement s'il a été touché
  showError(field: string): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && control.touched;
  }

  async submit() {
    if (this.form.invalid || !this.photo) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    const { nom, prenom, email, password } = this.form.value;

    try {
      await this.authService.register(
        { nom, prenom, age: this.age!, email, password },
        this.photo
      );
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
      case 'auth/email-already-in-use':   return 'Cet e-mail est déjà utilisé.';
      case 'auth/invalid-email':          return "L'adresse e-mail est invalide.";
      case 'auth/weak-password':          return 'Mot de passe trop faible (6 caractères minimum).';
      case 'auth/network-request-failed': return 'Pas de connexion Internet.';
      default: return error?.message ?? 'Une erreur est survenue.';
    }
  }

  private async showToast(message: string) {
    const toast = await this.toastCtrl.create({ message, duration: 3000, color: 'danger' });
    await toast.present();
  }
}
