import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth, authState } from '@angular/fire/auth';
import { map, take } from 'rxjs/operators';

// Pages réservées aux utilisateurs connectés
// → si personne n'est connecté, on redirige vers /login
export const authGuard: CanActivateFn = () => {
  const auth = inject(Auth);
  const router = inject(Router);

  return authState(auth).pipe(
    take(1),   // on attend la première réponse de Firebase
    map(user => user ? true : router.createUrlTree(['/login']))
  );
};

// Pages réservées aux visiteurs (login, register)
// → si l'utilisateur est déjà connecté, on redirige vers /home
export const guestGuard: CanActivateFn = () => {
  const auth = inject(Auth);
  const router = inject(Router);

  return authState(auth).pipe(
    take(1),
    map(user => user ? router.createUrlTree(['/home']) : true)
  );
};
