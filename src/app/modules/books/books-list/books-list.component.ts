import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { BooksService, Book } from '../books.service';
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
  selector: 'app-book-list',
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
  templateUrl: './books-list.component.html',
  styleUrls: ['./books-list.component.css']
})
export class BookListComponent implements OnInit, AfterViewInit {
  // Define columns to display in the table
  displayedColumns: string[] = ['id', 'title', 'author', 'synopsis', 'price', 'publication_status', 'total_purchases', 'actions'];
  dataSource = new MatTableDataSource<Book>(); // Using MatTableDataSource

  loading = true;
  error: string | null = null;

  // References to MatPaginator and MatSort components in the template
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private booksService: BooksService,
    private router: Router,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.loadBooks();
  }

  ngAfterViewInit(): void {
    // Bind paginator and sort to the data source after view initialization
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  loadBooks(): void {
    this.loading = true;
    this.booksService.getAllBooks().subscribe({
      next: (response) => {
        this.dataSource.data = response.listEntity || []; // Assign data to the data source
        this.loading = false;
        this.error = null;
      },
      error: (err) => {
        console.error('Failed to load books:', err);
        this.error = err.message || 'Error loading books.';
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
    this.dataSource.filterPredicate = (data: Book, filter: string) => {
      const dataStr = JSON.stringify(data).toLowerCase(); // Convert the entire object to string for search
      return dataStr.includes(filter);
    };

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage(); // Return to the first page after filtering
    }
  }

  editBook(id: number | undefined): void {
    if (id) {
      this.router.navigate(['/books', 'edit', id]);
    }
  }

  deleteBook(id: number | undefined): void {
    if (id) {
      const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
        width: '300px',
        data: { message: 'Are you sure you want to delete this book?' }
      });

      dialogRef.afterClosed().subscribe(result => {
        if (result) { // If the user confirmed
          this.booksService.deleteBook(id).subscribe({
            next: () => {
              this.snackBar.open('Book deleted successfully!', 'Close', {
                duration: 3000,
                panelClass: ['success-snackbar']
              });
              this.loadBooks(); // Reload data after deletion
            },
            error: (err) => {
              console.error('Failed to delete book:', err);
              // Error is already handled by api.service.ts via MatSnackBar
            }
          });
        }
      });
    }
  }

  goToCreate(): void {
    this.router.navigate(['/books', 'new']);
  }
}
