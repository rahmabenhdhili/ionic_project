import type { Routes } from '@angular/router';
import { authGuard, guestGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.page').then((m) => m.LoginPage),
    canActivate: [guestGuard],
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/register.page').then((m) => m.RegisterPage),
    canActivate: [guestGuard],
  },
  {
    // Page d'accueil = catalogue des films
    path: 'home',
    loadComponent: () => import('./pages/movies/movies.page').then((m) => m.MoviesPage),
    canActivate: [authGuard],    // pas connecté → /login
  },
  {
    // Ancienne adresse du catalogue → redirige vers l'accueil
    path: 'movies',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: 'movies/:id',
    loadComponent: () =>
      import('./pages/movie-details/movie-details.page').then((m) => m.MovieDetailsPage),
    canActivate: [authGuard],
  },
  {
    path: 'profile',
    loadComponent: () => import('./pages/profile/profile.page').then((m) => m.ProfilePage),
    canActivate: [authGuard],    // réservé aux utilisateurs connectés
  },
  {
    path: 'admin-users',
    loadComponent: () => import('./pages/admin-users/admin-users.page').then((m) => m.AdminUsersPage),
    canActivate: [adminGuard],   // réservé à l'administrateur
  },
  {
    path: 'favorites',
    loadComponent: () => import('./pages/favorites/favorites.page').then((m) => m.FavoritesPage),
    canActivate: [authGuard],
  },
  {
  path: 'admin-movies',
  loadComponent: () =>
    import('./pages/admin-movies/admin-movies.page')
      .then((m) => m.AdminMoviesPage),
  canActivate: [adminGuard],
},
{
    path: 'matching',
    loadComponent: () => import('./pages/matching/matching.page').then((m) => m.MatchingPage),
    canActivate: [authGuard],    // réservé aux utilisateurs connectés
  },
];
