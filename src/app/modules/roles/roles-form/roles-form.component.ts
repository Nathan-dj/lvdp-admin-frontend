import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { RolesService, Role } from '../roles.service';
import { ActivatedRoute, Router } from '@angular/router';

// Importations Material pour les champs de formulaire et les boutons
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-role-form',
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
  templateUrl: './roles-form.component.html',
  styleUrls: ['./roles-form.component.css']
})
export class RoleFormComponent implements OnInit {
  roleForm!: FormGroup;
  isEditMode = false;
  roleId: number | null = null;
  error: string | null = null;

  constructor(
    private fb: FormBuilder,
    private rolesService: RolesService,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.roleForm = this.fb.group({
      name: ['', Validators.required],
      description: ['']
    });

    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.isEditMode = true;
        this.roleId = +id;
        this.loadRole(this.roleId);
      } else {
        this.isEditMode = false;
      }
    });
  }

  loadRole(id: number): void {
    this.rolesService.getRoleById(id).subscribe({
      next: (response) => {
        if (response.success && response.role) {
          this.roleForm.patchValue(response.role);
        } else {
          this.error = response.detail || 'Rôle non trouvé.';
          this.router.navigate(['/roles']);
        }
      },
      error: (err) => {
        console.error('Échec du chargement des détails du rôle :', err);
        this.error = err.message || 'Erreur lors du chargement des détails du rôle.';
        this.router.navigate(['/roles']);
      }
    });
  }

  onSubmit(): void {
    if (this.roleForm.invalid) {
      this.roleForm.markAllAsTouched();
      this.snackBar.open('Veuillez corriger les erreurs du formulaire.', 'Fermer', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
      return;
    }

    const roleData: Role = this.roleForm.value;

    if (this.isEditMode && this.roleId) {
      this.rolesService.updateRole(this.roleId, roleData).subscribe({
        next: (response) => {
          if (response.success) {
            this.snackBar.open('Rôle mis à jour avec succès !', 'Fermer', {
              duration: 3000,
              panelClass: ['success-snackbar']
            });
            this.router.navigate(['/roles']);
          } else {
            this.error = response.message || 'Échec de la mise à jour.';
            this.snackBar.open(this.error ?? 'Échec de la mise à jour.', 'Fermer', {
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
      this.rolesService.createRole(roleData).subscribe({
        next: (response) => {
          if (response.success) {
            this.snackBar.open('Rôle créé avec succès !', 'Fermer', {
              duration: 3000,
              panelClass: ['success-snackbar']
            });
            this.router.navigate(['/roles']);
          } else {
            this.error = response.message || 'Échec de la création.';
            this.snackBar.open(this.error ?? 'Échec de la création.', 'Fermer', {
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
    this.router.navigate(['/roles']);
  }
}
