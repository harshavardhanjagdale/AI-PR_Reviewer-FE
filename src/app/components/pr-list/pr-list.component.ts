import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService, PullRequest } from '../../services/api.service';

@Component({
  selector: 'app-pr-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './pr-list.component.html',
  styleUrls: ['./pr-list.component.css']
})
export class PrListComponent implements OnInit {
  owner: string = '';
  repo: string = '';
  pullRequests: PullRequest[] = [];
  loading = true;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.owner = params['owner'];
      this.repo = params['repo'];
      this.loadPullRequests();
    });
  }

  loadPullRequests(): void {
    this.loading = true;
    this.error = null;

    this.apiService.getPullRequests(this.owner, this.repo).subscribe({
      next: (prs) => {
        this.pullRequests = prs;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading pull requests:', err);
        this.error = 'Failed to load pull requests. Please try again.';
        this.loading = false;
      }
    });
  }

  navigateToPR(prNumber: number): void {
    this.router.navigate(['/repos', this.owner, this.repo, 'pulls', prNumber]);
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  }
}
