import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { JournalsService, Journal } from '../journals.service';
import { Router } from '@angular/router';

// Importations Angular Material
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmationDialogComponent } from '../../../shared/components/confirmation-dialog/confirmation-dialog.component';

// Modules pour Mat-Table et ses fonctionnalités
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-journal-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule, // Ajouté
  ],
  templateUrl: './journals-list.component.html',
  styleUrls: ['./journals-list.component.css']
})
export class JournalsListComponent implements OnInit, AfterViewInit {
  // Définition des colonnes à afficher dans le tableau, incluant à nouveau 'actions'
  displayedColumns: string[] = ['id', 'title', 'summary', 'price', 'publication_date', 'publication_status', 'total_downloads', 'total_views', 'actions'];
  dataSource = new MatTableDataSource<Journal>();

  loading = true;
  error: string | null = null;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private journalsService: JournalsService,
    private router: Router,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.loadJournals();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    this.dataSource.sortingDataAccessor = (item, property) => {
      switch (property) {
        default: return (item as any)[property];
      }
    };
  }

  loadJournals(): void {
    this.loading = true;
    this.journalsService.getAllJournals().subscribe({
      next: (response) => {
        this.dataSource.data = response.listEntity || [];
        this.loading = false;
        this.error = null;
      },
      error: (err) => {
        console.error('Échec du chargement des journaux :', err);
        this.error = err.message || 'Erreur lors du chargement des journaux.';
        this.loading = false;
        this.dataSource.data = [];
        this.snackBar.open(this.error ?? 'Erreur lors du chargement des journaux.', 'Fermer', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    this.dataSource.filterPredicate = (data: Journal, filter: string) => {
      const dataStr = JSON.stringify(data).toLowerCase();
      return dataStr.includes(filter);
    };

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  // Les méthodes editJournal et deleteJournal sont conservées et utilisées
  editJournal(id: number | undefined): void {
    if (id) {
      this.router.navigate(['/journals', 'edit', id]);
    }
  }

  deleteJournal(id: number | undefined): void {
    if (id) {
      const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
        width: '300px',
        data: { message: 'Êtes-vous sûr de vouloir supprimer ce journal ?' }
      });

      dialogRef.afterClosed().subscribe(result => {
        if (result) {
          this.journalsService.deleteJournal(id).subscribe({
            next: () => {
              this.snackBar.open('Journal supprimé avec succès !', 'Fermer', {
                duration: 3000,
                panelClass: ['success-snackbar']
              });
              this.loadJournals();
            },
            error: (err) => {
              console.error('Échec de la suppression du journal :', err);
              this.snackBar.open(err.message || 'Erreur lors de la suppression du journal.', 'Fermer', {
                duration: 5000,
                panelClass: ['error-snackbar']
              });
            }
          });
        }
      });
    }
  }

  goToCreate(): void {
    this.router.navigate(['/journals', 'new']);
  }
}
