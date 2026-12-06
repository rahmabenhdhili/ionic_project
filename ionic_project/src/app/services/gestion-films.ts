import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Actor, Movie } from '../models/movie.model';
import { TMDB_CONFIG } from './tmdb.config';

interface ReponseListe {
  results: Movie[];
}
interface ReponseCredits {
  cast: Actor[];
}

@Service()
export class GestionFilms {
  private http = inject(HttpClient);

  private baseUrl = 'https://api.themoviedb.org/3';
  private imageUrl = 'https://image.tmdb.org/t/p';

  private appeler<T>(chemin: string, params: Record<string, string> = {}) {
    return firstValueFrom(
      this.http.get<T>(`${this.baseUrl}${chemin}`, {
        headers: { Authorization: `Bearer ${TMDB_CONFIG.token}` },
        params: { language: 'fr-FR', ...params },
      }),
    );
  }

  async getFilmsPopulaires(): Promise<Movie[]> {
    const reponse = await this.appeler<ReponseListe>('/movie/popular');
    return reponse.results;
  }

  async rechercherFilms(texte: string): Promise<Movie[]> {
    const reponse = await this.appeler<ReponseListe>('/search/movie', {
      query: texte,
    });
    return reponse.results;
  }

  async getFilmById(id: number): Promise<Movie> {
    const film = await this.appeler<Movie>(`/movie/${id}`);
    const credits = await this.appeler<ReponseCredits>(`/movie/${id}/credits`);
    film.cast = credits.cast.slice(0, 10);
    return film;
  }

  urlImage(chemin: string | null, taille = 'w500'): string | null {
    return chemin ? `${this.imageUrl}/${taille}${chemin}` : null;
  }
}