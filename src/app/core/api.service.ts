import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseApiUrl = 'http://localhost:3100/api'; // Assurez-vous que cette URL est correcte

  constructor(
    private http: HttpClient,
    private snackBar: MatSnackBar
  ) { }

  private getHeaders(): HttpHeaders {
    // Ces headers sont typiquement pour les réponses JSON.
    // Pour FormData, HttpClient gère Content-Type automatiquement.
    return new HttpHeaders({
      'Accept': 'application/json',
    });
  }

  private formatError = (error: any): Observable<never> => {
    let errorMessage = 'Une erreur inconnue est survenue!';
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Erreur: ${error.error.message}`;
    } else {
      errorMessage = `Code d'erreur: ${error.status}\nMessage: ${error.message}`;
      if (error.error && error.error.detail) {
        errorMessage = `Erreur API: ${error.error.detail}`;
      } else if (error.error && error.error.message) {
        errorMessage = `Erreur API: ${error.error.message}`;
      }
    }
    console.error(errorMessage);
    this.snackBar.open(errorMessage, 'Fermer', {
      duration: 5000,
      panelClass: ['error-snackbar']
    });
    return throwError(() => new Error(errorMessage));
  }

  get<T>(path: string, params: HttpParams = new HttpParams()): Observable<T> {
    return this.http.get<T>(`${this.baseApiUrl}${path}`, { headers: this.getHeaders(), params })
      .pipe(catchError(this.formatError));
  }

  post<T>(path: string, body: Object = {}): Observable<T> {
    // Cette méthode est pour les corps de requête JSON, donc les headers sont appropriés.
    return this.http.post<T>(`${this.baseApiUrl}${path}`, body, { headers: this.getHeaders() })
      .pipe(catchError(this.formatError));
  }

  put<T>(path: string, body: Object = {}): Observable<T> {
    // Cette méthode est pour les corps de requête JSON, donc les headers sont appropriés.
    return this.http.put<T>(`${this.baseApiUrl}${path}`, body, { headers: this.getHeaders() })
      .pipe(catchError(this.formatError));
  }

  delete<T>(path: string): Observable<T> {
    return this.http.delete<T>(`${this.baseApiUrl}${path}`, { headers: this.getHeaders() })
      .pipe(catchError(this.formatError));
  }

  // Pour les requêtes avec FormData, ne pas spécifier Content-Type manuellement.
  // HttpClient le gère automatiquement.
  postFormData<T>(path: string, body: FormData): Observable<T> {
    return this.http.post<T>(`${this.baseApiUrl}${path}`, body)
      .pipe(catchError(this.formatError));
  }

  putFormData<T>(path: string, body: FormData): Observable<T> {
    return this.http.put<T>(`${this.baseApiUrl}${path}`, body)
      .pipe(catchError(this.formatError));
  }
}
