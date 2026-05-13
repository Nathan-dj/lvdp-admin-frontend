import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { RolesService, Role } from '../roles.service';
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
  selector: 'app-role-list',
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
  templateUrl: './roles-list.component.html',
  styleUrls: ['./roles-list.component.css']
})
export class RoleListComponent implements OnInit, AfterViewInit {
  // Définition des colonnes à afficher dans le tableau
  displayedColumns: string[] = ['id', 'name', 'description', 'actions'];
  dataSource = new MatTableDataSource<Role>(); // Utilisation de MatTableDataSource

  loading = true;
  error: string | null = null;

  // Références aux composants MatPaginator et MatSort dans le template
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private rolesService: RolesService,
    private router: Router,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.loadRoles();
  }

  ngAfterViewInit(): void {
    // Lie le paginator et le sort à la source de données après l'initialisation de la vue
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  loadRoles(): void {
    this.loading = true;
    this.rolesService.getAllRoles().subscribe({
      next: (response) => {
        this.dataSource.data = response.listEntity || []; // Assigne les données à la source de données
        this.loading = false;
        this.error = null;
      },
      error: (err) => {
        console.error('Échec du chargement des rôles :', err);
        this.error = err.message || 'Erreur lors du chargement des rôles.';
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
    this.dataSource.filterPredicate = (data: Role, filter: string) => {
      const dataStr = JSON.stringify(data).toLowerCase(); // Convertit l'objet entier en chaîne pour la recherche
      return dataStr.includes(filter);
    };

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage(); // Retourne à la première page après filtrage
    }
  }

  editRole(id: number | undefined): void {
    if (id) {
      this.router.navigate(['/roles', 'edit', id]);
    }
  }

  deleteRole(id: number | undefined): void {
    if (id) {
      const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
        width: '300px',
        data: { message: 'Êtes-vous sûr de vouloir supprimer ce rôle ?' }
      });

      dialogRef.afterClosed().subscribe(result => {
        if (result) { // Si l'utilisateur a confirmé
          this.rolesService.deleteRole(id).subscribe({
            next: () => {
              this.snackBar.open('Rôle supprimé avec succès !', 'Fermer', {
                duration: 3000,
                panelClass: ['success-snackbar']
              });
              this.loadRoles(); // Recharger les données après suppression
            },
            error: (err) => {
              console.error('Échec de la suppression du rôle :', err);
              // L'erreur est déjà gérée par api.service.ts via MatSnackBar
            }
          });
        }
      });
    }
  }

  goToCreate(): void {
    this.router.navigate(['/roles', 'new']);
  }
}
