import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminUsersPage } from './admin-users.page';
import { Users } from '../../services/users';
import { Auth } from '../../services/auth';

describe('AdminUsersPage', () => {
  let component: AdminUsersPage;
  let fixture: ComponentFixture<AdminUsersPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminUsersPage],
      providers: [
        // Faux services : le test n'appelle pas le vrai Firebase
        { provide: Users, useValue: { getAll: async () => [], setDisabled: async () => {} } },
        { provide: Auth, useValue: { getCurrentUser: () => null } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AdminUsersPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
