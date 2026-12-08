import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, map, shareReplay } from 'rxjs';

import { environment } from '../../environments/environment';
import { Genre, Movie, MovieDetails, MoviePage } from '../models/movie.model';
import { normalizeTitle } from '../utils/normalize';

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
  // Détection de doublon : ce film (même titre, même année de sortie) existe-t-il déjà sur TMDB ?
  // Une seule requête : TMDB filtre déjà par année, on compare ensuite les titres.
  findByTitleAndYear(title: string, year: number): Observable<Movie | undefined> {
    const key = normalizeTitle(title);
    return this.get<MoviePage>('/search/movie', {
      query: title,
      primary_release_year: year,
      include_adult: false
    }).pipe(
      map(response => response.results.find(m =>
        m.release_date?.startsWith(String(year)) &&
        (normalizeTitle(m.title) === key || normalizeTitle(m.original_title ?? '') === key)
      ))
    );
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