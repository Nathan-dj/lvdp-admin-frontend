import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { UsercontentinteractionsService, UserContentInteraction } from '../usercontentinteractions.service';
import { ActivatedRoute, Router } from '@angular/router';

// Importez les services et interfaces des modules liés pour les sélecteurs
import { UsersService, User } from '../../users/users.service';
import { JournalsService, Journal } from '../../journals/journals.service';
import { ArticlesService, Article } from '../../articles/articles.service';
import { BooksService, Book } from '../../books/books.service';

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
  selector: 'app-usercontentinteractions-form',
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
  templateUrl: './usercontentinteractions-form.component.html',
  styleUrls: ['./usercontentinteractions-form.component.css']
})
export class UsercontentinteractionsFormComponent implements OnInit {
  interactionForm!: FormGroup;
  isEditMode = false;
  interactionId: number | null = null;
  error: string | null = null;

  // Listes pour les sélecteurs des clés étrangères
  users: User[] = [];
  journals: Journal[] = [];
  books: Book[] = [];
  articles: Article[] = [];

  // Options pour les champs de sélection
  contentTypes = ['Journal', 'Book', 'Article', 'Other'];
  interactionTypes = ['View', 'Download', 'Read', 'Share', 'Comment', 'Like', 'Other'];

  // Indicateurs de chargement pour les sélecteurs
  loadingUsers = true;
  loadingJournals = true;
  loadingBooks = true;
  loadingArticles = true;

  constructor(
    private fb: FormBuilder,
    private userContentInteractionsService: UsercontentinteractionsService,
    private usersService: UsersService,
    private journalsService: JournalsService,
    private booksService: BooksService,
    private articlesService: ArticlesService,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.interactionForm = this.fb.group({
      content_type: ['', Validators.required],
      interaction_type: ['', Validators.required],
      interaction_date: [this.getCurrentDateTime(), Validators.required], // Pré-rempli avec date/heure actuelle
      duration_seconds: [null], // Peut être nul ou 0, pas de validateur 'required'

      // Champs pour les clés étrangères
      users_id: [null, Validators.required],
      journals_id: [null], // Optionnel, car seul 'Journal' est requis conditionnellement
      books_id: [null],
      articles_id: [null],
    });

    this.loadRelatedData(); // Charger les données pour les sélecteurs

    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.isEditMode = true;
        this.interactionId = +id;
        this.loadInteraction(this.interactionId);
      } else {
        this.isEditMode = false;
        // Pour MatDatepicker, la valeur initiale doit être un objet Date si vous utilisez le picker
        // this.interactionForm.patchValue({ interaction_date: new Date() }); // Si vous voulez une date par défaut
      }
    });

    // Écouter les changements de content_type pour ajuster les validateurs des IDs de contenu
    this.interactionForm.get('content_type')?.valueChanges.subscribe(type => {
      this.resetContentIdValidators(type);
    });
  }

  // Helper pour obtenir la date et l'heure actuelles au format YYYY-MM-DD HH:MM:SS
  getCurrentDateTime(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const day = now.getDate().toString().padStart(2, '0');
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const seconds = now.getSeconds().toString().padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`; // Format pour Devups
  }

  loadRelatedData(): void {
    this.usersService.getAllUsers().subscribe({
      next: (response) => { this.users = response.listEntity || []; this.loadingUsers = false; },
      error: (err) => { console.error('Failed to load users:', err); this.error = err.message || 'Error loading users.'; this.loadingUsers = false; this.users = []; }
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

  loadInteraction(id: number): void {
    this.userContentInteractionsService.getUserContentInteractionById(id).subscribe({
      next: (response) => {
        if (response.success && response.usercontentinteraction) {
          const interaction = response.usercontentinteraction;
          // PatchValue pour remplir le formulaire
          this.interactionForm.patchValue({
            content_type: interaction.content_type,
            interaction_type: interaction.interaction_type,
            // Conserver le format string pour le champ input si pas de datepicker Material
            interaction_date: interaction.interaction_date,
            duration_seconds: interaction.duration_seconds,
            users_id: interaction.users_id,
            journals_id: interaction.journals_id,
            books_id: interaction.books_id,
            articles_id: interaction.articles_id,
          });
          this.resetContentIdValidators(interaction.content_type); // Appliquer les validateurs après patch
        } else {
          this.error = response.detail || 'Interaction non trouvée.';
          this.router.navigate(['/usercontentinteractions']); // Redirige si non trouvée
        }
      },
      error: (err) => {
        console.error('Échec du chargement des détails de l\'interaction :', err);
        this.error = err.message || 'Erreur lors du chargement des détails de l\'interaction.';
        this.router.navigate(['/usercontentinteractions']); // Redirige en cas d'erreur
      }
    });
  }

  resetContentIdValidators(contentType: string): void {
    const journalIdControl = this.interactionForm.get('journals_id');
    const bookIdControl = this.interactionForm.get('books_id');
    const articleIdControl = this.interactionForm.get('articles_id');

    // Réinitialiser tous les validateurs et valeurs des champs de contenu
    journalIdControl?.clearValidators();
    journalIdControl?.setValue(null);
    bookIdControl?.clearValidators();
    bookIdControl?.setValue(null);
    articleIdControl?.clearValidators();
    articleIdControl?.setValue(null);

    // Appliquer les validateurs en fonction du type de contenu
    if (contentType === 'Journal') {
      journalIdControl?.setValidators(Validators.required);
    } else if (contentType === 'Book') {
      bookIdControl?.setValidators(Validators.required);
    } else if (contentType === 'Article') {
      articleIdControl?.setValidators(Validators.required);
    }

    journalIdControl?.updateValueAndValidity();
    bookIdControl?.updateValueAndValidity();
    articleIdControl?.updateValueAndValidity();
  }


  onSubmit(): void {
    if (this.interactionForm.invalid) {
      this.interactionForm.markAllAsTouched(); // Afficher les messages d'erreur de validation
      this.snackBar.open('Veuillez corriger les erreurs du formulaire.', 'Fermer', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
      return;
    }

    const interactionData: UserContentInteraction = this.interactionForm.value;

    if (this.isEditMode && this.interactionId) {
      this.userContentInteractionsService.updateUserContentInteraction(this.interactionId, interactionData).subscribe({
        next: (response) => {
          if (response.success) {
            this.snackBar.open('Interaction mise à jour avec succès !', 'Fermer', {
              duration: 3000,
              panelClass: ['success-snackbar']
            });
            this.router.navigate(['/usercontentinteractions']);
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
      this.userContentInteractionsService.createUserContentInteraction(interactionData).subscribe({
        next: (response) => {
          if (response.success) {
            this.snackBar.open('Interaction créée avec succès !', 'Fermer', {
              duration: 3000,
              panelClass: ['success-snackbar']
            });
            this.router.navigate(['/usercontentinteractions']);
          } else {
            this.error = response.message || 'Échec de la création.';
            this.snackBar.open(this.error  ?? 'Échec de la création.', 'Fermer', {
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
    this.router.navigate(['/usercontentinteractions']);
  }
}