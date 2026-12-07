import { Component, OnInit, computed, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  IonContent, IonBackButton, IonButtons, IonIcon, IonButton
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  star, timeOutline, calendarOutline, personOutline, sadOutline, refreshOutline, filmOutline
} from 'ionicons/icons';

import { Tmdb } from '../../services/tmdb';
import { MovieDetails } from '../../models/movie.model';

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
    addIcons({ star, timeOutline, calendarOutline, personOutline, sadOutline, refreshOutline, filmOutline });
  }

  ngOnInit() {
    // L'id du film vient de l'URL : /movies/:id
    this.movieId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadMovie();
  }

  loadMovie() {
    this.loading.set(true);
    this.error.set('');

    this.tmdb.getMovieDetails(this.movieId).subscribe({
      next: (movie) => {
        this.movie.set(movie);
        this.loading.set(false);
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
}