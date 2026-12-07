export interface FavoriteMovie {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string;                       // "AAAA-MM-JJ"
  vote_average: number;
  genres: { id: number; name: string }[];     // pour le matching par genre
  actors: { id: number; name: string }[];     // 5 premiers acteurs, pour le matching par acteur
  addedAt: number;
}