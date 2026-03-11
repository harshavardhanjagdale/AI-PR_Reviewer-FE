import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { RepoListComponent } from './components/repo-list/repo-list.component';
import { PrListComponent } from './components/pr-list/pr-list.component';
import { PrDetailComponent } from './components/pr-detail/pr-detail.component';
import { AuthGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { 
    path: 'dashboard', 
    component: DashboardComponent,
    canActivate: [AuthGuard]
  },
  { 
    path: 'repos', 
    component: RepoListComponent,
    canActivate: [AuthGuard]
  },
  { 
    path: 'repos/:owner/:repo/pulls', 
    component: PrListComponent,
    canActivate: [AuthGuard]
  },
  { 
    path: 'repos/:owner/:repo/pulls/:number', 
    component: PrDetailComponent,
    canActivate: [AuthGuard]
  },
  { path: '**', redirectTo: '' }
];
