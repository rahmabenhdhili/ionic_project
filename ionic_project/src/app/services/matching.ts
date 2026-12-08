import { Injectable } from '@angular/core';

import { FavoriteMovie } from '../models/favorite.model';
import { UserProfile } from './profile';
import { Users } from './users';
import { Favorites } from './favorites';

// =========================================================
// MATCHING entre deux utilisateurs, à partir de leurs favoris
// 4 critères (chacun entre 0 et 1), puis une moyenne pondérée
// =========================================================

// Poids de chaque critère (total = 1)
export const WEIGHTS = { films: 0.35, genres: 0.35, actors: 0.15, years: 0.15 };

// Seuil demandé par l'énoncé : plus de 75 %
export const MATCH_THRESHOLD = 75;

// Écart d'années au-delà duquel le critère "année" vaut 0
const MAX_YEAR_GAP = 20;

// Détail du score (en %) pour chaque critère
export interface MatchDetails {
  films: number;
  genres: number;
  actors: number;
  years: number;
}

// Un film que les deux utilisateurs ont en favori
export interface CommonMovie {
  id: number;
  title: string;
  poster_path: string | null;
}

// Résultat de la comparaison de deux playlists
export interface MatchScore {
  score: number;               // score global en %
  details: MatchDetails;
  commonMovies: CommonMovie[]; // films en commun (avec l'affiche)
  commonGenres: string[];      // genres aimés par les deux
  commonActors: string[];      // acteurs en commun
}

// Un utilisateur compatible (affiché sur la page Matching)
export interface MatchResult extends MatchScore {
  user: UserProfile;
}

// ---------- Outils de calcul ----------

// Part des éléments en commun, par rapport à la plus petite liste (0 → 1)
function overlap<T>(a: Set<T>, b: Set<T>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let common = 0;
  a.forEach(x => { if (b.has(x)) common++; });
  return common / Math.min(a.size, b.size);
}

// Compte combien de fois chaque genre apparaît dans une playlist
function genreCounts(movies: FavoriteMovie[]): Map<number, number> {
  const counts = new Map<number, number>();
  movies.forEach(m => m.genres.forEach(g => counts.set(g.id, (counts.get(g.id) ?? 0) + 1)));
  return counts;
}

// Similarité cosinus entre deux profils de genres (0 → 1)
// → deux personnes qui aiment surtout l'Action et la SF ont un score élevé,
//   même si elles n'ont pas exactement les mêmes films
function cosine(a: Map<number, number>, b: Map<number, number>): number {
  let dot = 0, normA = 0, normB = 0;
  a.forEach((value, key) => { dot += value * (b.get(key) ?? 0); normA += value * value; });
  b.forEach(value => { normB += value * value; });
  return normA && normB ? dot / Math.sqrt(normA * normB) : 0;
}

// Année moyenne des films d'une playlist (null si aucune date)
function averageYear(movies: FavoriteMovie[]): number | null {
  const years = movies
    .map(m => Number(m.release_date?.slice(0, 4)))
    .filter(y => !Number.isNaN(y) && y > 0);
  return years.length ? years.reduce((s, y) => s + y, 0) / years.length : null;
}

// ---------- Calcul du matching entre deux playlists ----------
export function computeMatch(a: FavoriteMovie[], b: FavoriteMovie[]): MatchScore {
  // 1) Films en commun
  const filmsA = new Set(a.map(m => m.id));
  const filmsB = new Set(b.map(m => m.id));
  const films = overlap(filmsA, filmsB);

  // 2) Genres : profils de goûts comparés
  const genresA = genreCounts(a);
  const genresB = genreCounts(b);
  const genres = cosine(genresA, genresB);

  // 3) Acteurs en commun
  const actorsA = new Set(a.flatMap(m => m.actors.map(x => x.id)));
  const actorsB = new Set(b.flatMap(m => m.actors.map(x => x.id)));
  const actors = overlap(actorsA, actorsB);

  // 4) Époque : années moyennes proches
  const yearA = averageYear(a);
  const yearB = averageYear(b);
  const years = yearA !== null && yearB !== null
    ? Math.max(0, 1 - Math.abs(yearA - yearB) / MAX_YEAR_GAP)
    : 0;

  // Moyenne pondérée
  const total =
    films * WEIGHTS.films + genres * WEIGHTS.genres +
    actors * WEIGHTS.actors + years * WEIGHTS.years;

  // Noms en commun (pour expliquer le score à l'utilisateur)
  const genreNames = new Map(a.flatMap(m => m.genres).map(g => [g.id, g.name]));
  const actorNames = new Map(a.flatMap(m => m.actors).map(x => [x.id, x.name]));

  return {
    score: Math.round(total * 100),
    details: {
      films: Math.round(films * 100),
      genres: Math.round(genres * 100),
      actors: Math.round(actors * 100),
      years: Math.round(years * 100)
    },
    commonMovies: a
      .filter(m => filmsB.has(m.id))
      .map(m => ({ id: m.id, title: m.title, poster_path: m.poster_path })),
    commonGenres: [...genresA.keys()].filter(id => genresB.has(id)).map(id => genreNames.get(id) ?? ''),
    commonActors: [...actorsA].filter(id => actorsB.has(id)).map(id => actorNames.get(id) ?? '')
  };
}

// =========================================================
// Service : compare l'utilisateur connecté avec tous les autres
// =========================================================
@Injectable({
  providedIn: 'root'
})
export class Matching {

  // Injection des dépendances via le constructeur (méthode du cours)
  constructor(
    private usersService: Users,
    private favoritesService: Favorites
  ) {}

  // Tous les autres utilisateurs, triés du plus compatible au moins compatible
  async findMatches(myUid: string): Promise<{ mine: FavoriteMovie[]; results: MatchResult[] }> {
    const [users, playlists] = await Promise.all([
      this.usersService.getAll(),
      this.favoritesService.getAllPlaylists()
    ]);

    const mine = playlists[myUid] ?? [];
    if (mine.length === 0) return { mine, results: [] };

    const results = users
      // ni moi, ni les comptes désactivés, ni ceux sans favoris
      .filter(u => u.uid !== myUid && !u.disabled && (playlists[u.uid]?.length ?? 0) > 0)
      .map(u => ({ user: u, ...computeMatch(mine, playlists[u.uid]) }))
      .sort((x, y) => y.score - x.score);

    return { mine, results };
  }
}
