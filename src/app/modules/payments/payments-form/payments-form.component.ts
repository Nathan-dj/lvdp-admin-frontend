import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { PaymentService, Payment } from '../payments.service';
import { ActivatedRoute, Router } from '@angular/router';

// Importez les services et interfaces des modules liés pour les sélecteurs
import { UsersService, User } from '../../users/users.service';
import { SubscriptionsService, Subscription } from '../../subscriptions/subscriptions.service';
import { JournalsService, Journal } from '../../journals/journals.service';
import { BooksService, Book } from '../../books/books.service';
import { ArticlesService, Article } from '../../articles/articles.service';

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
  selector: 'app-payment-form',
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
  templateUrl: './payments-form.component.html',
  styleUrls: ['./payments-form.component.css']
})
export class PaymentFormComponent implements OnInit {
  paymentForm!: FormGroup;
  isEditMode = false;
  paymentId: number | null = null;
  error: string | null = null;

  // Listes pour les sélecteurs des clés étrangères
  users: User[] = [];
  subscriptions: Subscription[] = [];
  journals: Journal[] = [];
  books: Book[] = [];
  articles: Article[] = [];

  // Options pour les champs de sélection
  currencies = ['USD', 'EUR', 'XAF', 'GBP']; // Exemples de devises
  paymentMethods = ['MobileMoney', 'OrangeMoney', 'Card', 'BankTransfer'];
  paymentStatuses = ['Pending', 'Completed', 'Failed', 'Refunded'];

  // Indicateurs de chargement pour les sélecteurs
  loadingUsers = true;
  loadingSubscriptions = true;
  loadingJournals = true;
  loadingBooks = true;
  loadingArticles = true;

  constructor(
    private fb: FormBuilder,
    private paymentService: PaymentService,
    private usersService: UsersService,
    private subscriptionsService: SubscriptionsService,
    private journalsService: JournalsService,
    private booksService: BooksService,
    private articlesService: ArticlesService,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.paymentForm = this.fb.group({
      amount: [null, [Validators.required, Validators.min(0.01)]],
      currency: ['', Validators.required],
      method: ['', Validators.required],
      transaction_id: ['', Validators.required],
      status: ['Pending', Validators.required],
      payment_date: [new Date(), Validators.required], // Initialiser avec un objet Date pour MatDatepicker
      reference_code: [''],

      // Champs pour les clés étrangères
      users_id: [null, Validators.required],
      subscriptions_id: [null],
      journals_id: [null],
      books_id: [null],
      articles_id: [null],
    });

    this.loadRelatedData(); // Charger les données pour les sélecteurs

    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.isEditMode = true;
        this.paymentId = +id;
        this.loadPayment(this.paymentId);
      } else {
        this.isEditMode = false;
      }
    });

    // Écouter les changements des IDs de contenu pour ajuster les validateurs si nécessaire
    // Pas de logique conditionnelle complexe ici, car plusieurs FKs peuvent être nulles.
    // La validation se fera sur le fait qu'au moins une FK de contenu est remplie si nécessaire.
  }

  loadRelatedData(): void {
    this.usersService.getAllUsers().subscribe({
      next: (response) => { this.users = response.listEntity || []; this.loadingUsers = false; },
      error: (err) => { console.error('Failed to load users:', err); this.error = err.message || 'Error loading users.'; this.loadingUsers = false; this.users = []; }
    });
    this.subscriptionsService.getAllSubscriptions().subscribe({
      next: (response) => { this.subscriptions = response.listEntity || []; this.loadingSubscriptions = false; },
      error: (err) => { console.error('Failed to load subscriptions:', err); this.error = err.message || 'Error loading subscriptions.'; this.loadingSubscriptions = false; this.subscriptions = []; }
    });
    this.journalsService.getAllJournals().subscribe({
      next: (response) => { this.journals = response.listEntity || []; this.loadingJournals = false; },
      error: (err) => { console.error('Failed to load journals:', err); this.error = err.message || 'Error loading journals.'; this.loadingJournals = false; this.journals = []; }
    });
    this.booksService.getAllBooks().subscribe({
      next: (response) => { this.books = response.listEntity || []; this.loadingBooks = false; },
      error: (err) => { console.error('Failed to load books:', err); this.error = err.message || 'Error loading books.'; this.loadingBooks = false; this.books = []; }
    });
    this.articlesService.getAllArticles().subscribe({
      next: (response) => { this.articles = response.listEntity || []; this.loadingArticles = false; },
      error: (err) => { console.error('Failed to load articles:', err); this.error = err.message || 'Error loading articles.'; this.loadingArticles = false; this.articles = []; }
    });
  }

  loadPayment(id: number): void {
    this.paymentService.getPaymentById(id).subscribe({
      next: (response) => {
        if (response.success && response.payment) {
          const payment = response.payment;
          this.paymentForm.patchValue({
            amount: payment.amount,
            currency: payment.currency,
            method: payment.method,
            transaction_id: payment.transaction_id,
            status: payment.status,
            // Convertir la chaîne ISO en objet Date pour MatDatepicker
            payment_date: payment.payment_date ? new Date(payment.payment_date) : null,
            reference_code: payment.reference_code,
            users_id: payment.users_id,
            subscriptions_id: payment.subscriptions_id,
            journals_id: payment.journals_id,
            books_id: payment.books_id,
            articles_id: payment.articles_id,
          });
        } else {
          this.error = response.detail || 'Paiement non trouvé.';
          this.router.navigate(['/payments']);
        }
      },
      error: (err) => {
        console.error('Échec du chargement des détails du paiement :', err);
        this.error = err.message || 'Erreur lors du chargement des détails du paiement.';
        this.router.navigate(['/payments']);
      }
    });
  }

  onSubmit(): void {
    if (this.paymentForm.invalid) {
      this.paymentForm.markAllAsTouched(); // Afficher les messages d'erreur de validation
      this.snackBar.open('Veuillez corriger les erreurs du formulaire.', 'Fermer', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
      return;
    }

    const rawData = this.paymentForm.value;
    // Formater la date de Date Object à ISO string pour le backend Devups
    const formattedData: Payment = {
      ...rawData,
      payment_date: rawData.payment_date ? rawData.payment_date.toISOString() : null,
    };

    if (this.isEditMode && this.paymentId) {
      this.paymentService.updatePayment(this.paymentId, formattedData).subscribe({
        next: (response) => {
          if (response.success) {
            this.snackBar.open('Paiement mis à jour avec succès !', 'Fermer', {
              duration: 3000,
              panelClass: ['success-snackbar']
            });
            this.router.navigate(['/payments']);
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
      this.paymentService.createPayment(formattedData).subscribe({
        next: (response) => {
          if (response.success) {
            this.snackBar.open('Paiement créé avec succès !', 'Fermer', {
              duration: 3000,
              panelClass: ['success-snackbar']
            });
            this.router.navigate(['/payments']);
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
    this.router.navigate(['/payments']);
  }
}