
import { Component, inject } from '@angular/core';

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
],
})
export class MoviesPage {

  tabMovies: Movie[] = [];

  private moviesService = inject(MoviesService);

  ngOnInit() {
    this.tabMovies = this.moviesService.getAllMovies();
  }

}
