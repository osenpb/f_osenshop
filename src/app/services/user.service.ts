import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { UserResponse } from '../interfaces/auth/user-response.interface';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private readonly baseUrl = `${environment.apiUrl}/users`;
  private http = inject(HttpClient);

  getUsers() {
    return this.http.get<UserResponse[]>(this.baseUrl);
  }
}
