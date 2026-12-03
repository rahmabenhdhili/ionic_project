import { Injectable } from '@angular/core';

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
  setDoc,
  getDoc
} from '@angular/fire/firestore';

// Les informations demandées à l'inscription
export interface RegisterData {
  nom: string;
  prenom: string;
  age: number;
  email: string;
  password: string;
}

@Injectable({
  providedIn: 'root'
})
export class Auth {

  // Injection des dépendances via le constructeur (méthode du cours)
  constructor(
    private auth: FirebaseAuth,
    private firestore: Firestore
  ) {}

  // Inscription : crée le compte puis le profil dans Firestore
  async register(data: RegisterData, photoURL: string = '') {
    const credential = await createUserWithEmailAndPassword(
      this.auth,
      data.email,
      data.password
    );

    const user = credential.user;

    await setDoc(doc(this.firestore, 'users', user.uid), {
      uid: user.uid,
      nom: data.nom,
      prenom: data.prenom,
      age: data.age,
      email: data.email,
      photoURL: photoURL,   // la photo sera ajoutée plus tard (caméra)
      role: 'user',         // tout le monde est "user" à l'inscription
      disabled: false,      // le compte est actif
      createdAt: Date.now()
    });

    return user;
  }

  // Connexion : refuse les comptes désactivés par l'admin
  async login(email: string, password: string) {
    const credential = await signInWithEmailAndPassword(
      this.auth,
      email,
      password
    );

    const user = credential.user;

    const snap = await getDoc(doc(this.firestore, 'users', user.uid));

    if (snap.data()?.['disabled'] === true) {
      await signOut(this.auth);
      throw new Error("Votre compte a été désactivé par l'administrateur.");
    }

    return user;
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
