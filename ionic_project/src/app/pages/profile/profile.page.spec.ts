import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach } from 'vitest';
import { provideRouter } from '@angular/router';

import { ProfilePage } from './profile.page';
import { Auth } from '../../services/auth';
import { Profile } from '../../services/profile';
import { Photo } from '../../services/photo';

describe('ProfilePage', () => {
  let component: ProfilePage;
  let fixture: ComponentFixture<ProfilePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfilePage],
      providers: [
        provideRouter([]),
        { provide: Auth, useValue: { getCurrentUser: () => null } },     // faux services
        { provide: Profile, useValue: { getProfile: async () => null } },
        { provide: Photo, useValue: {} }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProfilePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
