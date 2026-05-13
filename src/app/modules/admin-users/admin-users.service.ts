// src/app/modules/admin-users/admin-users.service.ts

import { Injectable, Inject, PLATFORM_ID } from '@angular/core'; // <-- Import Inject, PLATFORM_ID
import { isPlatformBrowser } from '@angular/common'; // <-- Import isPlatformBrowser
import { Observable, of, throwError } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { RolesService, Role } from '../roles/roles.service';
import { Router } from '@angular/router';

// Interface AdminUser (unchanged)
export interface AdminUser {
  id?: number;
  username: string;
  password?: string;
  email: string;
  roles_id: number;
  roles?: Role;
}

// Interfaces for API responses (unchanged)
export interface AdminUserListResponse {
  success: boolean;
  listEntity: AdminUser[];
  total: number;
  detail?: string;
}

export interface AdminUserSingleResponse {
  success: boolean;
  admin_users: AdminUser;
  detail: string;
  exectime?: number;
}

// NOUVEAU: Interface pour la réponse de connexion (simplifiée)
export interface LoginResponse {
  success: boolean;
  admin_user?: AdminUser;
  detail?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AdminUsersService {
  private localStorageKey = 'adminUsers';
  private isLoggedInKey = 'isLoggedIn';
  private currentUserKey = 'currentUser';

  // Inject PLATFORM_ID to determine the execution environment
  constructor(
    private rolesService: RolesService,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object // Inject the platform ID
  ) {
    // Only access localStorage if running in a browser environment
    if (isPlatformBrowser(this.platformId)) { // <-- Use isPlatformBrowser to check
      // Initialiser des données de test si le localStorage est vide
      if (!localStorage.getItem(this.localStorageKey)) {
        const initialAdmins: AdminUser[] = [
          { id: 1, username: 'lvdpadmin', password: 'admin123', email: 'admin.lvdp@gmail.com', roles_id: 1 }
        ];
        this.saveAdmins(initialAdmins);
      }
    }
  }

  // --- Méthodes privées pour gérer le localStorage ---
  private getAdminsFromLocalStorage(): AdminUser[] {
    // Check again before accessing localStorage
    if (isPlatformBrowser(this.platformId)) {
      const data = localStorage.getItem(this.localStorageKey);
      return data ? JSON.parse(data) : [];
    }
    return []; // Return empty array if not in browser
  }

  private saveAdmins(admins: AdminUser[]): void {
    // Check again before accessing localStorage
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(this.localStorageKey, JSON.stringify(admins));
    }
  }

  // Méthode utilitaire pour peupler l'objet 'roles' à partir de 'roles_id' (unchanged)
  private populateRoles(admins: AdminUser[]): Observable<AdminUser[]> {
    if (admins.length === 0) {
      return of([]);
    }
    return this.rolesService.getAllRoles().pipe(
      map(rolesResponse => {
        const rolesMap = new Map<number, Role>();
        if (rolesResponse.listEntity) {
          rolesResponse.listEntity.forEach((role: Role) => rolesMap.set(role.id!, role));
        }
        return admins.map(admin => ({
          ...admin,
          roles: rolesMap.get(admin.roles_id)
        }));
      })
    );
  }

  // --- Méthodes CRUD (simulées avec localStorage, mais peuplement de rôle réel) ---
  // (No changes needed for these methods assuming they eventually call get/saveAdmins)

  getAllAdminUsers(): Observable<AdminUserListResponse> {
    const admins = this.getAdminsFromLocalStorage();
    return this.populateRoles(admins).pipe(
      map(populatedAdmins => ({ success: true, listEntity: populatedAdmins, total: populatedAdmins.length }))
    );
  }

  getAdminUserById(id: number): Observable<AdminUserSingleResponse> {
    const admins = this.getAdminsFromLocalStorage();
    const admin = admins.find(a => a.id === id);
    if (admin) {
      return this.populateRoles([admin]).pipe(
        map(populatedAdmins => ({ success: true, admin_users: populatedAdmins[0], detail: 'Admin user retrieved successfully' }))
      );
    } else {
      return throwError(() => new Error('Admin user not found'));
    }
  }

  createAdminUser(adminUser: AdminUser): Observable<AdminUserSingleResponse> {
    const admins = this.getAdminsFromLocalStorage();
    const newId = admins.length > 0 ? Math.max(...admins.map(a => a.id || 0)) + 1 : 1;
    const newAdmin = { ...adminUser, id: newId, roles: undefined };
    admins.push(newAdmin);
    this.saveAdmins(admins);
    return this.populateRoles([newAdmin]).pipe(
      map(populatedAdmins => ({ success: true, admin_users: populatedAdmins[0], detail: 'Admin user created successfully' }))
    );
  }

  updateAdminUser(id: number, updatedAdmin: Partial<AdminUser>): Observable<AdminUserSingleResponse> {
    let admins = this.getAdminsFromLocalStorage();
    const index = admins.findIndex(a => a.id === id);
    if (index > -1) {
      const existingAdmin = admins[index];
      const passwordToUse = updatedAdmin.password === '' ? existingAdmin.password : updatedAdmin.password;

      admins[index] = {
        ...existingAdmin,
        ...updatedAdmin,
        id: existingAdmin.id,
        password: passwordToUse,
        roles: undefined
      };
      this.saveAdmins(admins);
      return this.populateRoles([admins[index]]).pipe(
        map(populatedAdmins => ({ success: true, admin_users: populatedAdmins[0], detail: 'Admin user updated successfully' }))
      );
    } else {
      return throwError(() => new Error('Admin user not found for update'));
    }
  }

  deleteAdminUser(id: number): Observable<{ success: boolean; detail: string }> {
    let admins = this.getAdminsFromLocalStorage();
    const initialLength = admins.length;
    admins = admins.filter(a => a.id !== id);
    if (admins.length < initialLength) {
      this.saveAdmins(admins);
      return of({ success: true, detail: 'Utilisateur administrateur supprimé avec succès' });
    } else {
      return throwError(() => new Error('Utilisateur administrateur non trouvé pour la suppression'));
    }
  }

  // --- Méthodes d'authentification et de session ---

  login(username: string, password: string): Observable<LoginResponse> {
    // This method already calls getAdminsFromLocalStorage, which has the check
    const admins = this.getAdminsFromLocalStorage();
    const foundAdmin = admins.find(
      admin => admin.username === username && admin.password === password
    );

    if (foundAdmin) {
      return this.populateRoles([foundAdmin]).pipe(
        map(populatedAdmins => {
          const userForSession = { ...populatedAdmins[0] };
          delete userForSession.password;
          this.setSession(userForSession);
          return { success: true, admin_user: userForSession, detail: 'Connexion réussie' };
        })
      );
    } else {
      return of({ success: false, detail: 'Nom d\'utilisateur ou mot de passe incorrect.' });
    }
  }

  setSession(adminUser: AdminUser): void {
    // Check before setting localStorage
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(this.isLoggedInKey, 'true');
      localStorage.setItem(this.currentUserKey, JSON.stringify(adminUser));
    }
  }

  getCurrentUser(): AdminUser | null {
    // Check before getting localStorage
    if (isPlatformBrowser(this.platformId)) {
      const userJson = localStorage.getItem(this.currentUserKey);
      return userJson ? JSON.parse(userJson) : null;
    }
    return null;
  }

  isLoggedIn(): boolean {
    // Check before getting localStorage
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem(this.isLoggedInKey) === 'true';
    }
    return false;
  }

  logout(): void {
    // Check before removing from localStorage
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(this.isLoggedInKey);
      localStorage.removeItem(this.currentUserKey);
    }
    this.router.navigate(['/login']);
  }
}