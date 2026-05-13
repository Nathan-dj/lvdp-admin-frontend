import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NavbarComponent } from './shared/components/navbar/navbar.component'; // La navbar sera notre contenu de sidenav
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialogModule } from '@angular/material/dialog';
import { MatCardModule } from '@angular/material/card'; // Gardé pour le test de thème, pourra être retiré

// Importations pour MatSidenav
import { MatSidenavModule } from '@angular/material/sidenav'; // Importez MatSidenavModule
import { MatToolbarModule } from '@angular/material/toolbar'; // Pour la barre supérieure
import { MatIconModule } from '@angular/material/icon';       // Pour l'icône du menu
import { MatButtonModule } from '@angular/material/button';   // Pour le bouton du menu
import { AdminUsersService } from './modules/admin-users/admin-users.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    NavbarComponent, // La navbar sera utilisée comme contenu de la sidenav
    MatSnackBarModule,
    MatDialogModule,
    MatCardModule,
    MatSidenavModule,   // Ajoutez MatSidenavModule
    MatToolbarModule,   // Ajoutez MatToolbarModule
    MatIconModule,      // Ajoutez MatIconModule
    MatButtonModule     // Ajoutez MatButtonModule
  ],
  template: `
  <ng-container *ngIf="adminUsersService.isLoggedIn(); else loginPage">
    <!-- Mat Toolbar en haut pour le titre et le bouton de menu -->
    <mat-toolbar color="primary" class="app-toolbar">
      <button mat-icon-button (click)="sidenav.toggle()">
        <mat-icon>menu</mat-icon>
      </button>
      <span>Tableau de Bord Admin LVDP</span>
    </mat-toolbar>

    <!-- Conteneur principal avec la sidenav -->
    <mat-sidenav-container class="app-sidenav-container">
      <!-- La sidenav elle-même -->
      <mat-sidenav #sidenav mode="side" opened class="app-sidenav">
        <!-- Notre composant Navbar sera le contenu de la sidenav -->
        <app-navbar></app-navbar>
      </mat-sidenav>

      <!-- Le contenu principal de l'application -->
      <mat-sidenav-content class="app-sidenav-content">
        <!-- Le router-outlet affichera les composants des routes -->
        <router-outlet></router-outlet>
      </mat-sidenav-content>
    </mat-sidenav-container>
  </ng-container>

  <ng-template #loginPage>
  <router-outlet></router-outlet>
  </ng-template>
  `,
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'mon-projet-admin';

  constructor(public adminUsersService: AdminUsersService) {
    // Le service est public pour être accessible directement dans le template HTML
  }
    // Méthode pour la déconnexion
  logout(): void {
    this.adminUsersService.logout();
  }
}