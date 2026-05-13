import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NotificationService, NotificationModel } from '../notifications.service';
import { ActivatedRoute, Router } from '@angular/router';

// Importez le service et l'interface AdminUser pour le sélecteur
import { AdminUsersService, AdminUser } from '../../admin-users/admin-users.service';

// Importations Material pour les champs de formulaire et les boutons
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';

@Component({
  selector: 'app-notification-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  templateUrl: './notifications-form.component.html',
  styleUrls: ['./notifications-form.component.css']
})
export class NotificationFormComponent implements OnInit {
  notificationForm!: FormGroup;
  isEditMode = false;
  notificationId: number | null = null;
  error: string | null = null;

  adminUsers: AdminUser[] = [];
  loadingAdminUsers = true;

  notificationStatuses = ['Draft', 'Sent', 'Scheduled', 'Failed'];

  constructor(
    private fb: FormBuilder,
    private notificationService: NotificationService,
    private adminUsersService: AdminUsersService,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.notificationForm = this.fb.group({
      title: ['', Validators.required],
      message: ['', Validators.required],
      sent_at: [new Date(), Validators.required], // Initialiser avec un objet Date pour MatDatepicker
      status: ['Draft', Validators.required],
      admin_users_id: [null, Validators.required]
    });

    this.loadAdminUsers(); // Charger les utilisateurs admin pour le sélecteur

    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.isEditMode = true;
        this.notificationId = +id;
        this.loadNotification(this.notificationId);
      } else {
        this.isEditMode = false;
      }
    });
  }

  loadAdminUsers(): void {
    this.loadingAdminUsers = true;
    this.adminUsersService.getAllAdminUsers().subscribe({
      next: (response) => {
        this.adminUsers = response.listEntity || [];
        this.loadingAdminUsers = false;
      },
      error: (err) => {
        console.error('Échec du chargement des utilisateurs admin :', err);
        this.error = err.message || 'Erreur lors du chargement des utilisateurs administrateurs.';
        this.loadingAdminUsers = false;
        this.adminUsers = [];
      }
    });
  }

  loadNotification(id: number): void {
    this.notificationService.getNotificationById(id).subscribe({
      next: (response) => {
        if (response.success && response.notification) {
          const notification = response.notification;
          this.notificationForm.patchValue({
            title: notification.title,
            message: notification.message,
            // Convertir la chaîne ISO en objet Date pour MatDatepicker
            sent_at: notification.sent_at ? new Date(notification.sent_at) : null,
            status: notification.status,
            admin_users_id: notification.admin_users_id
          });
        } else {
          this.error = response.detail || 'Notification non trouvée.';
          this.router.navigate(['/notifications']);
        }
      },
      error: (err) => {
        console.error('Échec du chargement des détails de la notification :', err);
        this.error = err.message || 'Erreur lors du chargement des détails de la notification.';
        this.router.navigate(['/notifications']);
      }
    });
  }

  onSubmit(): void {
    if (this.notificationForm.invalid) {
      this.notificationForm.markAllAsTouched();
      this.snackBar.open('Veuillez corriger les erreurs du formulaire.', 'Fermer', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
      return;
    }

    const rawData = this.notificationForm.value;
    // Formater la date de Date Object à ISO string pour le backend Devups
    const formattedData: NotificationModel = {
      ...rawData,
      sent_at: rawData.sent_at ? rawData.sent_at.toISOString() : null,
    };

    if (this.isEditMode && this.notificationId) {
      this.notificationService.updateNotification(this.notificationId, formattedData).subscribe({
        next: (response) => {
          if (response.success) {
            this.snackBar.open('Notification mise à jour avec succès !', 'Fermer', {
              duration: 3000,
              panelClass: ['success-snackbar']
            });
            this.router.navigate(['/notifications']);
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
      this.notificationService.createNotification(formattedData).subscribe({
        next: (response) => {
          if (response.success) {
            this.snackBar.open('Notification créée avec succès !', 'Fermer', {
              duration: 3000,
              panelClass: ['success-snackbar']
            });
            this.router.navigate(['/notifications']);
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
    this.router.navigate(['/notifications']);
  }
}