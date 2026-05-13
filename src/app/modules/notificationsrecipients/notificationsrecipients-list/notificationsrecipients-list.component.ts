import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NotificationsrecipientsService, NotificationRecipient } from '../notificationsrecipients.service'; // Ensure NotificationRecipient interface is up-to-date
import { Router } from '@angular/router';

// Angular Material Imports
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmationDialogComponent } from '../../../shared/components/confirmation-dialog/confirmation-dialog.component';

// Mat-Table and its features modules
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-notificationsrecipients-list',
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
  templateUrl: './notificationsrecipients-list.component.html',
  styleUrls: ['./notificationsrecipients-list.component.css']
})
export class NotificationsrecipientsListComponent implements OnInit, AfterViewInit {
  // Define columns to display in the table, updated according to the new NotificationRecipient entity
  displayedColumns: string[] = ['id', 'status', 'sent_at', 'notification', 'user', 'actions'];
  dataSource = new MatTableDataSource<NotificationRecipient>(); // Using MatTableDataSource

  loading = true;
  error: string | null = null;

  // References to MatPaginator and MatSort components in the template
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private notificationsRecipientsService: NotificationsrecipientsService,
    private router: Router,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.loadNotificationsRecipients();
  }

  ngAfterViewInit(): void {
    // Bind paginator and sort to the data source after view initialization
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    // Configure sorting for nested properties (notification.title, user.first_name)
    this.dataSource.sortingDataAccessor = (item, property) => {
      switch (property) {
        case 'notification': return item.notification?.title;
        case 'user': return item.user?.first_name;
        default: return (item as any)[property];
      }
    };
  }

  loadNotificationsRecipients(): void {
    this.loading = true;
    this.notificationsRecipientsService.getAllNotificationsRecipients().subscribe({
      next: (response) => {
        this.dataSource.data = response.listEntity || []; // Assign data to the data source
        this.loading = false;
        this.error = null;
      },
      error: (err) => {
        console.error('Failed to load notification recipients:', err);
        this.error = err.message || 'Error loading notification recipients.';
        this.loading = false;
        this.dataSource.data = []; // Ensure data source is empty on error
      }
    });
  }

  // Filter function for the search field
  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    // Customize the filter function to include object properties
    this.dataSource.filterPredicate = (data: NotificationRecipient, filter: string) => {
      const dataStr = JSON.stringify(data).toLowerCase(); // Convert the entire object to string for search
      return dataStr.includes(filter);
    };

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage(); // Return to the first page after filtering
    }
  }

  editNotificationRecipient(id: number | undefined): void {
    if (id) {
      this.router.navigate(['/notificationrecipients', 'edit', id]);
    }
  }

  deleteNotificationRecipient(id: number | undefined): void {
    if (id) {
      const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
        width: '300px',
        data: { message: 'Are you sure you want to delete this notification recipient?' }
      });

      dialogRef.afterClosed().subscribe(result => {
        if (result) { // If the user confirmed
          this.notificationsRecipientsService.deleteNotificationRecipient(id).subscribe({
            next: () => {
              this.snackBar.open('Notification recipient deleted successfully!', 'Close', {
                duration: 3000,
                panelClass: ['success-snackbar']
              });
              this.loadNotificationsRecipients(); // Reload data after deletion
            },
            error: (err) => {
              console.error('Failed to delete notification recipient:', err);
              // Error is already handled by api.service.ts via MatSnackBar
            }
          });
        }
      });
    }
  }

  goToCreate(): void {
    this.router.navigate(['/notificationsrecipients', 'new']);
  }
}