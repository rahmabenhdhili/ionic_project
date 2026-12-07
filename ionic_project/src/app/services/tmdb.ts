import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, map, shareReplay } from 'rxjs';

import { environment } from '../../environments/environment';
import { Genre, MovieDetails, MoviePage } from '../models/movie.model';

// Tailles d'images proposées par TMDB
export type ImageSize = 'w185' | 'w342' | 'w500' | 'w780' | 'original';

@Injectable({
  providedIn: 'root'
})
export class Tmdb {

  private apiUrl = environment.tmdb.apiUrl;

  // Le jeton est envoyé dans l'en-tête de chaque requête
  private headers = new HttpHeaders({
    Authorization: `Bearer ${environment.tmdb.token}`
  });

  // La liste des genres change rarement : on la charge une seule fois
  private genres$?: Observable<Genre[]>;

  // Injection des dépendances via le constructeur (méthode du cours)
  constructor(private http: HttpClient) {}

  // Films populaires du moment (page par page)
  getPopular(page: number = 1): Observable<MoviePage> {
    return this.get<MoviePage>('/movie/popular', { page });
  }

  // Recherche d'un film par son titre
  searchMovies(query: string, page: number = 1): Observable<MoviePage> {
    return this.get<MoviePage>('/search/movie', { query, page, include_adult: false });
  }

  // Films d'un genre donné, du plus populaire au moins populaire
  getMoviesByGenre(genreId: number, page: number = 1): Observable<MoviePage> {
    return this.get<MoviePage>('/discover/movie', {
      with_genres: genreId,
      sort_by: 'popularity.desc',
      page
    });
  }

  // Liste de tous les genres (Action, Comédie, ...), gardée en mémoire
  getGenres(): Observable<Genre[]> {
    if (!this.genres$) {
      this.genres$ = this.get<{ genres: Genre[] }>('/genre/movie/list').pipe(
        map(response => response.genres),
        shareReplay(1)
      );
    }
    return this.genres$;
  }

  // Détail d'un film + ses acteurs (credits) en une seule requête
  getMovieDetails(id: number): Observable<MovieDetails> {
    return this.get<MovieDetails>(`/movie/${id}`, { append_to_response: 'credits' });
  }

   // Construit l'adresse complète d'une image TMDB (ou '' s'il n'y en a pas)
  imageUrl(path: string | null, size: ImageSize = 'w342'): string {
    if (!path) return '';
    // Affiche d'un film ajouté par l'admin : c'est déjà une adresse complète
    if (path.startsWith('http') || path.startsWith('data:')) return path;
    return `${environment.tmdb.imageUrl}/${size}${path}`;
  }

  // Requête GET commune : ajoute le jeton et la langue française
  private get<T>(endpoint: string, params: Record<string, string | number | boolean> = {}): Observable<T> {
    return this.http.get<T>(this.apiUrl + endpoint, {
      headers: this.headers,
      params: new HttpParams({ fromObject: { language: environment.tmdb.language, ...params } })
    });
  }
}