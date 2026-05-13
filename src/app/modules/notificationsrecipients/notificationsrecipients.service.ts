import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/api.service'; // Assurez-vous que le chemin est correct

// Importez les interfaces des modules liés pour les relations
import { NotificationModel } from '../notifications/notifications.service'; // Si NotificationModel est dans notification.service.ts
import { User } from '../users/users.service'; // Si User est dans users.service.ts

// Interface NotificationRecipient avec les champs spécifiés
export interface NotificationRecipient {
  id?: number; // L'ID est optionnel pour la création
  status: 'Sent' | 'Delivered' | 'Read' | 'Failed'; // Statut de réception/lecture
  sent_at: string; // Date et heure d'envoi/réception, format ISO string (ex: YYYY-MM-DDTHH:MM:SS)
  notifications_id: number; // Clé étrangère vers la notification
  users_id: number; // Clé étrangère vers l'utilisateur destinataire
  notification?: NotificationModel; // Objet Notification complet si Devups le lazyloade
  user?: User; // Objet User complet si Devups le lazyloade
}

@Injectable({
  providedIn: 'root'
})
export class NotificationsrecipientsService {
  private endpoint = '/notificationrecipients'; // Endpoint de votre NotificationsrecipientsFrontController

  constructor(private apiService: ApiService) { }

  /**
   * Récupère tous les destinataires de notifications.
   * Attend une réponse Devups avec une propriété 'collection'.
   */
  getAllNotificationsRecipients(): Observable<any> {
    return this.apiService.get<any>(this.endpoint);
  }

  /**
   * Récupère un destinataire de notification par son ID.
   * Attend une réponse Devups avec une propriété 'notificationRecipient'.
   */
  getNotificationRecipientById(id: number): Observable<{ success: boolean; notificationRecipient: NotificationRecipient; detail: string }> {
    return this.apiService.get<{ success: boolean; notificationRecipient: NotificationRecipient; detail: string }>(`${this.endpoint}/${id}`);
  }

  /**
   * Crée un nouveau destinataire de notification.
   * Utilise postFormData car les contrôleurs Devups attendent souvent des données de formulaire.
   */
  createNotificationRecipient(recipient: NotificationRecipient): Observable<any> {
    return this.apiService.postFormData<any>(this.endpoint, recipient as any);
  }

  /**
   * Met à jour un destinataire de notification existant.
   * Utilise putFormData pour l'update.
   */
  updateNotificationRecipient(id: number, recipient: Partial<NotificationRecipient>): Observable<any> {
    return this.apiService.putFormData<any>(`${this.endpoint}/${id}`, recipient as any);
  }

  /**
   * Supprime un destinataire de notification par son ID.
   */
  deleteNotificationRecipient(id: number): Observable<any> {
    return this.apiService.delete<any>(`${this.endpoint}/${id}`);
  }

  // Méthodes spécifiques si votre NotificationsrecipientsFrontController en propose
  /**
   * Marque un destinataire de notification comme lu.
   */
  markAsRead(id: number): Observable<any> {
    return this.apiService.putFormData<any>(`${this.endpoint}/${id}/mark-read`, new FormData()); // Corps vide si l'action est déclenchée par l'ID
  }

  /**
   * Récupère les destinataires pour une notification spécifique.
   */
  getRecipientsByNotification(notificationId: number): Observable<any> {
    return this.apiService.get<any>(`${this.endpoint}/by-notification/${notificationId}`);
  }

  /**
   * Récupère les notifications reçues par un utilisateur spécifique.
   */
  getNotificationsForUser(userId: number): Observable<any> {
    return this.apiService.get<any>(`${this.endpoint}/by-user/${userId}`);
  }
}