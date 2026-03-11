import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface User {
  id: number;
  login: string;
  name: string;
  avatar_url: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = environment.apiUrl;
  private tokenKey = 'auth_token';
  private userKey = 'user_data';
  private userSubject = new BehaviorSubject<User | null>(this.getStoredUser());
  public user$ = this.userSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    // Check if we're returning from OAuth callback
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    
    if (code) {
      this.handleOAuthCallback(code);
    }
  }

  /**
   * Initiate GitHub OAuth login
   */
  login(): void {
    const clientId = environment.githubClientId;
    const redirectUri = encodeURIComponent(window.location.origin);
    const scope = 'repo';
    const state = this.generateState();
    
    sessionStorage.setItem('oauth_state', state);
    
    const githubAuthUrl = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&scope=${scope}&state=${state}`;
    
    window.location.href = githubAuthUrl;
  }

  /**
   * Handle OAuth callback
   */
  private handleOAuthCallback(code: string): void {
    const state = new URLSearchParams(window.location.search).get('state');
    const storedState = sessionStorage.getItem('oauth_state');
    
    if (state !== storedState) {
      console.error('Invalid OAuth state');
      this.router.navigate(['/']);
      return;
    }
    
    sessionStorage.removeItem('oauth_state');
    
    this.exchangeCodeForToken(code).subscribe({
      next: (response) => {
        if (response.success && response.token) {
          localStorage.setItem(this.tokenKey, response.token);
          if (response.user) {
            localStorage.setItem(this.userKey, JSON.stringify(response.user));
            this.userSubject.next(response.user);
          }
          // Clean URL
          window.history.replaceState({}, document.title, '/dashboard');
          this.router.navigate(['/dashboard']);
        }
      },
      error: (error) => {
        console.error('OAuth callback error:', error);
        this.router.navigate(['/']);
      }
    });
  }

  /**
   * Exchange OAuth code for access token
   */
  private exchangeCodeForToken(code: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/callback`, { code });
  }

  /**
   * Get current user
   */
  getCurrentUser(): Observable<any> {
    return this.http.get(`${this.apiUrl}/auth/me`, {
      headers: this.getAuthHeaders()
    }).pipe(
      tap((response: any) => {
        if (response.success && response.user) {
          localStorage.setItem(this.userKey, JSON.stringify(response.user));
          this.userSubject.next(response.user);
        }
      })
    );
  }

  /**
   * Logout
   */
  logout(): void {
    const token = this.getToken();
    if (token) {
      this.http.post(`${this.apiUrl}/auth/logout`, {}, {
        headers: this.getAuthHeaders()
      }).subscribe();
    }
    
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.userSubject.next(null);
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  /**
   * Get auth token
   */
  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  /**
   * Get auth headers
   */
  getAuthHeaders(): { [key: string]: string } {
    const token = this.getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  /**
   * Get stored user
   */
  private getStoredUser(): User | null {
    const userStr = localStorage.getItem(this.userKey);
    return userStr ? JSON.parse(userStr) : null;
  }

  /**
   * Generate random state for OAuth
   */
  private generateState(): string {
    return Math.random().toString(36).substring(2, 15) + 
           Math.random().toString(36).substring(2, 15);
  }
}
