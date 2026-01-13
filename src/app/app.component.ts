import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterModule, Router } from '@angular/router';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterModule],
   templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  constructor(
    public authService: AuthService,
    private router: Router
  ) {}

  getUserName(): string {
    return this.authService.getCurrentUser()?.name || 'Utilisateur';
  }

  getUserInitial(): string {
    const name = this.getUserName();
    return name.charAt(0).toUpperCase();
  }

  isAdmin(): boolean {
    const user = this.authService.getCurrentUser();
    return user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';
  }

  getPageTitle(): string {
    const url = this.router.url;
    const titles: { [key: string]: string } = {
      '/dashboard': 'Dashboard',
      '/shipments': 'Gestion des Colis',
      '/tracking': 'Suivi des Colis',
      '/warehouses': 'Gestion des Entrepôts',
      '/billing': 'Facturation & Paiements',
      '/users': 'Gestion des Utilisateurs'
    };

    for (const [route, title] of Object.entries(titles)) {
      if (url.startsWith(route)) {
        return title;
      }
    }

    return 'Logistics Management';
  }

  logout(): void {
    if (confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
      this.authService.logout();
    }
  }
}