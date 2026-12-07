import { Injectable, EnvironmentInjector, runInInjectionContext } from '@angular/core';
import {
  Firestore, collection, doc, getDocs, getDoc, setDoc, deleteDoc
} from '@angular/fire/firestore';

import { CustomMovie } from '../models/custom-movie.model';
import { Movie } from '../models/movie.model';

// Structure Firestore :  movies / {id}  →  { title, overview, genres, credits, ... }
@Injectable({
  providedIn: 'root'
})
export class CustomMovies {

  // Injection des dépendances via le constructeur (méthode du cours)
  constructor(
    private firestore: Firestore,
    private injector: EnvironmentInjector
  ) {}

  // Les films TMDB ont des id < 10 millions ; les nôtres = Date.now() (très grand).
  // Cela permet de savoir d'où vient un film rien qu'avec son id.
  isCustom(id: number): boolean {
    return id > 1_000_000_000;
  }

  // Ajoute un film dans la base de départ
  async add(movie: CustomMovie): Promise<void> {
    await runInInjectionContext(this.injector, () =>
      setDoc(doc(this.firestore, 'movies', String(movie.id)), movie)
    );
  }

  // Tous les films de l'admin, du plus récent au plus ancien
  async getAll(): Promise<CustomMovie[]> {
    const snap = await runInInjectionContext(this.injector, () =>
      getDocs(collection(this.firestore, 'movies'))
    );
    return snap.docs
      .map(d => d.data() as CustomMovie)
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  // Un film précis (pour la page détails)
  async getById(id: number): Promise<CustomMovie | null> {
    const snap = await runInInjectionContext(this.injector, () =>
      getDoc(doc(this.firestore, 'movies', String(id)))
    );
    return snap.exists() ? (snap.data() as CustomMovie) : null;
  }

  // Supprime un film du catalogue
  async remove(id: number): Promise<void> {
    await runInInjectionContext(this.injector, () =>
      deleteDoc(doc(this.firestore, 'movies', String(id)))
    );
  }

  // Convertit un film admin en "Movie" (la forme utilisée par la liste du catalogue)
  toMovie(m: CustomMovie): Movie {
    return {
      id: m.id,
      title: m.title,
      overview: m.overview,
      poster_path: m.poster_path,
      backdrop_path: null,
      release_date: m.release_date,
      vote_average: m.vote_average,
      genre_ids: m.genres.map(g => g.id)
    };
  }
}
