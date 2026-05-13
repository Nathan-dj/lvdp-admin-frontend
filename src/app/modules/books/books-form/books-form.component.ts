import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { BooksService, Book } from '../books.service';
import { Router, ActivatedRoute } from '@angular/router';

// Angular Material Imports for form fields and buttons
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { finalize, forkJoin, Observable } from 'rxjs';

@Component({
  selector: 'app-book-form',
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
    MatProgressSpinnerModule
  ],
  templateUrl: './books-form.component.html',
  styleUrls: ['./books-form.component.css']
})
export class BookFormComponent implements OnInit {
  bookForm!: FormGroup;
  isEditMode = false;
  bookId: number | null = null;
  error: string | null = null;
  loading = false; // Indicateur de chargement

  // Propriétés pour la gestion du fichier du livre (PDF/ePub)
  selectedBookFile: File | null = null;
  bookFilePreview: string | ArrayBuffer | null = null; // Pour afficher le nom du fichier ou un aperçu (si image)

  // Propriétés pour la gestion de l'image de couverture
  selectedCoverImage: File | null = null;
  coverImagePreview: string | ArrayBuffer | null = null; // Pour afficher un aperçu de l'image

  // Statuts de publication
  publicationStatuses = ['published', 'draft', 'archived'];

  constructor(
    private fb: FormBuilder,
    private booksService: BooksService,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.bookForm = this.fb.group({
      title: ['', Validators.required],
      author: ['', Validators.required],
      synopsis: [''],
      price: [0, [Validators.required, Validators.min(0)]], // Prix, avec validation minimum 0
      publication_status: ['draft', Validators.required]
      // file_path et cover_image_path ne sont pas dans le FormGroup pour l'upload
      // total_purchases est géré par le backend
    });

    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.isEditMode = true;
        this.bookId = +id;
        this.loadBook(this.bookId);
      } else {
        this.isEditMode = false;
      }
    });
  }

  loadBook(id: number): void {
    this.loading = true;
    this.booksService.getBookById(id).pipe(
      finalize(() => this.loading = false) // Désactiver le chargement à la fin
    ).subscribe({
      next: (response) => {
        if (response.success && response.book) {
          const book = response.book;
          this.bookForm.patchValue({
            title: book.title,
            author: book.author,
            synopsis: book.synopsis,
            price: book.price,
            publication_status: book.publication_status
          });
          // Afficher les chemins de fichiers existants
          if (book.file_path) {
            this.bookFilePreview = book.file_path.split('/').pop() || book.file_path; // Afficher juste le nom du fichier
          }
          if (book.cover_image_path) {
            this.coverImagePreview = book.cover_image_path; // L'URL complète pour l'aperçu de l'image
          }
        } else {
          this.error = response.detail || 'Livre non trouvé.';
          this.snackBar.open(this.error, 'Fermer', {
            duration: 5000,
            panelClass: ['error-snackbar']
          });
          this.router.navigate(['/books']);
        }
      },
      error: (err) => {
        console.error('Échec du chargement des détails du livre :', err);
        this.error = err.message || 'Erreur lors du chargement des détails du livre.';
        this.snackBar.open(this.error ?? 'Erreur lors du chargement des détails du livre.', 'Fermer', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
        this.router.navigate(['/books']);
      }
    });
  }

  // Gérer la sélection du fichier du livre (PDF/ePub)
  onBookFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedBookFile = input.files[0];
      this.bookFilePreview = this.selectedBookFile.name; // Afficher le nom du fichier
    } else {
      this.selectedBookFile = null;
      this.bookFilePreview = null;
    }
  }

  // Gérer la sélection de l'image de couverture
  onCoverImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedCoverImage = input.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        this.coverImagePreview = reader.result;
      };
      reader.readAsDataURL(this.selectedCoverImage);
    } else {
      this.selectedCoverImage = null;
      this.coverImagePreview = null;
    }
  }

  onSubmit(): void {
    if (this.bookForm.invalid) {
      this.bookForm.markAllAsTouched();
      this.snackBar.open('Veuillez corriger les erreurs du formulaire.', 'Fermer', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
      return;
    }

    this.loading = true; // Activer le chargement

    const rawData = this.bookForm.value;
    const formattedData: Partial<Book> = {
      title: rawData.title,
      author: rawData.author,
      synopsis: rawData.synopsis,
      price: rawData.price,
      publication_status: rawData.publication_status
    };

    if (this.isEditMode && this.bookId) {
      // --- LOGIQUE DE MISE À JOUR (REQUÊTES MULTIPLES) ---
      const requests: Observable<any>[] = [];

      // 1. Requête pour les données textuelles (PUT /books/:id en JSON)
      requests.push(this.booksService.updateBookData(this.bookId, formattedData));

      // 2. Si un nouveau fichier de livre est sélectionné, requête séparée pour l'upload (POST /books/upload)
      if (this.selectedBookFile) {
        requests.push(this.booksService.uploadBookFile(this.bookId, this.selectedBookFile, 'file_path'));
      }

      // 3. Si une nouvelle image de couverture est sélectionnée, requête séparée pour l'upload (POST /books/upload)
      if (this.selectedCoverImage) {
        requests.push(this.booksService.uploadBookFile(this.bookId, this.selectedCoverImage, 'cover_image_path'));
      }

      // Exécuter toutes les requêtes en parallèle et attendre leur achèvement
      forkJoin(requests).pipe(
        finalize(() => this.loading = false) // Désactiver le chargement à la fin de toutes les requêtes
      ).subscribe({
        next: (responses) => {
          // Vérifier le succès de toutes les réponses
          const allSuccess = responses.every(res => res.success);
          if (allSuccess) {
            this.snackBar.open('Livre mis à jour avec succès !', 'Fermer', {
              duration: 3000,
              panelClass: ['success-snackbar']
            });
            this.router.navigate(['/books']);
          } else {
            // Gérer les erreurs partielles si une requête échoue
            const errorMessages = responses.map(res => res.detail || res.message).filter(Boolean).join('; ');
            this.error = 'Échec de la mise à jour : ' + errorMessages;
            this.snackBar.open(this.error, 'Fermer', {
              duration: 7000, // Durée plus longue pour les erreurs complexes
              panelClass: ['error-snackbar']
            });
          }
        },
        error: (err) => {
          console.error('Échec de la mise à jour du livre :', err);
          this.error = err.message || 'Erreur lors de la mise à jour du livre.';
          this.snackBar.open(this.error ?? 'Erreur lors du chargement des détails du livre.', 'Fermer', {
            duration: 5000,
            panelClass: ['error-snackbar']
          });
        }
      });

    } else {
      // --- LOGIQUE DE CRÉATION (UNE SEULE REQUÊTE AVEC FormData) ---
      const formData = new FormData();
      for (const key in formattedData) {
        if (Object.prototype.hasOwnProperty.call(formattedData, key) && (formattedData as any)[key] !== null) {
          formData.append(key, (formattedData as any)[key]);
        }
      }

      // Ajouter les fichiers si sélectionnés
      if (this.selectedBookFile) {
        formData.append('file_path', this.selectedBookFile, this.selectedBookFile.name);
      }
      if (this.selectedCoverImage) {
        formData.append('cover_image_path', this.selectedCoverImage, this.selectedCoverImage.name);
      }

      this.booksService.createBook(formData).pipe(
        finalize(() => this.loading = false) // Désactiver le chargement à la fin
      ).subscribe({
        next: (response) => {
          if (response.success) {
            this.snackBar.open('Livre créé avec succès !', 'Fermer', {
              duration: 3000,
              panelClass: ['success-snackbar']
            });
            this.router.navigate(['/books']);
          } else {
            this.error = response.message || 'Échec de la création.';
            this.snackBar.open(this.error ?? 'Erreur lors du chargement des détails du livre.', 'Fermer', {
              duration: 5000,
              panelClass: ['error-snackbar']
            });
          }
        },
        error: (err) => {
          console.error('Échec de la création :', err);
          this.error = err.message || 'Erreur lors de la création.';
          this.snackBar.open(this.error ?? 'Erreur lors du chargement des détails du livre.', 'Fermer', {
            duration: 5000,
            panelClass: ['error-snackbar']
          });
        }
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/books']);
  }
}
