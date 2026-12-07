import { Injectable, EnvironmentInjector, runInInjectionContext } from '@angular/core';
import { Firestore, collection, getDocs, doc, updateDoc } from '@angular/fire/firestore';
import { UserProfile } from './profile';

@Injectable({
  providedIn: 'root'
})
export class Users {

  constructor(
    private firestore: Firestore,
    private injector: EnvironmentInjector
  ) {}

  // Récupère tous les utilisateurs, du plus récent au plus ancien
  async getAll(): Promise<UserProfile[]> {
    const snap = await runInInjectionContext(this.injector, () =>
      getDocs(collection(this.firestore, 'users'))
    );
    return snap.docs
      .map(d => d.data() as UserProfile)
      .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
  }

  // Désactive ou réactive un utilisateur (on ne supprime jamais)
  async setDisabled(uid: string, disabled: boolean): Promise<void> {
    await runInInjectionContext(this.injector, () =>
      updateDoc(doc(this.firestore, 'users', uid), { disabled })
    );
  }
}
