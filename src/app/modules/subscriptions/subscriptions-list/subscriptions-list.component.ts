import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SubscriptionsService, Subscription } from '../subscriptions.service';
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
  selector: 'app-subscription-list',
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
  templateUrl: './subscriptions-list.component.html',
  styleUrls: ['./subscriptions-list.component.css']
})
export class SubscriptionListComponent implements OnInit, AfterViewInit {
  // Définition des colonnes à afficher dans le tableau
  displayedColumns: string[] = ['id', 'type', 'start_date', 'end_date', 'status', 'user', 'actions'];
  dataSource = new MatTableDataSource<Subscription>(); // Utilisation de MatTableDataSource

  loading = true;
  error: string | null = null;

  // Références aux composants MatPaginator et MatSort dans le template
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private subscriptionsService: SubscriptionsService,
    private router: Router,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.loadSubscriptions();
  }

  ngAfterViewInit(): void {
    // Lie le paginator et le sort à la source de données après l'initialisation de la vue
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    // Configuration du tri pour les propriétés imbriquées (comme user.first_name)
    this.dataSource.sortingDataAccessor = (item, property) => {
      switch (property) {
        case 'user': return item.users?.first_name; // Tri par le prénom de l'utilisateur
        default: return (item as any)[property];
      }
    };
  }

  loadSubscriptions(): void {
    this.loading = true;
    this.subscriptionsService.getAllSubscriptions().subscribe({
      next: (response) => {
        // CORRECTION ICI : Utilisez response.subscriptions au lieu de response.listEntity
        this.dataSource.data = response.subscriptions || [];
        this.loading = false;
        this.error = null;
      },
      error: (err) => {
        console.error('Échec du chargement des abonnements :', err);
        this.error = err.message || 'Erreur lors du chargement des abonnements.';
        this.loading = false;
        this.dataSource.data = []; // Assure que la source de données est vide en cas d'erreur
        this.snackBar.open(this.error ?? 'Erreur lors du chargement des abonnements.', 'Fermer', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  // Fonction de filtrage pour le champ de recherche
  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    // Personnalisation de la fonction de filtrage pour inclure les propriétés imbriquées
    this.dataSource.filterPredicate = (data: Subscription, filter: string) => {
      const dataStr = JSON.stringify(data).toLowerCase(); // Convertit l'objet entier en chaîne pour la recherche
      return dataStr.includes(filter);
    };

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage(); // Retourne à la première page après filtrage
    }
  }

  editSubscription(id: number | undefined): void {
    if (id) {
      this.router.navigate(['/subscriptions', 'edit', id]);
    }
  }

  deleteSubscription(id: number | undefined): void {
    if (id) {
      const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
        width: '300px',
        data: { message: 'Êtes-vous sûr de vouloir supprimer cet abonnement ?' }
      });

      dialogRef.afterClosed().subscribe(result => {
        if (result) { // Si l'utilisateur a confirmé
          this.subscriptionsService.deleteSubscription(id).subscribe({
            next: () => {
              this.snackBar.open('Abonnement supprimé avec succès !', 'Fermer', {
                duration: 3000,
                panelClass: ['success-snackbar']
              });
              this.loadSubscriptions(); // Recharger les données après suppression
            },
            error: (err) => {
              console.error('Échec de la suppression de l\'abonnement :', err);
              this.snackBar.open(err.message || 'Erreur lors de la suppression de l\'abonnement.', 'Fermer', {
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
    this.router.navigate(['/subscriptions', 'new']);
  }
}