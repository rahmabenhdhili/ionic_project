import { describe, it, expect } from 'vitest';
import { computeMatch } from './matching';
import { FavoriteMovie } from '../models/favorite.model';

// Petit outil pour créer un faux film favori
function movie(id: number, year: number, genreIds: number[], actorIds: number[]): FavoriteMovie {
  return {
    id,
    title: `Film ${id}`,
    poster_path: null,
    release_date: `${year}-01-01`,
    vote_average: 7,
    genres: genreIds.map(g => ({ id: g, name: `Genre ${g}` })),
    actors: actorIds.map(a => ({ id: a, name: `Acteur ${a}` })),
    addedAt: 0
  };
}

describe('computeMatch', () => {
  it('donne 100 % pour deux playlists identiques', () => {
    const list = [movie(1, 2010, [28, 12], [10, 11]), movie(2, 2015, [878], [12])];
    const result = computeMatch(list, list);

    expect(result.score).toBe(100);
    expect(result.commonMovies).toEqual(['Film 1', 'Film 2']);
  });

  it('donne un score bas pour des goûts très différents', () => {
    const a = [movie(1, 1975, [18], [1]), movie(2, 1980, [18], [2])];
    const b = [movie(3, 2023, [16], [3]), movie(4, 2024, [10751], [4])];
    const result = computeMatch(a, b);

    expect(result.score).toBe(0);
    expect(result.commonGenres).toEqual([]);
  });

  it('prend en compte les genres même sans film en commun', () => {
    const a = [movie(1, 2019, [28, 878], [1]), movie(2, 2020, [28], [2])];
    const b = [movie(3, 2019, [28, 878], [3]), movie(4, 2021, [28], [4])];
    const result = computeMatch(a, b);

    expect(result.details.films).toBe(0);
    expect(result.details.genres).toBe(100);
    expect(result.score).toBeGreaterThan(40);
  });

  it('renvoie 0 si une playlist est vide', () => {
    const result = computeMatch([movie(1, 2010, [28], [1])], []);
    expect(result.score).toBe(0);
  });
});
