// =========================================================
// Modèles des données renvoyées par l'API TMDB
// (on garde les noms des champs de l'API pour éviter les conversions)
// =========================================================

// Un genre de film (ex. { id: 28, name: 'Action' })
export interface Genre {
  id: number;
  name: string;
}

// Un film tel qu'il apparaît dans une liste (populaires, recherche, ...)
export interface Movie {
  id: number;
  title: string;
  original_title?: string;   // titre original (renvoyé par TMDB, absent des films admin)
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;      // format "AAAA-MM-JJ"
  vote_average: number;      // note sur 10
  genre_ids: number[];
}

// Un acteur dans la distribution d'un film
export interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

// Un membre de l'équipe technique (on s'en sert pour le réalisateur)
export interface CrewMember {
  id: number;
  name: string;
  job: string;
}

// Le détail complet d'un film (page Details)
export interface MovieDetails {
  id: number;
  title: string;
  tagline: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  runtime: number;           // durée en minutes
  vote_average: number;
  vote_count: number;
  genres: Genre[];
  credits: {
    cast: CastMember[];
    crew: CrewMember[];
  };
}

// Réponse paginée de TMDB pour les listes de films
export interface MoviePage {
  page: number;
  total_pages: number;
  results: Movie[];
}