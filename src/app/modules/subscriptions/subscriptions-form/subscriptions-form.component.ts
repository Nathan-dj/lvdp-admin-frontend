import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SubscriptionsService, Subscription } from '../subscriptions.service';
import { ActivatedRoute, Router } from '@angular/router';
import { UsersService, User } from '../../users/users.service';

// Importations Material pour les champs de formulaire et les boutons
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker'; // Pour les dates
import { MatNativeDateModule } from '@angular/material/core';     // Pour les dates

@Component({
  selector: 'app-subscription-form',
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
    MatDatepickerModule, // Ajoutez MatDatepickerModule
    MatNativeDateModule  // Ajoutez MatNativeDateModule
  ],
  templateUrl: './subscriptions-form.component.html',
  styleUrls: ['./subscriptions-form.component.css']
})
export class SubscriptionFormComponent implements OnInit {
  subscriptionForm!: FormGroup;
  isEditMode = false;
  subscriptionId: number | null = null;
  error: string | null = null;

  users: User[] = [];
  loadingUsers = true;

  subscriptionTypes = ['Daily', 'Monthly', 'Yearly'];
  subscriptionStatuses = ['active', 'expired', 'cancelled'];

  constructor(
    private fb: FormBuilder,
    private subscriptionsService: SubscriptionsService,
    private usersService: UsersService,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.subscriptionForm = this.fb.group({
      type: ['', Validators.required],
      start_date: ['', Validators.required],
      end_date: ['', Validators.required],
      status: ['pending', Validators.required],
      users_id: [null, Validators.required]
    });

    this.loadUsers();

    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.isEditMode = true;
        this.subscriptionId = +id;
        this.loadSubscription(this.subscriptionId);
      } else {
        this.isEditMode = false;
        // Pour MatDatepicker, la valeur doit être un objet Date, pas une chaîne YYYY-MM-DD
        this.subscriptionForm.patchValue({ start_date: new Date() });
      }
    });
  }

  // Ne pas utiliser getCurrentDate() car MatDatepicker gère les objets Date
  // getCurrentDate(): string { ... }

  loadUsers(): void {
    this.loadingUsers = true;
    this.usersService.getAllUsers().subscribe({
      next: (response) => {
        this.users = response.listEntity || []; // Utilisez listEntity
        this.loadingUsers = false;
      },
      error: (err) => {
        console.error('Échec du chargement des utilisateurs :', err);
        this.error = err.message || 'Erreur lors du chargement des utilisateurs.';
        this.loadingUsers = false;
        this.users = [];
      }
    });
  }

  loadSubscription(id: number): void {
    this.subscriptionsService.getSubscriptionById(id).subscribe({
      next: (response) => {
        if (response.success && response.subscription) {
          const subscription = response.subscription;
          this.subscriptionForm.patchValue({
            type: subscription.type,
            // Convertir la chaîne YYYY-MM-DD en objet Date pour MatDatepicker
            start_date: subscription.start_date ? new Date(subscription.start_date) : null,
            end_date: subscription.end_date ? new Date(subscription.end_date) : null,
            status: subscription.status,
            users_id: subscription.users_id
          });
        } else {
          this.error = response.detail || 'Abonnement non trouvé.';
          this.router.navigate(['/subscriptions']);
        }
      },
      error: (err) => {
        console.error('Échec du chargement des détails de l\'abonnement :', err);
        this.error = err.message || 'Erreur lors du chargement des détails de l\'abonnement.';
        this.router.navigate(['/subscriptions']);
      }
    });
  }

  onSubmit(): void {
    if (this.subscriptionForm.invalid) {
      this.subscriptionForm.markAllAsTouched();
      this.snackBar.open('Veuillez corriger les erreurs du formulaire.', 'Fermer', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
      return;
    }

    const rawData = this.subscriptionForm.value;
    // Formater les dates de Date Object à YYYY-MM-DD pour le backend Devups
    const formattedData: Subscription = {
      ...rawData,
      start_date: rawData.start_date ? rawData.start_date.toISOString().split('T')[0] : null,
      end_date: rawData.end_date ? rawData.end_date.toISOString().split('T')[0] : null,
    };

    if (this.isEditMode && this.subscriptionId) {
      this.subscriptionsService.updateSubscription(this.subscriptionId, formattedData).subscribe({
        next: (response) => {
          if (response.success) {
            this.snackBar.open('Abonnement mis à jour avec succès !', 'Fermer', {
              duration: 3000,
              panelClass: ['success-snackbar']
            });
            this.router.navigate(['/subscriptions']);
          } else {
            this.error = response.message || 'Échec de la mise à jour.';
            this.snackBar.open(this.error ?? 'Erreur lors de la mise à jour.', 'Fermer', {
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
      this.subscriptionsService.createSubscription(formattedData).subscribe({
        next: (response) => {
          if (response.success) {
            this.snackBar.open('Abonnement créé avec succès !', 'Fermer', {
              duration: 3000,
              panelClass: ['success-snackbar']
            });
            this.router.navigate(['/subscriptions']);
          } else {
            this.error = response.message || 'Échec de la création.';
            this.snackBar.open(this.error ?? 'Erreur lors de la création.', 'Fermer', {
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
    this.router.navigate(['/subscriptions']);
  }
}