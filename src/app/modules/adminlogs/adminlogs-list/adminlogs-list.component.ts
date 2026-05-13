import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AdminlogsService, AdminLog } from '../adminlogs.service'; // Assurez-vous que l'interface AdminLog est à jour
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
  selector: 'app-adminlogs-list',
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
  templateUrl: './adminlogs-list.component.html',
  styleUrls: ['./adminlogs-list.component.css']
})
export class AdminlogsListComponent implements OnInit, AfterViewInit {
  // Définition des colonnes à afficher dans le tableau, mises à jour selon la nouvelle entité AdminLog
  displayedColumns: string[] = ['id', 'action', 'entity_type', 'entity_id', 'admin_user', 'created_at', 'actions'];
  dataSource = new MatTableDataSource<AdminLog>(); // Utilisation de MatTableDataSource

  loading = true;
  error: string | null = null;

  // Références aux composants MatPaginator et MatSort dans le template
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private adminlogsService: AdminlogsService,
    private router: Router,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.loadAdminlogs();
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

  loadAdminlogs(): void {
    this.loading = true;
    this.adminlogsService.getAllAdminlogs().subscribe({
      next: (response) => {
        this.dataSource.data = response.listEntity || []; // Assigne les données à la source de données
        this.loading = false;
        this.error = null;
      },
      error: (err) => {
        console.error('Échec du chargement des journaux d\'administration :', err);
        this.error = err.message || 'Erreur lors du chargement des journaux d\'administration.';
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
    this.dataSource.filterPredicate = (data: AdminLog, filter: string) => {
      const dataStr = JSON.stringify(data).toLowerCase(); // Convertit l'objet entier en chaîne pour la recherche
      return dataStr.includes(filter);
    };

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage(); // Retourne à la première page après filtrage
    }
  }

  // Pour les logs, l'édition et la création ne sont généralement pas faites via le frontend
  // Nous allons donc rediriger vers une vue de détail pour 'edit'
  viewAdminlogDetail(id: number | undefined): void {
    if (id) {
      this.router.navigate(['/adminlogs', 'detail', id]); // Redirige vers une route de détail
    }
  }

  // La suppression des logs est rare via le frontend, mais si nécessaire, la logique serait ici.
  // Pour l'instant, nous allons la commenter ou la rendre non fonctionnelle si le service ne la supporte pas.
  deleteAdminlog(id: number | undefined): void {
    if (id) {
      const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
        width: '300px',
        data: { message: 'Êtes-vous sûr de vouloir supprimer ce journal d\'administration ? Cette action est irréversible.' }
      });

      dialogRef.afterClosed().subscribe(result => {
        if (result) { // Si l'utilisateur a confirmé
          // Vérifiez si le service supporte réellement la suppression avant d'appeler
          // if (this.adminlogsService.deleteAdminlog) {
          //   this.adminlogsService.deleteAdminlog(id).subscribe({
          //     next: () => {
          //       this.snackBar.open('Journal d\'administration supprimé avec succès !', 'Fermer', {
          //         duration: 3000,
          //         panelClass: ['success-snackbar']
          //       });
          //       this.loadAdminlogs(); // Recharger les données après suppression
          //     },
          //     error: (err) => {
          //       console.error('Échec de la suppression du journal d\'administration :', err);
          //       this.snackBar.open('Erreur lors de la suppression du journal d\'administration.', 'Fermer', {
          //         duration: 5000,
          //         panelClass: ['error-snackbar']
          //       });
          //     }
          //   });
          // } else {
            this.snackBar.open('La suppression des journaux d\'administration n\'est pas supportée via cette interface.', 'Fermer', {
              duration: 5000,
              panelClass: ['error-snackbar']
            });
          // }
        }
      });
    }
  }

  // Pas de création de log via le frontend, donc pas de goToCreate pour le moment.
  // goToCreate(): void {
  //   this.router.navigate(['/adminlogs', 'new']);
  // }
}
