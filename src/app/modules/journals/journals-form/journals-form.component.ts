import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { JournalsService, Journal } from '../journals.service';
import { Router, ActivatedRoute } from '@angular/router';

// Importations Material pour les champs de formulaire et les boutons
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { finalize, forkJoin, Observable } from 'rxjs';
import { MatSelectModule } from '@angular/material/select';

@Component({
  selector: 'app-journal-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressSpinnerModule,
    MatSelectModule
],
  templateUrl: './journals-form.component.html',
  styleUrls: ['./journals-form.component.css']
})
export class JournalsFormComponent implements OnInit {
  journalForm!: FormGroup;
  isEditMode = false;
  journalId: number | null = null;
  error: string | null = null;
  loading = false;

  selectedJournalFile: File | null = null;
  journalFilePreview: string | ArrayBuffer | null = null;

  selectedCoverImage: File | null = null;
  coverImagePreview: string | ArrayBuffer | null = null;

  publicationStatuses = ['published', 'draft', 'archived'];

  constructor(
    private fb: FormBuilder,
    private journalsService: JournalsService,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.journalForm = this.fb.group({
      title: ['', Validators.required],
      // 'author' a été retiré
      summary: [''], // Changé de 'description' à 'summary'
      price: [0, [Validators.required, Validators.min(0)]], // Ajouté 'price'
      publication_date: ['', Validators.required],
      publication_status: ['draft', Validators.required]
    });

    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.isEditMode = true;
        this.journalId = +id;
        this.loadJournal(this.journalId);
      } else {
        this.isEditMode = false;
        this.journalForm.patchValue({ publication_date: new Date() });
      }
    });
  }

  loadJournal(id: number): void {
    this.loading = true;
    this.journalsService.getJournalById(id).pipe(
      finalize(() => this.loading = false)
    ).subscribe({
      next: (response) => {
        if (response.success && response.journal) {
          const journal = response.journal;
          this.journalForm.patchValue({
            title: journal.title,
            // 'author' a été retiré
            summary: journal.summary, // Changé de 'description' à 'summary'
            price: journal.price, // Ajouté 'price'
            publication_date: journal.publication_date ? new Date(journal.publication_date) : null,
            publication_status: journal.publication_status
          });
          if (journal.file_path) {
            this.journalFilePreview = journal.file_path.split('/').pop() || journal.file_path;
          }
          if (journal.cover_image_path) {
            this.coverImagePreview = journal.cover_image_path;
          }
        } else {
          this.error = response.detail || 'Journal non trouvé.';
          this.snackBar.open(this.error, 'Fermer', {
            duration: 5000,
            panelClass: ['error-snackbar']
          });
          this.router.navigate(['/journals']);
        }
      },
      error: (err) => {
        console.error('Échec du chargement des détails du journal :', err);
        this.error = err.message || 'Erreur lors du chargement des détails du journal.';
        this.snackBar.open(this.error ?? 'Erreur lors du chargement des détails du journal.', 'Fermer', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
        this.router.navigate(['/journals']);
      }
    });
  }

  onJournalFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedJournalFile = input.files[0];
      this.journalFilePreview = this.selectedJournalFile.name;
    } else {
      this.selectedJournalFile = null;
      this.journalFilePreview = null;
    }
  }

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
    if (this.journalForm.invalid) {
      this.journalForm.markAllAsTouched();
      this.snackBar.open('Veuillez corriger les erreurs du formulaire.', 'Fermer', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
      return;
    }

    this.loading = true;

    const rawData = this.journalForm.value;
    const formattedData: Partial<Journal> = {
      title: rawData.title,
      // 'author' a été retiré
      summary: rawData.summary, // Changé de 'description' à 'summary'
      price: rawData.price, // Ajouté 'price'
      publication_date: rawData.publication_date ? rawData.publication_date.toISOString().split('T')[0] : null,
      publication_status: rawData.publication_status
    };

    if (this.isEditMode && this.journalId) {
      const requests: Observable<any>[] = [];

      requests.push(this.journalsService.updateJournalData(this.journalId, formattedData));

      if (this.selectedJournalFile) {
        requests.push(this.journalsService.uploadJournalFile(this.journalId, this.selectedJournalFile, 'file_path'));
      }
      if (this.selectedCoverImage) {
        requests.push(this.journalsService.uploadJournalFile(this.journalId, this.selectedCoverImage, 'cover_image_path'));
      }

      forkJoin(requests).pipe(
        finalize(() => this.loading = false)
      ).subscribe({
        next: (responses) => {
          const allSuccess = responses.every(res => res.success);
          if (allSuccess) {
            this.snackBar.open('Journal mis à jour avec succès !', 'Fermer', {
              duration: 3000,
              panelClass: ['success-snackbar']
            });
            this.router.navigate(['/journals']);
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
          console.error('Échec de la mise à jour du journal :', err);
          this.error = err.message || 'Erreur lors de la mise à jour du journal.';
          this.snackBar.open(this.error ?? 'Erreur lors de la mise à jour du journal.', 'Fermer', {
            duration: 5000,
            panelClass: ['error-snackbar']
          });
        }
      });

    } else {
      const formData = new FormData();
      for (const key in formattedData) {
        if (Object.prototype.hasOwnProperty.call(formattedData, key) && (formattedData as any)[key] !== null) {
          // Convertir la date en string si nécessaire, les autres sont déjà string/number
          const valueToAppend = (key === 'publication_date' && formattedData[key])
                                ? (formattedData[key] as string)
                                : (formattedData as any)[key];
          formData.append(key, valueToAppend);
        }
      }

      if (this.selectedJournalFile) {
        formData.append('file_path', this.selectedJournalFile, this.selectedJournalFile.name);
      }
      if (this.selectedCoverImage) {
        formData.append('cover_image_path', this.selectedCoverImage, this.selectedCoverImage.name);
      }

      this.journalsService.createJournal(formData).pipe(
        finalize(() => this.loading = false)
      ).subscribe({
        next: (response) => {
          if (response.success) {
            this.snackBar.open('Journal créé avec succès !', 'Fermer', {
              duration: 3000,
              panelClass: ['success-snackbar']
            });
            this.router.navigate(['/journals']);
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
          this.snackBar.open(this.error ?? 'Erreur lors de la création.', 'Fermer', {
            duration: 5000,
            panelClass: ['error-snackbar']
          });
        }
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/journals']);
  }
}
