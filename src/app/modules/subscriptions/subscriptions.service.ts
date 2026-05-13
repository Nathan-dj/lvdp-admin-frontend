import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/api.service'; // Assurez-vous que le chemin est correct

// Importez l'interface User si elle est définie dans un fichier séparé (recommandé)
import { User } from '../users/users.service'; // Exemple: si User est dans users.service.ts

// Interface Subscription avec les champs spécifiés
export interface Subscription {
  id?: number; // L'ID est optionnel pour la création
  type: string; // Type d'abonnement (ex: "Premium", "Standard")
  start_date: string; // Date de début de l'abonnement (format YYYY-MM-DD)
  end_date: string; // Date de fin de l'abonnement (format YYYY-MM-DD)
  status: 'active' | 'expired' | 'cancelled'; // Statut de l'abonnement
  users_id: number; // Clé étrangère vers l'utilisateur abonné
  users?: User; // Objet User complet si Devups le lazyloade
}

@Injectable({
  providedIn: 'root'
})
export class SubscriptionsService {
  private endpoint = '/subscriptions'; // Endpoint de votre SubscriptionsFrontController

  constructor(private apiService: ApiService) { }

  /**
   * Récupère tous les abonnements.
   * Attend une réponse Devups avec une propriété 'collection'.
   */
  getAllSubscriptions(): Observable<any> {
    return this.apiService.get<any>(this.endpoint);
  }

  /**
   * Récupère un abonnement par son ID.
   * Attend une réponse Devups avec une propriété 'subscription'.
   */
  getSubscriptionById(id: number): Observable<{ success: boolean; subscription: Subscription; detail: string }> {
    return this.apiService.get<{ success: boolean; subscription: Subscription; detail: string }>(`${this.endpoint}/${id}`);
  }

  /**
   * Crée un nouvel abonnement.
   * Utilise postFormData car les contrôleurs Devups attendent souvent des données de formulaire.
   */
  createSubscription(subscription: Subscription): Observable<any> {
    return this.apiService.postFormData<any>(this.endpoint, subscription as any);
  }

  /**
   * Met à jour un abonnement existant.
   * Utilise putFormData pour l'update.
   */
  updateSubscription(id: number, subscription: Partial<Subscription>): Observable<any> {
    return this.apiService.putFormData<any>(`${this.endpoint}/${id}`, subscription as any);
  }

  /**
   * Supprime un abonnement par son ID.
   */
  deleteSubscription(id: number): Observable<any> {
    return this.apiService.delete<any>(`${this.endpoint}/${id}`);
  }

  // Méthodes spécifiques si votre SubscriptionsFrontController en propose
  /**
   * Récupère les abonnements d'un utilisateur spécifique.
   */
  getUserSubscriptions(userId: number): Observable<any> {
    return this.apiService.get<any>(`${this.endpoint}/user/${userId}`);
  }

  /**
   * Change le statut d'un abonnement.
   */
  changeSubscriptionStatus(id: number, status: 'active' | 'expired' | 'cancelled'): Observable<any> {
    const formData = new FormData();
    formData.append('status', status);
    return this.apiService.putFormData<any>(`${this.endpoint}/${id}/status`, formData);
  }
}