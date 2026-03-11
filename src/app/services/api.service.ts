import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

export interface Repository {
  name: string;
  full_name: string;
}

export interface PullRequest {
  number: number;
  title: string;
  state: string;
  user: string;
  created_at: string;
}

export interface AnalysisResult {
  quality: string[];
  security: string[];
  performance: string[];
  riskScore: number;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = environment.apiUrl;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  /**
   * Get user repositories
   */
  getRepositories(): Observable<Repository[]> {
    return this.http.get<Repository[]>(`${this.apiUrl}/repos`, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * Get pull requests for a repository
   */
  getPullRequests(owner: string, repo: string): Observable<PullRequest[]> {
    return this.http.get<PullRequest[]>(
      `${this.apiUrl}/repos/${owner}/${repo}/pulls`,
      { headers: this.getAuthHeaders() }
    );
  }

  /**
   * Get PR diff
   */
  getPRDiff(owner: string, repo: string, prNumber: number): Observable<string> {
    return this.http.get(
      `${this.apiUrl}/repos/${owner}/${repo}/pulls/${prNumber}/diff`,
      {
        headers: this.getAuthHeaders(),
        responseType: 'text'
      }
    );
  }

  /**
   * Analyze PR diff
   */
  analyzePR(diff: string): Observable<AnalysisResult> {
    return this.http.post<AnalysisResult>(
      `${this.apiUrl}/analyze`,
      { diff },
      { headers: this.getAuthHeaders() }
    );
  }

  /**
   * Post comment to PR
   */
  postPRComment(owner: string, repo: string, prNumber: number, comment: string): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/repos/${owner}/${repo}/pulls/${prNumber}/comment`,
      { comment },
      { headers: this.getAuthHeaders() }
    );
  }

  /**
   * Get auth headers
   */
  private getAuthHeaders(): HttpHeaders {
    const headers = this.authService.getAuthHeaders();
    return new HttpHeaders(headers);
  }
}
