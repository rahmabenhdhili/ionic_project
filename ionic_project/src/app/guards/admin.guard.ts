import { inject, EnvironmentInjector, runInInjectionContext } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth, authState } from '@angular/fire/auth';
import { Firestore, doc, getDoc } from '@angular/fire/firestore';
import { switchMap, take } from 'rxjs/operators';

// Page réservée à l'administrateur
// → pas connecté : /login   |   connecté mais pas admin : /home
export const adminGuard: CanActivateFn = () => {
  const auth = inject(Auth);
  const firestore = inject(Firestore);
  const router = inject(Router);
  const injector = inject(EnvironmentInjector);

  return authState(auth).pipe(
    take(1),
    switchMap(async user => {
      if (!user) return router.createUrlTree(['/login']);

      // On lit le rôle dans Firestore (collection "users")
      const snap = await runInInjectionContext(injector, () =>
        getDoc(doc(firestore, 'users', user.uid))
      );
      const isAdmin = snap.exists() && snap.data()['role'] === 'admin';
      return isAdmin ? true : router.createUrlTree(['/home']);
    })
  );
};
