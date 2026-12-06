
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Movie } from '../models/movie.model';
import { TMDB_CONFIG } from './tmdb.config';

interface TMDBResponse {
  results: Movie[];
}
@Injectable({
  providedIn: 'root'
})
export class MoviesService {
private http = inject(HttpClient);
private apiUrl = 'https://api.themoviedb.org/3/movie/popular';


getAllMovies() {
  return this.http.get<TMDBResponse>(this.apiUrl, {
    headers: {
      Authorization: `Bearer ${TMDB_CONFIG.token}`
    }
  });
}

  
}
