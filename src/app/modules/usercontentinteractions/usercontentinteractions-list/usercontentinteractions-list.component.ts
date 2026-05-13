import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { UsercontentinteractionsService, UserContentInteraction } from '../usercontentinteractions.service';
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

@Component({
  selector: 'app-usercontentinteractions-list',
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
    MatInputModule
  ],
  templateUrl: './usercontentinteractions-list.component.html',
  styleUrls: ['./usercontentinteractions-list.component.css']
})
export class UsercontentinteractionsListComponent implements OnInit, AfterViewInit {
  // Définition des colonnes à afficher dans le tableau, mises à jour selon la nouvelle entité
  displayedColumns: string[] = [
    'id',
    'content_type',
    'interaction_type',
    'interaction_date',
    'duration_seconds',
    'user',
    'content_item', // Colonne combinée pour Journal/Book/Article
    'actions'
  ];
  dataSource = new MatTableDataSource<UserContentInteraction>(); // Utilisation de MatTableDataSource

  loading = true;
  error: string | null = null;

  // Références aux composants MatPaginator et MatSort dans le template
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private userContentInteractionsService: UsercontentinteractionsService,
    private router: Router,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.loadUserContentInteractions();
  }

  ngAfterViewInit(): void {
    // Lie le paginator et le sort à la source de données après l'initialisation de la vue
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    // Configuration du tri pour les propriétés imbriquées
    this.dataSource.sortingDataAccessor = (item, property) => {
      switch (property) {
        case 'user': return item.user?.first_name;
        case 'content_item':
          if (item.content_type === 'Journal' && item.journal) return item.journal.title;
          if (item.content_type === 'Book' && item.book) return item.book.title;
          if (item.content_type === 'Article' && item.article) return item.article.title;
          return '';
        default: return (item as any)[property];
      }
    };
  }

  loadUserContentInteractions(): void {
    this.loading = true;
    this.userContentInteractionsService.getAllUserContentInteractions().subscribe({
      next: (response) => {
        this.dataSource.data = response.listEntity || []; // Assigne les données à la source de données
        this.loading = false;
        this.error = null;
      },
      error: (err) => {
        console.error('Échec du chargement des interactions de contenu utilisateur :', err);
        this.error = err.message || 'Erreur lors du chargement des interactions de contenu utilisateur.';
        this.loading = false;
        this.dataSource.data = []; // Assure que la source de données est vide en cas d'erreur
      }
    });
  }

  // Fonction de filtrage pour le champ de recherche
  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    // Personnalisation de la fonction de filtrage pour inclure les propriétés de l'objet
    this.dataSource.filterPredicate = (data: UserContentInteraction, filter: string) => {
      const dataStr = JSON.stringify(data).toLowerCase(); // Convertit l'objet entier en chaîne pour la recherche
      return dataStr.includes(filter);
    };

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage(); // Retourne à la première page après filtrage
    }
  }

  editUserContentInteraction(id: number | undefined): void {
    if (id) {
      this.router.navigate(['/usercontentinteractions', 'edit', id]);
    }
  }

  deleteUserContentInteraction(id: number | undefined): void {
    if (id) {
      const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
        width: '300px',
        data: { message: 'Êtes-vous sûr de vouloir supprimer cette interaction ?' }
      });

      dialogRef.afterClosed().subscribe(result => {
        if (result) { // Si l'utilisateur a confirmé
          this.userContentInteractionsService.deleteUserContentInteraction(id).subscribe({
            next: () => {
              this.snackBar.open('Interaction supprimée avec succès !', 'Fermer', {
                duration: 3000,
                panelClass: ['success-snackbar']
              });
              this.loadUserContentInteractions(); // Recharger les données après suppression
            },
            error: (err) => {
              console.error('Échec de la suppression de l\'interaction :', err);
              // L'erreur est déjà gérée par api.service.ts via MatSnackBar
            }
          });
        }
      });
    }
  }

  goToCreate(): void {
    this.router.navigate(['/usercontentinteractions', 'new']);
  }
}