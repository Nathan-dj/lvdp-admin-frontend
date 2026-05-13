import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/api.service'; 

export interface User {
  id?: number;
  first_name: string;
  last_name: string;
  email: string;
  phone_number?: string;
  registration_date?: string;
}

@Injectable({
  providedIn: 'root'
})
export class UsersService {
  private endpoint = '/users'; // Endpoint de votre UsersFrontController

  constructor(private apiService: ApiService) { }

  getAllUsers(): Observable<any> {
    return this.apiService.get<any>(this.endpoint);
  }

  getUserById(id: number): Observable<{ success: boolean; users: User; detail: string }> {
    return this.apiService.get<{ success: boolean; users: User; detail: string }>(`${this.endpoint}/${id}`);
  }

  createUser(users: User): Observable<any> {
    // Assurez-vous que tous les champs requis par votre backend sont inclus
    return this.apiService.postFormData<any>(this.endpoint, users as any);
  }

  updateUser(id: number, users: Partial<User>): Observable<any> {
    // N'envoyez que les champs que vous souhaitez mettre à jour
    return this.apiService.putFormData<any>(`${this.endpoint}/${id}`, users as any);
  }

  deleteUser(id: number): Observable<any> {
    return this.apiService.delete<any>(`${this.endpoint}/${id}`);
  }
}