import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/api.service'; // Assurez-vous que le chemin est correct

// Interface Role avec les champs spécifiés
export interface Role {
  id?: number; // L'ID est optionnel pour la création
  name: string; // Correspond à 'Name'
  description?: string; // Correspond à 'Description', peut être optionnel
}

@Injectable({
  providedIn: 'root'
})
export class RolesService {
  private endpoint = '/roles'; // Endpoint de votre RolesFrontController

  constructor(private apiService: ApiService) { }

  /**
   * Récupère tous les rôles.
   * Attend une réponse Devups avec une propriété 'collection'.
   */
  getAllRoles(): Observable<any> {
    return this.apiService.get<any>(this.endpoint);
  }

  /**
   * Récupère un rôle par son ID.
   * Attend une réponse Devups avec une propriété 'role'.
   */
  getRoleById(id: number): Observable<{ success: boolean; role: Role; detail: string }> {
    return this.apiService.get<{ success: boolean; role: Role; detail: string }>(`${this.endpoint}/${id}`);
  }

  /**
   * Crée un nouveau rôle.
   * Utilise postFormData car les contrôleurs Devups attendent souvent des données de formulaire.
   */
  createRole(role: Role): Observable<any> {
    return this.apiService.postFormData<any>(this.endpoint, role as any);
  }

  /**
   * Met à jour un rôle existant.
   * Utilise putFormData pour l'update.
   */
  updateRole(id: number, role: Partial<Role>): Observable<any> {
    return this.apiService.putFormData<any>(`${this.endpoint}/${id}`, role as any);
  }

  /**
   * Supprime un rôle par son ID.
   */
  deleteRole(id: number): Observable<any> {
    return this.apiService.delete<any>(`${this.endpoint}/${id}`);
  }

  // Si votre RolesFrontController a des méthodes spécifiques, ajoutez-les ici.
  // Exemple:
  // getRoleByName(name: string): Observable<any> {
  //   const params = new HttpParams().set('name', name);
  //   return this.apiService.get<any>(`${this.endpoint}/by-name`, params);
  // }
}