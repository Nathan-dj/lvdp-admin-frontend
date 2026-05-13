import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/api.service'; // Assurez-vous que le chemin est correct

// Interface Journal avec les champs spécifiés
export interface Journal {
  id?: number;
  title: string;
  // 'author' a été retiré
  summary?: string; // Changé de 'description' à 'summary'
  price: number; // Ajouté
  publication_date: string; // Date de publication (YYYY-MM-DD)
  publication_status: 'published' | 'draft' | 'archived' | string;
  file_path?: string; // Chemin du fichier PDF/ePub du journal
  cover_image_path?: string; // Chemin de l'image de couverture
  total_downloads?: number; // Nombre total de téléchargements
  total_views?: number; // Nombre total de vues
}

@Injectable({
  providedIn: 'root'
})
export class JournalsService {
  private endpoint = '/journals'; // Endpoint de votre JournalsFrontController

  constructor(private apiService: ApiService) { }

  /**
   * Récupère tous les journaux.
   * Attend une réponse Devups avec une propriété 'listEntity'.
   */
  getAllJournals(): Observable<any> {
    return this.apiService.get<any>(this.endpoint);
  }

  /**
   * Récupère un journal par son ID.
   * Attend une réponse Devups avec une propriété 'journal'.
   */
  getJournalById(id: number): Observable<{ success: boolean; journal: Journal; detail: string }> {
    return this.apiService.get<{ success: boolean; journal: Journal; detail: string }>(`${this.endpoint}/${id}`);
  }

  /**
   * Crée un nouveau journal.
   * Utilise postFormData car le backend create() le gère avec $_POST et $_FILES.
   */
  createJournal(formData: FormData): Observable<any> {
    return this.apiService.postFormData<any>(this.endpoint, formData);
  }

  /**
   * Met à jour les données textuelles d'un journal (sans les fichiers).
   * Envoie les données au format JSON, comme attendu par le backend PUT.
   */
  updateJournalData(id: number, journalData: Partial<Journal>): Observable<any> {
    return this.apiService.put<any>(`${this.endpoint}/${id}`, journalData);
  }

  /**
   * Télécharge un fichier spécifique (journal ou image de couverture) pour un journal existant.
   * Utilise l'endpoint /journals/upload du backend.
   * @param id L'ID du journal.
   * @param file Le fichier à télécharger.
   * @param fieldName Le nom du champ attendu par le backend ('file_path' ou 'cover_image_path').
   */
  uploadJournalFile(id: number, file: File, fieldName: 'file_path' | 'cover_image_path'): Observable<any> {
    const formData = new FormData();
    formData.append('id', id.toString()); // L'ID du journal est requis par votre endpoint /upload
    formData.append(fieldName, file, file.name); // Le nom du champ et le fichier

    return this.apiService.postFormData<any>(`${this.endpoint}/upload`, formData);
  }

  /**
   * Supprime un journal par son ID.
   */
  deleteJournal(id: number): Observable<any> {
    return this.apiService.delete<any>(`${this.endpoint}/${id}`);
  }
}