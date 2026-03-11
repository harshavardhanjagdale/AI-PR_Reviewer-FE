import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService, User } from '../../services/auth.service';
import { ApiService, Repository } from '../../services/api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  user: User | null = null;
  repositories: Repository[] = [];
  loading = true;
  error: string | null = null;

  constructor(
    private authService: AuthService,
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.user$.subscribe(user => {
      this.user = user;
    });

    this.loadRepositories();
  }

  loadRepositories(): void {
    this.loading = true;
    this.error = null;

    this.apiService.getRepositories().subscribe({
      next: (repos) => {
        this.repositories = repos;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading repositories:', err);
        this.error = 'Failed to load repositories. Please try again.';
        this.loading = false;
      }
    });
  }

  navigateToPRs(repo: Repository): void {
    const [owner, repoName] = repo.full_name.split('/');
    this.router.navigate(['/repos', owner, repoName, 'pulls']);
  }
}
