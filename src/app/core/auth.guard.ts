// src/app/core/auth.guard.ts

import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { AdminUsersService } from '../modules/admin-users/admin-users.service'; // Importez votre AdminUsersService

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(private adminUsersService: AdminUsersService, private router: Router) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {

    if (this.adminUsersService.isLoggedIn()) {
      return true; // L'utilisateur est connecté, autoriser l'accès à la route
    } else {
      // L'utilisateur n'est pas connecté, rediriger vers la page de connexion
      this.router.navigate(['/login']);
      return false;
    }
  }
}