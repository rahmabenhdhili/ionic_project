import { Injectable, EnvironmentInjector, runInInjectionContext } from '@angular/core';
import { Firestore, doc, getDoc, updateDoc } from '@angular/fire/firestore';

// Structure d'un profil utilisateur dans Firestore (collection "users")
export interface UserProfile {
  uid: string;
  nom: string;
  prenom: string;
  age: number;
  email: string;
  photoURL: string;
  role: 'user' | 'admin';
  disabled: boolean;
  createdAt: number;
}

// Champs que l'utilisateur a le droit de modifier
export type ProfileUpdate = Partial<Pick<UserProfile, 'nom' | 'prenom' | 'age' | 'photoURL'>>;

@Injectable({
  providedIn: 'root'
})
export class Profile {

  constructor(
    private firestore: Firestore,
    private injector: EnvironmentInjector
  ) {}

  // Lit le profil d'un utilisateur
  async getProfile(uid: string): Promise<UserProfile | null> {
    // runInInjectionContext : AngularFire exige d'être appelé dans le contexte d'Angular
    const snap = await runInInjectionContext(this.injector, () =>
      getDoc(doc(this.firestore, 'users', uid))
    );
    return snap.exists() ? (snap.data() as UserProfile) : null;
  }

  // Modifie le profil (jamais role ni disabled : les règles Firestore l'interdisent)
  async updateProfile(uid: string, data: ProfileUpdate): Promise<void> {
    await runInInjectionContext(this.injector, () =>
      updateDoc(doc(this.firestore, 'users', uid), data)
    );
  }
}
