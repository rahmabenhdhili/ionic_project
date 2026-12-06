
import { Injectable } from '@angular/core';
import { Movie } from '../models/movie.model';

@Injectable({
  providedIn: 'root'
})
export class MoviesService {

  
private allMovies: Movie[] = [
  new Movie(
    1,
    'Interstellar',
    'A team of explorers travels beyond this galaxy.',
    'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
    2014,
    ['Science Fiction', 'Drama']
  ),

  new Movie(
    2,
    'Titanic',
    'A love story aboard the famous ship Titanic.',
    'https://image.tmdb.org/t/p/w500/9xjZS2rlVxm8SFx8kPC3aIGCOYQ.jpg',
    1997,
    ['Romance', 'Drama']
  ),

  new Movie(
    3,
    'The Dark Knight',
    'Batman faces a dangerous enemy in Gotham City.',
    'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
    2008,
    ['Action', 'Crime', 'Drama']
  )
];


  getAllMovies() {
    return this.allMovies;
  }

  getMovieById(id: number) {
    return this.allMovies.find(
      (movie) => movie.id == id
    );
  }

}
