import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/api.service'; // Assurez-vous que le chemin est correct

// Interface Book avec les champs spécifiés
export interface Book {
  id?: number;
  title: string;
  author: string;
  synopsis?: string; // Résumé du livre
  price: number;
  publication_status: 'published' | 'draft' | 'archived' | string; // Statut de publication
  file_path?: string; // Chemin du fichier PDF/ePub du livre
  cover_image_path?: string; // Chemin de l'image de couverture
  total_purchases?: number; // Nombre total d'achats, géré par le backend
  // Ajoutez d'autres champs si votre entité Books en a
}

@Injectable({
  providedIn: 'root'
})
export class BooksService {
  private endpoint = '/books'; // Endpoint de votre BooksFrontController

  constructor(private apiService: ApiService) { }

  /**
   * Récupère tous les livres.
   * Attend une réponse Devups avec une propriété 'listEntity'.
   */
  getAllBooks(): Observable<any> {
    return this.apiService.get<any>(this.endpoint);
  }

  /**
   * Récupère un livre par son ID.
   * Attend une réponse Devups avec une propriété 'book'.
   */
  getBookById(id: number): Observable<{ success: boolean; book: Book; detail: string }> {
    return this.apiService.get<{ success: boolean; book: Book; detail: string }>(`${this.endpoint}/${id}`);
  }

  /**
   * Crée un nouveau livre.
   * Utilise postFormData car le backend create() le gère.
   */
  createBook(formData: FormData): Observable<any> {
    return this.apiService.postFormData<any>(this.endpoint, formData);
  }

  /**
   * Met à jour les données textuelles d'un livre (sans les fichiers).
   * Envoie les données au format JSON, comme attendu par le backend PUT.
   */
  updateBookData(id: number, bookData: Partial<Book>): Observable<any> {
    return this.apiService.put<any>(`${this.endpoint}/${id}`, bookData);
  }

  /**
   * Télécharge un fichier spécifique (livre ou image de couverture) pour un livre existant.
   * Utilise l'endpoint /books/upload du backend.
   * @param id L'ID du livre.
   * @param file Le fichier à télécharger.
   * @param fieldName Le nom du champ attendu par le backend ('file_path' ou 'cover_image_path').
   */
  uploadBookFile(id: number, file: File, fieldName: 'file_path' | 'cover_image_path'): Observable<any> {
    const formData = new FormData();
    formData.append('id', id.toString()); // L'ID du livre est requis par votre endpoint /upload
    formData.append(fieldName, file, file.name); // Le nom du champ ('file_path' ou 'cover_image_path') et le fichier

    return this.apiService.postFormData<any>(`${this.endpoint}/upload`, formData);
  }

  /**
   * Supprime un livre par son ID.
   */
  deleteBook(id: number): Observable<any> {
    return this.apiService.delete<any>(`${this.endpoint}/${id}`);
  }

  // Méthode pour incrémenter les achats (si nécessaire, sinon elle est déjà dans le contrôleur)
  // incrementPurchases(id: number): Observable<any> {
  //   const formData = new FormData();
  //   formData.append('id', id.toString());
  //   return this.apiService.postFormData<any>(`${this.endpoint}/increment-purchases`, formData);
  // }
}