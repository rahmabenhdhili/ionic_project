import { TestBed } from '@angular/core/testing';
import { describe, beforeEach, it, expect } from 'vitest';

import { Auth } from './auth';
import { Auth as FirebaseAuth } from '@angular/fire/auth';
import { Firestore } from '@angular/fire/firestore';

describe('Auth', () => {
  let service: Auth;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        Auth,
        { provide: FirebaseAuth, useValue: {} },
        { provide: Firestore, useValue: {} }
      ]
    });

    service = TestBed.inject(Auth);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});