import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NotificationsrecipientsService, NotificationRecipient } from '../notificationsrecipients.service';
import { ActivatedRoute, Router } from '@angular/router';

// Importez les services et interfaces des modules liés pour les sélecteurs
import { NotificationService, NotificationModel } from '../../notifications/notifications.service';
import { UsersService, User } from '../../users/users.service';

// Importations Material pour les champs de formulaire et les boutons
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core'; // Nécessaire pour MatDatepicker

@Component({
  selector: 'app-notificationsrecipients-form',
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
  templateUrl: './notificationsrecipients-form.component.html',
  styleUrls: ['./notificationsrecipients-form.component.css']
})
export class NotificationsrecipientsFormComponent implements OnInit {
  recipientForm!: FormGroup;
  isEditMode = false;
  recipientId: number | null = null;
  error: string | null = null;

  // Listes pour les sélecteurs des clés étrangères
  notifications: NotificationModel[] = [];
  users: User[] = [];

  // Options pour les champs de sélection
  recipientStatuses = ['Sent', 'Delivered', 'Read', 'Failed'];

  // Indicateurs de chargement pour les sélecteurs
  loadingNotifications = true;
  loadingUsers = true;

  constructor(
    private fb: FormBuilder,
    private notificationsRecipientsService: NotificationsrecipientsService,
    private notificationService: NotificationService,
    private usersService: UsersService,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.recipientForm = this.fb.group({
      status: ['Sent', Validators.required],
      sent_at: [new Date(), Validators.required], // Initialiser avec un objet Date pour MatDatepicker
      notifications_id: [null, Validators.required],
      users_id: [null, Validators.required]
    });

    this.loadRelatedData(); // Charger les données pour les sélecteurs

    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.isEditMode = true;
        this.recipientId = +id;
        this.loadRecipient(this.recipientId);
      } else {
        this.isEditMode = false;
      }
    });
  }

  loadRelatedData(): void {
    this.notificationService.getAllNotifications().subscribe({
      next: (response) => { this.notifications = response.listEntity || []; this.loadingNotifications = false; },
      error: (err) => { console.error('Failed to load notifications:', err); this.error = err.message || 'Error loading notifications.'; this.loadingNotifications = false; this.notifications = []; }
    });
    this.usersService.getAllUsers().subscribe({
      next: (response) => { this.users = response.listEntity || []; this.loadingUsers = false; },
      error: (err) => { console.error('Failed to load users:', err); this.error = err.message || 'Error loading users.'; this.loadingUsers = false; this.users = []; }
    });
  }

  loadRecipient(id: number): void {
    this.notificationsRecipientsService.getNotificationRecipientById(id).subscribe({
      next: (response) => {
        if (response.success && response.notificationRecipient) {
          const recipient = response.notificationRecipient;
          this.recipientForm.patchValue({
            status: recipient.status,
            // Convertir la chaîne ISO en objet Date pour MatDatepicker
            sent_at: recipient.sent_at ? new Date(recipient.sent_at) : null,
            notifications_id: recipient.notifications_id,
            users_id: recipient.users_id
          });
        } else {
          this.error = response.detail || 'Destinataire de notification non trouvé.';
          this.router.navigate(['/notificationsrecipients']);
        }
      },
      error: (err) => {
        console.error('Échec du chargement des détails du destinataire :', err);
        this.error = err.message || 'Erreur lors du chargement des détails du destinataire.';
        this.router.navigate(['/notificationsrecipients']);
      }
    });
  }

  onSubmit(): void {
    if (this.recipientForm.invalid) {
      this.recipientForm.markAllAsTouched(); // Afficher les messages d'erreur de validation
      this.snackBar.open('Veuillez corriger les erreurs du formulaire.', 'Fermer', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
      return;
    }

    const rawData = this.recipientForm.value;
    // Formater la date de Date Object à ISO string pour le backend Devups
    const formattedData: NotificationRecipient = {
      ...rawData,
      sent_at: rawData.sent_at ? rawData.sent_at.toISOString() : null,
    };

    if (this.isEditMode && this.recipientId) {
      this.notificationsRecipientsService.updateNotificationRecipient(this.recipientId, formattedData).subscribe({
        next: (response) => {
          if (response.success) {
            this.snackBar.open('Destinataire de notification mis à jour avec succès !', 'Fermer', {
              duration: 3000,
              panelClass: ['success-snackbar']
            });
            this.router.navigate(['/notificationsrecipients']);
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
      this.notificationsRecipientsService.createNotificationRecipient(formattedData).subscribe({
        next: (response) => {
          if (response.success) {
            this.snackBar.open('Destinataire de notification créé avec succès !', 'Fermer', {
              duration: 3000,
              panelClass: ['success-snackbar']
            });
            this.router.navigate(['/notificationsrecipients']);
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
    this.router.navigate(['/notificationsrecipients']);
  }
}
