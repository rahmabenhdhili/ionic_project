import { Injectable, inject } from '@angular/core';

import {
  Auth as FirebaseAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  User
} from '@angular/fire/auth';

import {
  Firestore,
  doc,
  setDoc
} from '@angular/fire/firestore';

@Injectable({
  providedIn: 'root'
})
export class Auth {

  private auth = inject(FirebaseAuth);

  private firestore = inject(Firestore);

  // Inscription
  async register(email: string, password: string) {
    const credential = await createUserWithEmailAndPassword(
      this.auth,
      email,
      password
    );

    const user = credential.user;

    await setDoc(doc(this.firestore, 'users', user.uid), {
      uid: user.uid,
      email: user.email,
      createdAt: new Date()
    });

    return user;
  }

  // Connexion
  async login(email: string, password: string) {
    const credential = await signInWithEmailAndPassword(
      this.auth,
      email,
      password
    );

    return credential.user;
  }

  // Déconnexion
  async logout() {
    await signOut(this.auth);
  }

  // Récupération de l'utilisateur connecté
  getCurrentUser(): User | null {
    return this.auth.currentUser;
  }
}
