import { Injectable, EnvironmentInjector, runInInjectionContext, inject } from '@angular/core';
import {
  Firestore, collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteField
} from '@angular/fire/firestore';

import { FavoriteMovie } from '../models/favorite.model';
import { MovieDetails } from '../models/movie.model';

// Structure Firestore :  playlists / {uid}  →  { movies: { "603": {...}, "27205": {...} } }
@Injectable({
  providedIn: 'root'
})
export class Favorites {

  private firestore = inject(Firestore);
  private injector = inject(EnvironmentInjector);

  // AngularFire exige d'être appelé dans le contexte d'Angular (comme dans profile.ts)
  private run<T>(fn: () => T): T {
    return runInInjectionContext(this.injector, fn);
  }

  // Les favoris d'un utilisateur (du plus récent au plus ancien)
  async getMine(uid: string): Promise<FavoriteMovie[]> {
    const snap = await this.run(() => getDoc(doc(this.firestore, 'playlists', uid)));
    const movies = snap.exists() ? (snap.data()['movies'] ?? {}) : {};
    return (Object.values(movies) as FavoriteMovie[]).sort((a, b) => b.addedAt - a.addedAt);
  }

  // Les favoris de TOUS les utilisateurs : { uid → liste } (sert au matching)
  async getAllPlaylists(): Promise<Record<string, FavoriteMovie[]>> {
    const snap = await this.run(() => getDocs(collection(this.firestore, 'playlists')));
    const result: Record<string, FavoriteMovie[]> = {};
    snap.docs.forEach(d => {
      result[d.id] = Object.values(d.data()['movies'] ?? {}) as FavoriteMovie[];
    });
    return result;
  }

  // Ajoute un film (merge : on ne touche pas aux autres favoris)
  async add(uid: string, movie: FavoriteMovie): Promise<void> {
    await this.run(() =>
      setDoc(doc(this.firestore, 'playlists', uid), { movies: { [movie.id]: movie } }, { merge: true })
    );
  }

  // Retire un film
  async remove(uid: string, movieId: number): Promise<void> {
    await this.run(() =>
      updateDoc(doc(this.firestore, 'playlists', uid), { [`movies.${movieId}`]: deleteField() })
    );
  }

  // Ce film est-il déjà dans mes favoris ?
  async isFavorite(uid: string, movieId: number): Promise<boolean> {
    const snap = await this.run(() => getDoc(doc(this.firestore, 'playlists', uid)));
    return snap.exists() && !!snap.data()['movies']?.[movieId];
  }

  // Transforme le détail TMDB en FavoriteMovie (ce qu'on stocke)
  fromDetails(movie: MovieDetails): FavoriteMovie {
    return {
      id: movie.id,
      title: movie.title,
      poster_path: movie.poster_path,
      release_date: movie.release_date,
      vote_average: movie.vote_average,
      genres: movie.genres.map(g => ({ id: g.id, name: g.name })),
      actors: movie.credits.cast.slice(0, 5).map(a => ({ id: a.id, name: a.name })),
      addedAt: Date.now()
    };
  }
}