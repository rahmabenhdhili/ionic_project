
import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';

import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonGrid,
  IonRow,
  IonCol,
  IonCard,
  IonCardContent,
  IonImg
} from '@ionic/angular';

import { MoviesService } from '../../services/movies.service';
import type { Movie } from '../../models/movie.model';

@Component({
  selector: 'app-movies',
  standalone: true,
  templateUrl: './movies.page.html',
  styleUrls: ['./movies.page.scss'],
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonGrid,
    IonRow,
    IonCol,
    IonCard,
    IonCardContent,
    IonImg
  ]
})
export class MoviesPage implements OnInit {

  tabMovies: Movie[] = [];

  private moviesService = inject(MoviesService);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit() {
    this.moviesService.getAllMovies().subscribe({
      next: (response) => {
  this.tabMovies = response.results;

  console.log('Movies loaded:', this.tabMovies.length);

  this.cdr.detectChanges();
},
      error: (error) => {
        console.error('Error loading movies:', error);
      }
    });
  }
}
