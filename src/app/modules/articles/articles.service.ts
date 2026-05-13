import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/api.service'; // Assurez-vous que le chemin est correct

// Interface Article avec les champs spécifiés
export interface Article {
  id?: number; // ID est optionnel pour la création
  title: string;
  author: string;
  content: string;
  excerpt?: string; // Résumé, peut être optionnel
  image_path?: string; // Chemin de l'image, peut être optionnel
  publication_date: string; // Format ISO string YYYY-MM-DD
  total_views?: number; // Nombre de vues, généralement géré par le backend
  publication_status: 'published' | 'draft' | 'archived'; // Statut de publication
}

@Injectable({
  providedIn: 'root'
})
export class ArticlesService {
  private endpoint = '/articles';

  constructor(private apiService: ApiService) { }

  getAllArticles(): Observable<any> {
    return this.apiService.get<any>(this.endpoint);
  }

  getArticleById(id: number): Observable<{ success: boolean; article: Article; detail: string }> {
    return this.apiService.get<{ success: boolean; article: Article; detail: string }>(`${this.endpoint}/${id}`);
  }

  /**
   * Crée un nouvel article avec les données du formulaire et le fichier.
   * Utilise FormData pour être compatible avec le backend `create()`.
   */
  createArticle(formData: FormData): Observable<any> {
    return this.apiService.postFormData<any>(this.endpoint, formData);
  }

  /**
   * Met à jour les données textuelles d'un article.
   * Envoie les données au format JSON, comme attendu par le backend `update()`.
   */
  updateArticleData(id: number, articleData: Partial<Article>): Observable<any> {
    return this.apiService.put<any>(`${this.endpoint}/${id}`, articleData);
  }

  /**
   * Télécharge l'image d'un article existant.
   * Utilise l'endpoint `/articles/upload` du backend.
   */
  uploadArticleImage(id: number, imageFile: File): Observable<any> {
    const formData = new FormData();
    formData.append('id', id.toString()); // L'ID de l'article est requis par votre endpoint /upload
    formData.append('image_path', imageFile, imageFile.name); // 'image_path' est le nom de champ attendu

    return this.apiService.postFormData<any>(`${this.endpoint}/upload`, formData);
  }

  deleteArticle(id: number): Observable<any> {
    return this.apiService.delete<any>(`${this.endpoint}/${id}`);
  }
}