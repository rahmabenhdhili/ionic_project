import { Component, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonContent, IonButtons, IonBackButton, IonButton, IonIcon, IonSpinner, ToastController
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  person, peopleOutline, refreshOutline, heartOutline, filmOutline,
  pricetagOutline, starOutline, sadOutline
} from 'ionicons/icons';

import { Auth } from '../../services/auth';
import { Matching, MatchResult, MATCH_THRESHOLD } from '../../services/matching';

@Component({
  selector: 'app-matching',
  templateUrl: './matching.page.html',
  styleUrls: ['./matching.page.scss'],
  imports: [RouterLink, IonContent, IonButtons, IonBackButton, IonButton, IonIcon, IonSpinner]
})
export class MatchingPage {

  readonly threshold = MATCH_THRESHOLD;

  results: MatchResult[] = [];   // tous les autres utilisateurs, triés par score
  myCount = 0;                   // nombre de mes favoris
  loading = true;
  showAll = false;               // false = seulement > 75 %

  // Injection des dépendances via le constructeur (méthode du cours)
  constructor(
    private matchingService: Matching,
    private authService: Auth,
    private toastCtrl: ToastController,
    private cdr: ChangeDetectorRef    // pour rafraîchir l'écran après un await
  ) {
    addIcons({ person, peopleOutline, refreshOutline, heartOutline, filmOutline, pricetagOutline, starOutline, sadOutline });
  }

  // Appelé par Ionic à chaque arrivée sur la page (les favoris ont pu changer)
  ionViewWillEnter() {
    this.load();
  }

  async load() {
    const uid = this.authService.getCurrentUser()?.uid;
    if (!uid) return;

    this.loading = true;
    this.cdr.markForCheck();
    try {
      const { mine, results } = await this.matchingService.findMatches(uid);
      this.myCount = mine.length;
      this.results = results;
    } catch {
      this.showToast('Impossible de calculer les matchs.');
    } finally {
      this.loading = false;
      this.cdr.markForCheck();
    }
  }

  // Utilisateurs à plus de 75 %
  get matches(): MatchResult[] {
    return this.results.filter(r => r.score > this.threshold);
  }

  // Liste affichée selon le filtre choisi
  get visible(): MatchResult[] {
    return this.showAll ? this.results : this.matches;
  }

  setShowAll(value: boolean) {
    this.showAll = value;
  }

  // Couleur de l'anneau selon le score
  scoreColor(score: number): string {
    if (score > this.threshold) return '#2ee59d';   // vert : c'est un match
    if (score >= 50) return '#ffc94d';              // doré : moyen
    return '#ff6b81';                               // rouge : faible
  }

  private async showToast(message: string) {
    const toast = await this.toastCtrl.create({ message, duration: 2500, color: 'danger', position: 'top' });
    await toast.present();
  }
}
