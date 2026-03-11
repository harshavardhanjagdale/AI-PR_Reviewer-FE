import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService, AnalysisResult } from '../../services/api.service';

@Component({
  selector: 'app-pr-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './pr-detail.component.html',
  styleUrls: ['./pr-detail.component.css']
})
export class PrDetailComponent implements OnInit {
  owner: string = '';
  repo: string = '';
  prNumber: number = 0;
  diff: string = '';
  analysis: AnalysisResult | null = null;
  loadingDiff = true;
  loadingAnalysis = false;
  postingComment = false;
  error: string | null = null;
  commentText: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.owner = params['owner'];
      this.repo = params['repo'];
      this.prNumber = +params['number'];
      this.loadPRDiff();
    });
  }

  loadPRDiff(): void {
    this.loadingDiff = true;
    this.error = null;

    this.apiService.getPRDiff(this.owner, this.repo, this.prNumber).subscribe({
      next: (diff) => {
        this.diff = diff;
        this.loadingDiff = false;
      },
      error: (err) => {
        console.error('Error loading PR diff:', err);
        this.error = 'Failed to load PR diff. Please try again.';
        this.loadingDiff = false;
      }
    });
  }

  analyzePR(): void {
    if (!this.diff) {
      return;
    }

    this.loadingAnalysis = true;
    this.error = null;

    this.apiService.analyzePR(this.diff).subscribe({
      next: (analysis) => {
        this.analysis = analysis;
        this.loadingAnalysis = false;
      },
      error: (err) => {
        console.error('Error analyzing PR:', err);
        this.error = 'Failed to analyze PR. Please try again.';
        this.loadingAnalysis = false;
      }
    });
  }

  postComment(): void {
    if (!this.commentText.trim()) {
      return;
    }

    this.postingComment = true;
    this.error = null;

    this.apiService.postPRComment(this.owner, this.repo, this.prNumber, this.commentText).subscribe({
      next: () => {
        this.commentText = '';
        this.postingComment = false;
        alert('Comment posted successfully!');
      },
      error: (err) => {
        console.error('Error posting comment:', err);
        this.error = 'Failed to post comment. Please try again.';
        this.postingComment = false;
      }
    });
  }

  getRiskColor(score: number): string {
    if (score <= 30) return '#4caf50'; // Green
    if (score <= 60) return '#ff9800'; // Orange
    return '#f44336'; // Red
  }

  getRiskLabel(score: number): string {
    if (score <= 30) return 'Low Risk';
    if (score <= 60) return 'Medium Risk';
    return 'High Risk';
  }
}
