import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MatchingPage } from './matching.page';
import { Matching } from '../../services/matching';
import { Auth } from '../../services/auth';

describe('MatchingPage', () => {
  let component: MatchingPage;
  let fixture: ComponentFixture<MatchingPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MatchingPage],
      providers: [
        provideRouter([]),
        // Faux services : le test n'appelle pas le vrai Firebase
        { provide: Matching, useValue: { findMatches: async () => ({ mine: [], results: [] }) } },
        { provide: Auth, useValue: { getCurrentUser: () => null } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(MatchingPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
