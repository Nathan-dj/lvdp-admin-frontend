import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AdminUsersService, AdminUser } from '../admin-users.service';
import { RolesService, Role } from '../../roles/roles.service'; // Importez le RolesService réel
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner'; // Gardé pour le chargement des rôles

@Component({
  selector: 'app-admin-user-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatProgressSpinnerModule // Gardé pour le chargement des rôles
  ],
  templateUrl: './admin-users-form.component.html',
  styleUrls: ['./admin-users-form.component.css']
})
export class AdminUserFormComponent implements OnInit {
  adminUserForm!: FormGroup;
  isEditMode = false;
  adminUserId: number | null = null;
  error: string | null = null;
  loading = false; // Pour le chargement initial de l'utilisateur (localStorage rapide)
  submitting = false; // Pour l'envoi du formulaire (localStorage rapide)

  availableRoles: Role[] = []; // Liste des rôles disponibles
  loadingRoles = true; // Pour le chargement des rôles (vient du backend)

  constructor(
    private fb: FormBuilder,
    private adminUsersService: AdminUsersService,
    private rolesService: RolesService, // Injectez le RolesService réel
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.adminUserForm = this.fb.group({
      id: [null],
      username: ['', Validators.required], // Champ username
      email: ['', [Validators.required, Validators.email]],
      password: ['', this.isEditMode ? null : Validators.required], // Mot de passe requis seulement à la création
      roles_id: [null, Validators.required] // Clé étrangère du rôle
    });

    this.loadRoles(); // Charge les rôles au démarrage (vient du backend)

    this.adminUserId = +this.route.snapshot.params['id'];
    this.isEditMode = !!this.adminUserId;

    if (this.isEditMode && this.adminUserId) {
      // Pas de `this.loading = true;` car localStorage est rapide
      this.adminUsersService.getAdminUserById(this.adminUserId).subscribe({
        next: (response) => {
          if (response.success && response.admin_users) {
            const { password, ...adminDataWithoutPassword } = response.admin_users;
            this.adminUserForm.patchValue({
              username: adminDataWithoutPassword.username,
              email: adminDataWithoutPassword.email,
              roles_id: adminDataWithoutPassword.roles_id
            });
          } else {
            this.snackBar.open('Utilisateur administrateur non trouvé.', 'Fermer', { duration: 3000 });
            this.router.navigate(['/admin_users']);
          }
        },
        error: (err) => {
          console.error('Erreur lors du chargement de l\'utilisateur administrateur :', err);
          this.snackBar.open(err.message || 'Erreur de chargement des données.', 'Fermer', { duration: 5000 });
          this.router.navigate(['/admin_users']);
        }
      });
    }
  }

  loadRoles(): void {
    this.loadingRoles = true; // Indique le chargement des rôles depuis le backend
    this.rolesService.getAllRoles().subscribe({
      next: (response) => {
        this.availableRoles = response.listEntity || [];
        this.loadingRoles = false; // Fin du chargement des rôles
      },
      error: (err) => {
        console.error('Échec du chargement des rôles :', err);
        this.error = err.message || 'Erreur lors du chargement des rôles.';
        this.loadingRoles = false; // Fin du chargement des rôles en cas d'erreur
        this.availableRoles = [];
      }
    });
  }

  onSubmit(): void {
    if (this.adminUserForm.invalid) {
      this.adminUserForm.markAllAsTouched();
      this.snackBar.open('Veuillez corriger les erreurs dans le formulaire.', 'Fermer', { duration: 3000 });
      return;
    }

    this.submitting = true; // Indique l'envoi du formulaire (localStorage rapide)
    const adminUser: AdminUser = this.adminUserForm.value;

    if (this.isEditMode && this.adminUserId) {
      this.adminUsersService.updateAdminUser(this.adminUserId, adminUser).subscribe({
        next: () => {
          this.snackBar.open('Utilisateur administrateur mis à jour avec succès !', 'Fermer', { duration: 3000 });
          this.router.navigate(['/admin_users']);
          this.submitting = false; // Fin de l'envoi
        },
        error: (err) => {
          console.error('Erreur lors de la mise à jour de l\'utilisateur administrateur :', err);
          this.snackBar.open(err.message || 'Erreur lors de la mise à jour.', 'Fermer', { duration: 5000 });
          this.submitting = false; // Fin de l'envoi en cas d'erreur
        }
      });
    } else {
      this.adminUsersService.createAdminUser(adminUser).subscribe({
        next: () => {
          this.snackBar.open('Utilisateur administrateur créé avec succès !', 'Fermer', { duration: 3000 });
          this.router.navigate(['/admin_users']);
          this.submitting = false; // Fin de l'envoi
        },
        error: (err) => {
          console.error('Erreur lors de la création de l\'utilisateur administrateur :', err);
          this.snackBar.open(err.message || 'Erreur lors de la création.', 'Fermer', { duration: 5000 });
          this.submitting = false; // Fin de l'envoi en cas d'erreur
        }
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/admin_users']);
  }
}
