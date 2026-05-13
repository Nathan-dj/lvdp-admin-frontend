import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/api.service'; // Assurez-vous que le chemin est correct

import { User } from '../users/users.service';
import { Subscription } from '../subscriptions/subscriptions.service';
import { Journal } from '../journals/journals.service';
import { Book } from '../books/books.service';
import { Article } from '../articles/articles.service';
import { HttpParams } from '@angular/common/http';

export interface Payment {
  id?: number; 
  amount: number;
  currency: string;
  method: 'MobileMoney' | 'OrangeMoney'; 
  transaction_id: string;
  status: 'Pending' | 'Completed' | 'Failed'; 
  payment_date: string; 
  reference_code?: string; 

  // Clés étrangères pour l'envoi au backend
  users_id: number;
  subscriptions_id?: number;
  journals_id?: number;
  books_id?: number;
  articles_id?: number;

  // Objets complets pour l'affichage (si Devups les lazyloade)
  user?: User;
  subscription?: Subscription;
  journal?: Journal;
  book?: Book;
  article?: Article;
}

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private endpoint = '/payments'; // Endpoint de votre PaymentFrontController

  constructor(private apiService: ApiService) { }

  /**
   * Récupère tous les paiements.
   * Attend une réponse Devups avec une propriété 'collection'.
   */
  getAllPayments(): Observable<any> {
    return this.apiService.get<any>(this.endpoint);
  }

  /**
   * Récupère un paiement par son ID.
   * Attend une réponse Devups avec une propriété 'payment'.
   */
  getPaymentById(id: number): Observable<{ success: boolean; payment: Payment; detail: string }> {
    return this.apiService.get<{ success: boolean; payment: Payment; detail: string }>(`${this.endpoint}/${id}`);
  }

  /**
   * Crée un nouveau paiement.
   * Utilise postFormData car les contrôleurs Devups attendent souvent des données de formulaire.
   */
  createPayment(payment: Payment): Observable<any> {
    return this.apiService.postFormData<any>(this.endpoint, payment as any);
  }

  /**
   * Met à jour un paiement existant.
   * Utilise putFormData pour l'update.
   */
  updatePayment(id: number, payment: Partial<Payment>): Observable<any> {
    return this.apiService.putFormData<any>(`${this.endpoint}/${id}`, payment as any);
  }

  /**
   * Supprime un paiement par son ID.
   */
  deletePayment(id: number): Observable<any> {
    return this.apiService.delete<any>(`${this.endpoint}/${id}`);
  }

  // Méthodes spécifiques si votre PaymentFrontController en propose
  /**
   * Confirme un paiement (change son statut à 'Completed').
   */
  confirmPayment(id: number): Observable<any> {
    return this.apiService.putFormData<any>(`${this.endpoint}/${id}/confirm`, new FormData()); // Corps vide ou un objet de statut
  }

  /**
   * Récupère les paiements d'un utilisateur spécifique.
   */
  getUserPayments(userId: number): Observable<any> {
    return this.apiService.get<any>(`${this.endpoint}/by-user/${userId}`);
  }

  /**
   * Récupère les paiements par statut.
   */
  getPaymentsByStatus(status: 'Pending' | 'Completed' | 'Failed' | 'Refunded'): Observable<any> {
    const params = new HttpParams().set('status', status);
    return this.apiService.get<any>(`${this.endpoint}/by-status`, params);
  }
}