import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/api.service'; // Assurez-vous que le chemin est correct

// Importez les interfaces des modules liés pour les relations (clés étrangères)
import { User } from '../users/users.service';
import { Journal } from '../journals/journals.service';
import { HttpParams } from '@angular/common/http';
// Si vous avez aussi des interactions avec Articles et Books, importez-les ici
import { Article } from '../articles/articles.service';
import { Book } from '../books/books.service';

// Interface UserContentInteraction avec les champs spécifiés
export interface UserContentInteraction {
  id?: number; // L'ID est optionnel pour la création
  content_type: 'Journal' | 'Book' | 'Article' | string; // Type de contenu interagi
  interaction_type: 'View' | 'Download' | 'Read' | 'Share' | 'Comment' | string; // Type d'interaction
  interaction_date: string; // Date et heure de l'interaction (format YYYY-MM-DD HH:MM:SS)
  duration_seconds?: number; // Durée de l'interaction en secondes, peut être optionnel

  // Clés étrangères pour l'envoi au backend
  users_id: number;
  journals_id?: number; // Clé étrangère vers Journal (nullable)
  books_id?: number;    // Clé étrangère vers Book (nullable)
  articles_id?: number; // Clé étrangère vers Article (nullable)

  // Objets complets pour l'affichage (si Devups les lazyloade)
  user?: User;
  journal?: Journal;
  book?: Book;
  article?: Article;
}

@Injectable({
  providedIn: 'root'
})
export class UsercontentinteractionsService {
  private endpoint = '/usercontentinteractions'; // Endpoint de votre UsercontentinteractionsFrontController

  constructor(private apiService: ApiService) { }

  /**
   * Récupère toutes les interactions de contenu utilisateur.
   * Attend une réponse Devups avec une propriété 'collection'.
   */
  getAllUserContentInteractions(): Observable<any> {
    return this.apiService.get<any>(this.endpoint);
  }

  /**
   * Récupère une interaction de contenu utilisateur par son ID.
   * Attend une réponse Devups avec une propriété 'usercontentinteraction'.
   */
  getUserContentInteractionById(id: number): Observable<{ success: boolean; usercontentinteraction: UserContentInteraction; detail: string }> {
    return this.apiService.get<{ success: boolean; usercontentinteraction: UserContentInteraction; detail: string }>(`${this.endpoint}/${id}`);
  }

  /**
   * Crée une nouvelle interaction de contenu utilisateur.
   * Utilise postFormData car les contrôleurs Devups attendent souvent des données de formulaire.
   */
  createUserContentInteraction(interaction: UserContentInteraction): Observable<any> {
    return this.apiService.postFormData<any>(this.endpoint, interaction as any);
  }

  /**
   * Met à jour une interaction de contenu utilisateur existante.
   * Utilise putFormData pour l'update.
   */
  updateUserContentInteraction(id: number, interaction: Partial<UserContentInteraction>): Observable<any> {
    return this.apiService.putFormData<any>(`${this.endpoint}/${id}`, interaction as any);
  }

  /**
   * Supprime une interaction de contenu utilisateur par son ID.
   */
  deleteUserContentInteraction(id: number): Observable<any> {
    return this.apiService.delete<any>(`${this.endpoint}/${id}`);
  }

  // Méthodes spécifiques si votre UsercontentinteractionsFrontController en propose
  /**
   * Récupère les interactions par utilisateur.
   */
  getInteractionsByUser(userId: number): Observable<any> {
    return this.apiService.get<any>(`${this.endpoint}/by-user/${userId}`);
  }

  /**
   * Récupère les interactions par type de contenu.
   */
  getInteractionsByContentType(contentType: string): Observable<any> {
    const params = new HttpParams().set('content_type', contentType);
    return this.apiService.get<any>(`${this.endpoint}/by-content-type`, params);
  }
}