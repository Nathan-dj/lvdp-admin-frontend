import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/api.service'; // Assurez-vous que le chemin est correct

// Importez l'interface AdminUser si elle est définie dans un fichier séparé (recommandé)
import { AdminUser } from '../admin-users/admin-users.service'; // Exemple: si AdminUser est dans admin-users.service.ts
import { HttpParams } from '@angular/common/http';

// Interface NotificationModel avec les champs spécifiés
// Renommée pour éviter un conflit avec l'interface Notification native de JavaScript
export interface NotificationModel {
  id?: number; // L'ID est optionnel pour la création
  title: string;
  message: string;
  sent_at: string; // Date et heure d'envoi, format ISO string (ex: YYYY-MM-DDTHH:MM:SS)
  status: 'Draft' | 'Sent' | 'Scheduled' | 'Failed'; // Statut de la notification
  admin_users_id: number; // Clé étrangère vers l'AdminUser qui a créé la notification
  admin_user?: AdminUser; // Objet AdminUser complet si Devups le lazyloade
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private endpoint = '/notification'; // Endpoint de votre NotificationFrontController

  constructor(private apiService: ApiService) { }

  /**
   * Récupère toutes les notifications.
   * Attend une réponse Devups avec une propriété 'collection'.
   */
  getAllNotifications(): Observable<any> {
    return this.apiService.get<any>(this.endpoint);
  }

  /**
   * Récupère une notification par son ID.
   * Attend une réponse Devups avec une propriété 'notification'.
   */
  getNotificationById(id: number): Observable<{ success: boolean; notification: NotificationModel; detail: string }> {
    return this.apiService.get<{ success: boolean; notification: NotificationModel; detail: string }>(`${this.endpoint}/${id}`);
  }

  /**
   * Crée une nouvelle notification.
   * Utilise postFormData car les contrôleurs Devups attendent souvent des données de formulaire.
   */
  createNotification(notification: NotificationModel): Observable<any> {
    return this.apiService.postFormData<any>(this.endpoint, notification as any);
  }

  /**
   * Met à jour une notification existante.
   * Utilise putFormData pour l'update.
   */
  updateNotification(id: number, notification: Partial<NotificationModel>): Observable<any> {
    return this.apiService.putFormData<any>(`${this.endpoint}/${id}`, notification as any);
  }

  /**
   * Supprime une notification par son ID.
   */
  deleteNotification(id: number): Observable<any> {
    return this.apiService.delete<any>(`${this.endpoint}/${id}`);
  }

  // Méthodes spécifiques si votre NotificationFrontController en propose
  /**
   * Envoie une notification.
   */
  sendNotification(id: number): Observable<any> {
    const formData = new FormData();
    return this.apiService.putFormData<any>(`${this.endpoint}/${id}/send`, formData); // Corps vide si l'action est déclenchée par l'ID
  }

  /**
   * Planifie une notification pour un envoi ultérieur.
   */
  scheduleNotification(id: number, scheduledTime: string): Observable<any> {
    const formData = new FormData();
    formData.append('scheduledTime', scheduledTime);
    return this.apiService.putFormData<any>(`${this.endpoint}/${id}/schedule`, formData);
  }

  /**
   * Récupère les notifications par statut.
   */
  getNotificationsByStatus(status: 'Draft' | 'Sent' | 'Scheduled' | 'Failed'): Observable<any> {
    const params = new HttpParams().set('status', status);
    return this.apiService.get<any>(`${this.endpoint}/by-status`, params);
  }
}