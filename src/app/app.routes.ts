import {Routes} from '@angular/router';
import {HomePage} from './pages/home/home';

export const routes: Routes = [
  {
    path: '',
    component: HomePage,
  },
  {
    path: 'admin',
    loadComponent: () => import('./pages/admin/admin').then((m) => m.AdminPage),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
