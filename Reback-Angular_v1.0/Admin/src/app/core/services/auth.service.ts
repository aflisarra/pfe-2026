import { HttpClient } from '@angular/common/http'
import { Injectable, inject } from '@angular/core'
import { map } from 'rxjs/operators'

import type { User } from '@/app/helpers/fake-backend'
import { CookieService } from 'ngx-cookie-service'

interface AuthResponse {
  message: string
  token: string
  user: {
    id: string
    username: string
    email: string
  }
}

@Injectable({ providedIn: 'root' })
export class AuthenticationService {
  user: User | null = null

  public readonly authSessionKey = '_REBACK_AUTH_SESSION_KEY_'
  private cookieService = inject(CookieService)
  private readonly API_URL = 'http://localhost:3000/api/auth'

  // eslint-disable-next-line @angular-eslint/prefer-inject
  constructor(private http: HttpClient) {}

  login(email: string, password: string) {
    console.log('📱 AuthService.login() - Appel API:', `${this.API_URL}/login`);
    return this.http.post<AuthResponse>(`${this.API_URL}/login`, { email, password }).pipe(
      map((response) => {
        console.log('✅ Réponse du backend reçue:', response);
        if (response && response.token) {
          this.user = {
            token: response.token,
            email: response.user.email,
            username: response.user.username,
            id: response.user.id,
          };
          console.log('💾 Token sauvegardé:', response.token);
          this.saveSession(response.token); // Stockage du token dans les cookies
        }
        return this.user;
      })
    );
  }

  register(username: string, email: string, password: string, confirmPassword: string) {
    return this.http.post<AuthResponse>(`${this.API_URL}/register`, { 
      username, 
      email, 
      password, 
      confirmPassword 
    }).pipe(
      map((response) => {
        if (response && response.token) {
          this.user = {
            token: response.token,
            email: response.user.email,
            username: response.user.username,
            id: response.user.id,
          };
          this.saveSession(response.token);
        }
        return this.user;
      })
    );
  }

  logout(): void {
    // remove user from cookie to log user out
    this.removeSession()
    this.user = null
  }

  get session(): string {
    return this.cookieService.get(this.authSessionKey)
  }

  saveSession(token: string): void {
    this.cookieService.set(this.authSessionKey, token)
  }

  removeSession(): void {
    this.cookieService.delete(this.authSessionKey)
  }
}
