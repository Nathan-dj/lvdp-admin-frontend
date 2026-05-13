import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NotificationService, NotificationModel } from '../notifications.service'; // Assurez-vous que l'interface NotificationModel est à jour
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
  selector: 'app-notification-list',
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
  templateUrl: './notifications-list.component.html',
  styleUrls: ['./notifications-list.component.css']
})
export class NotificationListComponent implements OnInit, AfterViewInit {
  // Définition des colonnes à afficher dans le tableau, mises à jour selon la nouvelle entité NotificationModel
  displayedColumns: string[] = ['id', 'title', 'message', 'sent_at', 'status', 'admin_user', 'actions'];
  dataSource = new MatTableDataSource<NotificationModel>(); // Utilisation de MatTableDataSource

  loading = true;
  error: string | null = null;

  // Références aux composants MatPaginator et MatSort dans le template
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private notificationService: NotificationService,
    private router: Router,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.loadNotifications();
  }

  ngAfterViewInit(): void {
    // Lie le paginator et le sort à la source de données après l'initialisation de la vue
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    // Configuration du tri pour les propriétés imbriquées (admin_user.username)
    this.dataSource.sortingDataAccessor = (item, property) => {
      switch (property) {
        case 'admin_user': return item.admin_user?.username;
        default: return (item as any)[property];
      }
    };
  }

  loadNotifications(): void {
    this.loading = true;
    this.notificationService.getAllNotifications().subscribe({
      next: (response) => {
        this.dataSource.data = response.listEntity || []; // Assigne les données à la source de données
        this.loading = false;
        this.error = null;
      },
      error: (err) => {
        console.error('Échec du chargement des notifications :', err);
        this.error = err.message || 'Erreur lors du chargement des notifications.';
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
    this.dataSource.filterPredicate = (data: NotificationModel, filter: string) => {
      const dataStr = JSON.stringify(data).toLowerCase(); // Convertit l'objet entier en chaîne pour la recherche
      return dataStr.includes(filter);
    };

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage(); // Retourne à la première page après filtrage
    }
  }

  editNotification(id: number | undefined): void {
    if (id) {
      this.router.navigate(['/notifications', 'edit', id]);
    }
  }

  deleteNotification(id: number | undefined): void {
    if (id) {
      const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
        width: '300px',
        data: { message: 'Êtes-vous sûr de vouloir supprimer cette notification ?' }
      });

      dialogRef.afterClosed().subscribe(result => {
        if (result) { // Si l'utilisateur a confirmé
          this.notificationService.deleteNotification(id).subscribe({
            next: () => {
              this.snackBar.open('Notification supprimée avec succès !', 'Fermer', {
                duration: 3000,
                panelClass: ['success-snackbar']
              });
              this.loadNotifications(); // Recharger les données après suppression
            },
            error: (err) => {
              console.error('Échec de la suppression de la notification :', err);
              // L'erreur est déjà gérée par api.service.ts via MatSnackBar
            }
          });
        }
      });
    }
  }

  goToCreate(): void {
    this.router.navigate(['/notifications', 'new']);
  }
}