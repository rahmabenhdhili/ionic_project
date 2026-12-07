import { MovieDetails } from './movie.model';

// Un film ajouté par l'administrateur (collection Firestore "movies").
// Il a EXACTEMENT la même forme qu'un film TMDB (MovieDetails) :
// ainsi la page détails, les favoris et le matching marchent sans changement.
export interface CustomMovie extends MovieDetails {
  createdAt: number;   // date d'ajout : sert à afficher les plus récents en premier
}
