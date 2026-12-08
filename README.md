## Fonctionnalités

- **Compte** : inscription avec photo (caméra), connexion, profil modifiable.
- **Catalogue** : films TMDB, recherche, filtre par genre, page détails.
- **Favoris** : playlist personnelle de films.
- **Matching** : membres ayant plus de 75 % de goûts en commun (films, genres, acteurs, année).
- **Admin** : ajout de films et désactivation des utilisateurs (jamais supprimés).

## 🛠️ Technologies
 
| Outil | Rôle |
|---|---|
| **Ionic 9** + **Angular 22** | interface (composants standalone, signaux, mode zoneless) |
| **Firebase Authentication** | comptes et connexion |
| **Cloud Firestore** | profils, favoris, films ajoutés par l'admin |
| **Capacitor Camera** | photo de profil |
| **API TMDB** | catalogue de films, genres, acteurs |
| **Vitest** | tests unitaires |
 
---
## Équipe

- **Rania Mrad Namji** : authentification, profil, gestion des utilisateurs, matching
- **Rahma Ben Hedhili** : catalogue, détails des films, favoris, ajout de films par l'admin
