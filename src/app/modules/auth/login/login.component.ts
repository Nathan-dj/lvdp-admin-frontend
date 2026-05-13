// src/app/modules/auth/login/login.component.ts

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AdminUsersService, LoginResponse } from '../../admin-users/admin-users.service'; // Utilisez AdminUsersService

// Angular Material Imports
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { finalize } from 'rxjs/operators';
import { MatIconModule } from "@angular/material/icon";

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatIconModule
],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  loading = false;
  error: string | null = null;

  constructor(
    private fb: FormBuilder,
    private adminUsersService: AdminUsersService, // Injectez AdminUsersService
    private router: Router,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.initForm();
    // Si déjà connecté, rediriger immédiatement
    if (this.adminUsersService.isLoggedIn()) {
      this.router.navigate(['/admin_users']);
    }
  }

  initForm(): void {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  onSubmit(): void {
    this.error = null; // Réinitialiser l'erreur
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      this.snackBar.open('Veuillez entrer votre nom d\'utilisateur et votre mot de passe.', 'Fermer', { duration: 3000 });
      return;
    }

    this.loading = true;
    const { username, password } = this.loginForm.value;

    // Appel direct à la méthode login du AdminUsersService
    this.adminUsersService.login(username, password).pipe(
      finalize(() => this.loading = false) // S'exécute toujours à la fin
    ).subscribe((response: LoginResponse) => {
      if (response.success) {
        this.snackBar.open('Connexion réussie !', 'Fermer', { duration: 3000, panelClass: ['success-snackbar'] });
        this.router.navigate(['/admin_users']); 
      } else {
        this.error = response.detail || 'Nom d\'utilisateur ou mot de passe incorrect.';
        this.snackBar.open(this.error, 'Fermer', { duration: 5000, panelClass: ['error-snackbar'] });
      }
    });
  }
}