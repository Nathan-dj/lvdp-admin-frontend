import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list'; // Importez MatListModule pour les liens de liste
import { MatToolbarModule } from '@angular/material/toolbar'; // Pour le titre de la navbar
import { AdminUsersService } from '../../../modules/admin-users/admin-users.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatButtonModule,
    MatIconModule,
    MatToolbarModule, // Ajoutez MatToolbarModule
    MatListModule // Ajoutez MatListModule
  ],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent {
  // Votre logique de navigation ici
  constructor(public adminUsersService: AdminUsersService) { } // Rendre public pour le template

  ngOnInit(): void {
  }

  logout(): void {
    this.adminUsersService.logout();
  }
}