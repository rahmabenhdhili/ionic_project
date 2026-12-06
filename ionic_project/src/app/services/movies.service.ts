
import { Injectable } from '@angular/core';
import { Movie } from '../models/movie.model';

@Injectable({
  providedIn: 'root'
})
export class MoviesService {

  private allMovies: Movie[] = [];

  getAllMovies() {
    return this.allMovies;
  }

  getMovieById(id: number) {
    return this.allMovies.find(
      (movie) => movie.id == id
    );
  }

}
