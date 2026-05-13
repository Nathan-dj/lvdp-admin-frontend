import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AdminUsersService, AdminUser } from '../admin-users.service';
import { Router } from '@angular/router';

import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmationDialogComponent } from '../../../shared/components/confirmation-dialog/confirmation-dialog.component';

import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
// MatProgressSpinnerModule n'est pas nécessaire car localStorage est instantané
// import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-admin-user-list',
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
    // MatProgressSpinnerModule, // Commenté
  ],
  templateUrl: './admin-users-list.component.html',
  styleUrls: ['./admin-users-list.component.css']
})
export class AdminUserListComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = ['id', 'username', 'email', 'roles', 'actions'];
  dataSource = new MatTableDataSource<AdminUser>();

  loading = false; // Les opérations localStorage sont instantanées
  error: string | null = null;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private adminUsersService: AdminUsersService,
    private router: Router,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.loadAdminUsers();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    this.dataSource.sortingDataAccessor = (item, property) => {
      switch (property) {
        case 'roles': return item.roles?.name || '';
        default: return (item as any)[property];
      }
    };
  }

  loadAdminUsers(): void {
    // Pas de `this.loading = true;` car localStorage est synchrone et rapide
    this.adminUsersService.getAllAdminUsers().subscribe({
      next: (response) => {
        this.dataSource.data = response.listEntity || [];
        this.error = null;
      },
      error: (err) => {
        console.error('Échec du chargement des utilisateurs administrateurs :', err);
        this.error = err.message || 'Erreur lors du chargement des utilisateurs administrateurs.';
        this.dataSource.data = [];
        this.snackBar.open(this.error ?? 'Erreur lors du chargement des utilisateurs administrateurs.', 'Fermer', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    this.dataSource.filterPredicate = (data: AdminUser, filter: string) => {
      const dataStr = (data.username + data.email + (data.roles?.name || '')).toLowerCase();
      return dataStr.includes(filter);
    };

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  editAdminUser(id: number | undefined): void {
    if (id) {
      this.router.navigate(['/admin_users', 'edit', id]);
    }
  }

  deleteAdminUser(id: number | undefined): void {
    if (id) {
      const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
        width: '300px',
        data: { message: 'Êtes-vous sûr de vouloir supprimer cet utilisateur administrateur ?' }
      });

      dialogRef.afterClosed().subscribe(result => {
        if (result) {
          this.adminUsersService.deleteAdminUser(id).subscribe({
            next: () => {
              this.snackBar.open('Utilisateur administrateur supprimé avec succès !', 'Fermer', {
                duration: 3000,
                panelClass: ['success-snackbar']
              });
              this.loadAdminUsers();
            },
            error: (err) => {
              console.error('Échec de la suppression de l\'utilisateur administrateur :', err);
              this.snackBar.open(err.message || 'Erreur lors de la suppression de l\'utilisateur administrateur.', 'Fermer', {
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
    this.router.navigate(['/admin_users', 'new']);
  }
}
