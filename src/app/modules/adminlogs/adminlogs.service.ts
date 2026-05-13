import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/api.service'; // Assurez-vous que le chemin est correct

// Importez l'interface AdminUser si elle est définie dans un fichier séparé (recommandé)
import { AdminUser } from '../admin-users/admin-users.service'; // Exemple: si AdminUser est dans admin-users.service.ts
import { HttpParams } from '@angular/common/http';

// Interface AdminLog avec les champs spécifiés
export interface AdminLog {
  id?: number;
  action: string;
  entity_type?: string; // Type de l'entité affectée (ex: 'User', 'Article')
  entity_id?: number;   // ID de l'entité affectée
  admin_users_id: number; // Clé étrangère vers l'AdminUser qui a effectué l'action
  created_at?: string;  // Date et heure de l'action (généralement générée par le backend)
  admin_user?: AdminUser; // Objet AdminUser complet si Devups le lazyloade
}

@Injectable({
  providedIn: 'root'
})
export class AdminlogsService {
  private endpoint = '/adminlogs'; // Endpoint de votre AdminlogsFrontController

  constructor(private apiService: ApiService) { }

  /**
   * Récupère tous les journaux d'activités des administrateurs.
   * Attend une réponse Devups avec une propriété 'collection'.
   */
  getAllAdminlogs(): Observable<any> {
    return this.apiService.get<any>(this.endpoint);
  }

  /**
   * Récupère un journal d'activité par son ID.
   * Attend une réponse Devups avec une propriété 'adminlog'.
   */
  getAdminlogById(id: number): Observable<{ success: boolean; adminlog: AdminLog; detail: string }> {
    return this.apiService.get<{ success: boolean; adminlog: AdminLog; detail: string }>(`${this.endpoint}/${id}`);
  }

  // Les méthodes create, update, delete ne sont généralement PAS implémentées pour les logs via le frontend.
  // Si votre FrontController les expose et que vous devez les utiliser pour des tests ou cas spécifiques,
  // voici comment elles seraient structurées (mais ce n'est pas la pratique courante pour les logs) :
  /*
  createAdminlog(log: AdminLog): Observable<any> {
    return this.apiService.postFormData<any>(this.endpoint, log as any);
  }
  updateAdminlog(id: number, log: Partial<AdminLog>): Observable<any> {
    return this.apiService.putFormData<any>(`${this.endpoint}/${id}`, log as any);
  }
  deleteAdminlog(id: number): Observable<any> {
    return this.apiService.delete<any>(`${this.endpoint}/${id}`);
  }
  */

  // Méthodes spécifiques si votre AdminlogsFrontController en propose
  /**
   * Récupère les logs pour un administrateur spécifique.
   */
  getLogsByAdminUser(adminUserId: number): Observable<any> {
    return this.apiService.get<any>(`${this.endpoint}/by-admin-user/${adminUserId}`);
  }

  /**
   * Récupère les logs par type d'entité.
   */
  getLogsByEntityType(entityType: string): Observable<any> {
    const params = new HttpParams().set('entityType', entityType);
    return this.apiService.get<any>(`${this.endpoint}/by-entity-type`, params);
  }
}