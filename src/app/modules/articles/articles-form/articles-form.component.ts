import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ArticlesService, Article } from '../articles.service';
import { Router, ActivatedRoute } from '@angular/router';

// Importations Material pour les champs de formulaire et les boutons
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { finalize, forkJoin, Observable } from 'rxjs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-article-form',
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
    MatNativeDateModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './articles-form.component.html',
  styleUrls: ['./articles-form.component.css']
})
export class ArticleFormComponent implements OnInit {
  articleForm!: FormGroup;
  isEditMode = false;
  articleId: number | null = null;
  error: string | null = null;
  loading = false;

  selectedFile: File | null = null;
  imagePreview: string | ArrayBuffer | null = null;

  publicationStatuses = ['published', 'draft', 'archived'];

  constructor(
    private fb: FormBuilder,
    private articlesService: ArticlesService,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.articleForm = this.fb.group({
      title: ['', Validators.required],
      author: ['', Validators.required],
      content: ['', Validators.required],
      excerpt: [''],
      publication_date: ['', Validators.required],
      total_views: [0],
      publication_status: ['draft', Validators.required]
    });

    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.isEditMode = true;
        this.articleId = +id;
        this.loadArticle(this.articleId);
      } else {
        this.isEditMode = false;
        this.articleForm.patchValue({ publication_date: new Date() });
      }
    });
  }

  loadArticle(id: number): void {
    this.loading = true;
    this.articlesService.getArticleById(id).pipe(
      finalize(() => this.loading = false)
    ).subscribe({
      next: (response) => {
        if (response.success && response.article) {
          const article = response.article;
          this.articleForm.patchValue({
            title: article.title,
            author: article.author,
            content: article.content,
            excerpt: article.excerpt,
            publication_date: article.publication_date ? new Date(article.publication_date) : null,
            total_views: article.total_views,
            publication_status: article.publication_status
          });
          if (article.image_path) {
            this.imagePreview = article.image_path;
          }
        } else {
          this.error = response.detail || 'Article non trouvé.';
          this.snackBar.open(this.error, 'Fermer', {
            duration: 5000,
            panelClass: ['error-snackbar']
          });
          this.router.navigate(['/articles']);
        }
      },
      error: (err) => {
        console.error('Échec du chargement des détails de l\'article :', err);
        this.error = err.message || 'Erreur lors du chargement des détails de l\'article.';
        this.snackBar.open(this.error ?? 'Échec du chargement des détails.', 'Fermer', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
        this.router.navigate(['/articles']);
      }
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview = reader.result;
      };
      reader.readAsDataURL(this.selectedFile);
    } else {
      this.selectedFile = null;
      this.imagePreview = null;
    }
  }

  onSubmit(): void {
    if (this.articleForm.invalid) {
      this.articleForm.markAllAsTouched();
      this.snackBar.open('Veuillez corriger les erreurs du formulaire.', 'Fermer', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
      return;
    }

    this.loading = true;

    const rawData = this.articleForm.value;
    const formattedData: Article = {
      ...rawData,
      publication_date: rawData.publication_date ? rawData.publication_date.toISOString().split('T')[0] : null,
    };

    if (this.isEditMode && this.articleId) {
      // LOGIQUE DE MISE À JOUR (DEUX REQUÊTES SI NOUVEAU FICHIER)
      const requests: Observable<any>[] = [];

      // 1. Requête pour les données textuelles (PUT /articles/:id en JSON)
      requests.push(this.articlesService.updateArticleData(this.articleId, formattedData));

      // 2. Si un nouveau fichier est sélectionné, requête séparée pour l'upload (POST /articles/upload)
      if (this.selectedFile) {
        requests.push(this.articlesService.uploadArticleImage(this.articleId, this.selectedFile));
      }

      forkJoin(requests).pipe(
        finalize(() => this.loading = false)
      ).subscribe({
        next: (responses) => {
          const allSuccess = responses.every(res => res.success);
          if (allSuccess) {
            this.snackBar.open('Article mis à jour avec succès !', 'Fermer', {
              duration: 3000,
              panelClass: ['success-snackbar']
            });
            this.router.navigate(['/articles']);
          } else {
            const errorMessages = responses.map(res => res.detail || res.message).filter(Boolean).join('; ');
            this.error = 'Échec de la mise à jour : ' + errorMessages;
            this.snackBar.open(this.error, 'Fermer', {
              duration: 7000,
              panelClass: ['error-snackbar']
            });
          }
        },
        error: (err) => {
          console.error('Échec de la mise à jour de l\'article :', err);
          this.error = err.message || 'Erreur lors de la mise à jour de l\'article.';
          this.snackBar.open(this.error ?? 'Échec de la mise à jour.', 'Fermer', {
            duration: 5000,
            panelClass: ['error-snackbar']
          });
        }
      });

    } else {
      // LOGIQUE DE CRÉATION (UNE SEULE REQUÊTE AVEC FormData)
      const formData = new FormData();
      for (const key in formattedData) {
        if (Object.prototype.hasOwnProperty.call(formattedData, key) && (formattedData as any)[key] !== null) {
          formData.append(key, (formattedData as any)[key]);
        }
      }
      if (this.selectedFile) {
        formData.append('image_path', this.selectedFile, this.selectedFile.name);
      }

      this.articlesService.createArticle(formData).pipe(
        finalize(() => this.loading = false)
      ).subscribe({
        next: (response) => {
          if (response.success) {
            this.snackBar.open('Article créé avec succès !', 'Fermer', {
              duration: 3000,
              panelClass: ['success-snackbar']
            });
            this.router.navigate(['/articles']);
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
          this.error = err.message || 'Erreur lors de la création.';
          this.snackBar.open(this.error ?? 'Échec de la création.', 'Fermer', {
            duration: 5000,
            panelClass: ['error-snackbar']
          });
        }
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/articles']);
  }
}
