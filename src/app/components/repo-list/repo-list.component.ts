import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ApiService, Repository } from '../../services/api.service';

@Component({
  selector: 'app-repo-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './repo-list.component.html',
  styleUrls: ['./repo-list.component.css']
})
export class RepoListComponent implements OnInit {
  repositories: Repository[] = [];
  loading = true;
  error: string | null = null;

  constructor(
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit(): void {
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
