import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { User, UserRole } from '../../core/models/user.model';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="users-container">
      <div class="page-header">
        <h1>👥 Gestion des Utilisateurs</h1>
        <button class="btn btn-primary">+ Nouvel Utilisateur</button>
      </div>

      <!-- Filters -->
      <div class="filters-bar">
        <select class="filter-select" (change)="onRoleChange($event)">
          <option value="ALL">Tous les rôles</option>
          <option value="SUPER_ADMIN">Super Admin</option>
          <option value="ADMIN">Admin</option>
          <option value="AGENT">Agent</option>
          <option value="CLIENT">Client</option>
        </select>
      </div>

      <!-- Users Table -->
      <div class="card">
        <div *ngIf="isLoading()" class="loader">
          <div class="spinner"></div>
          <p>Chargement...</p>
        </div>

        <table *ngIf="!isLoading()" class="table">
          <thead>
            <tr>
              <th>Utilisateur</th>
              <th>Email</th>
              <th>Téléphone</th>
              <th>Rôle</th>
              <th>Agence</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let user of filteredUsers()">
              <td>
                <div class="user-cell">
                  <div class="user-avatar">{{ user.name.charAt(0) }}</div>
                  <strong>{{ user.name }}</strong>
                </div>
              </td>
              <td>{{ user.email }}</td>
              <td>{{ user.phone || '-' }}</td>
              <td>
                <span class="badge badge-{{ getRoleColor(user.role) }}">
                  {{ getRoleLabel(user.role) }}
                </span>
              </td>
              <td>{{ user.agencyId || '-' }}</td>
              <td>
                <span class="badge" [class.badge-success]="user.isActive" [class.badge-danger]="!user.isActive">
                  {{ user.isActive ? 'Actif' : 'Inactif' }}
                </span>
              </td>
              <td>
                <div class="action-buttons">
                  <button class="btn btn-sm btn-outline" title="Modifier">✏️</button>
                  <button class="btn btn-sm btn-outline" title="Supprimer">🗑️</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .users-container {
      .page-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 2rem;

        h1 { margin: 0; }
      }

      .filters-bar {
        margin-bottom: 1.5rem;

        .filter-select {
          padding: 0.75rem 1rem;
          border: 2px solid #e5e7eb;
          border-radius: 0.5rem;
          min-width: 200px;
        }
      }

      .user-cell {
        display: flex;
        align-items: center;
        gap: 0.75rem;

        .user-avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: #2563eb;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
        }
      }

      .action-buttons {
        display: flex;
        gap: 0.5rem;
      }
    }
  `]
})
export class UsersComponent implements OnInit {
  users = signal<User[]>([]);
  filteredUsers = signal<User[]>([]);
  isLoading = signal(true);
  selectedRole = signal<string>('ALL');

  roleLabels: { [key: string]: string } = {
    'SUPER_ADMIN': 'Super Admin',
    'ADMIN': 'Administrateur',
    'AGENT': 'Agent',
    'CLIENT': 'Client'
  };

  roleColors: { [key: string]: string } = {
    'SUPER_ADMIN': 'danger',
    'ADMIN': 'warning',
    'AGENT': 'info',
    'CLIENT': 'secondary'
  };

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.http.get<User[]>(`${environment.apiUrl}/users`).subscribe({
      next: (data) => {
        this.users.set(data);
        this.applyFilters();
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  onRoleChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.selectedRole.set(value);
    this.applyFilters();
  }

  applyFilters(): void {
    let filtered = [...this.users()];

    if (this.selectedRole() !== 'ALL') {
      filtered = filtered.filter(u => u.role === this.selectedRole());
    }

    this.filteredUsers.set(filtered);
  }

  getRoleLabel(role: string): string {
    return this.roleLabels[role] || role;
  }

  getRoleColor(role: string): string {
    return this.roleColors[role] || 'secondary';
  }
}