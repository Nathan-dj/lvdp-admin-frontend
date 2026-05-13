import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { UsersService, User } from '../users.service';
import { ActivatedRoute, Router } from '@angular/router';

// Importations Material pour les champs de formulaire et les boutons
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule
  ],
  templateUrl: './users-form.component.html',
  styleUrls: ['./users-form.component.css']
})
export class UserFormComponent implements OnInit {
  userForm!: FormGroup;
  isEditMode = false;
  userId: number | null = null;
  error: string | null = null;

  constructor(
    private fb: FormBuilder,
    private usersService: UsersService,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar // Injectez MatSnackBar pour les messages de succès/erreur
  ) { }

  ngOnInit(): void {
    this.userForm = this.fb.group({
      first_name: ['', Validators.required],
      last_name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone_number: [''],
    });

    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.isEditMode = true;
        this.userId = +id;
        this.loadUser(this.userId);
      } else {
        this.isEditMode = false;
      }
    });
  }

  loadUser(id: number): void {
    this.usersService.getUserById(id).subscribe({
      next: (response) => {
        if (response.success && response.users) { // Utilise response.users comme confirmé
          const user = response.users;
          this.userForm.patchValue({
            first_name: user.first_name,
            last_name: user.last_name,
            email: user.email,
            phone_number: user.phone_number,
          });
        } else {
          this.error = response.detail || 'Utilisateur non trouvé.';
          this.router.navigate(['/users']);
        }
      },
      error: (err) => {
        console.error('Échec du chargement des détails de l\'utilisateur :', err);
        this.error = err.message || 'Erreur lors du chargement des détails de l\'utilisateur.';
        this.router.navigate(['/users']);
      }
    });
  }

  onSubmit(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      this.snackBar.open('Veuillez corriger les erreurs du formulaire.', 'Fermer', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
      return;
    }

    const userData: User = this.userForm.value;

    if (this.isEditMode && this.userId) {
      this.usersService.updateUser(this.userId, userData).subscribe({
        next: (response) => {
          if (response.success) {
            this.snackBar.open('Utilisateur mis à jour avec succès !', 'Fermer', {
              duration: 3000,
              panelClass: ['success-snackbar']
            });
            this.router.navigate(['/users']);
          } else {
            this.error = response.message || 'Échec de la mise à jour.';
            this.snackBar.open(this.error ?? 'Une erreur est survenue.', 'Fermer', {
              duration: 5000,
              panelClass: ['error-snackbar']
            });
          }
        },
        error: (err) => {
          console.error('Échec de la mise à jour :', err);
          // L'erreur est déjà gérée par api.service.ts via MatSnackBar
        }
      });
    } else {
      this.usersService.createUser(userData).subscribe({
        next: (response) => {
          if (response.success) {
            this.snackBar.open('Utilisateur créé avec succès !', 'Fermer', {
              duration: 3000,
              panelClass: ['success-snackbar']
            });
            this.router.navigate(['/users']);
          } else {
            this.error = response.message || 'Échec de la création.';
            this.snackBar.open(this.error ?? 'Une erreur est survenue.', 'Fermer', {
              duration: 5000,
              panelClass: ['error-snackbar']
            });
          }
        },
        error: (err) => {
          console.error('Échec de la création :', err);
          // L'erreur est déjà gérée par api.service.ts via MatSnackBar
        }
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/users']);
  }
}