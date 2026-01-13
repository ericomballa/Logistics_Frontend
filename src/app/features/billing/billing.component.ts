import { Component, OnInit, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { BillingService } from '../../core/services/billing.service';
import { Invoice, PaymentMethod } from '../../core/models/invoice.model';
import { CreateInvoiceModalComponent } from './create-invoice-modal.component';

@Component({
  selector: 'app-billing',
  standalone: true,
  imports: [CommonModule, RouterModule, CreateInvoiceModalComponent],
  template: `
    <div class="billing-container">
      <div class="page-header">
        <h1>💰 Facturation & Paiements</h1>
      </div>

      <!-- Stats -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon blue">📄</div>
          <div class="stat-content">
            <div class="stat-label">Total Factures</div>
            <div class="stat-value">{{ stats()?.totalInvoices || 0 }}</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon green">✅</div>
          <div class="stat-content">
            <div class="stat-label">Payées</div>
            <div class="stat-value">{{ stats()?.byStatus?.paid || 0 }}</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon yellow">⏳</div>
          <div class="stat-content">
            <div class="stat-label">En attente</div>
            <div class="stat-value">{{ stats()?.byStatus?.pending || 0 }}</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon red">💵</div>
          <div class="stat-content">
            <div class="stat-label">Montant Total</div>
            <div class="stat-value">{{ formatCurrency(stats()?.amounts?.totalPaid || 0) }}</div>
          </div>
        </div>
      </div>

      <!-- Invoices Table -->
      <div class="card">
        <div class="card-header">
          <h2>Factures Récentes</h2>
          <button class="btn btn-primary" (click)="openCreateModal()">
            + Nouvelle Facture
          </button>
        </div>

        <div *ngIf="isLoading()" class="loader">
          <div class="spinner"></div>
          <p>Chargement...</p>
        </div>

        <div *ngIf="!isLoading() && invoices().length === 0" class="empty-state">
          <p>Aucune facture trouvée</p>
          <button class="btn btn-primary" (click)="openCreateModal()">
            Créer la première facture
          </button>
        </div>

        <table *ngIf="!isLoading() && invoices().length > 0" class="table">
          <thead>
            <tr>
              <th>N° Facture</th>
              <th>Client</th>
              <th>Colis</th>
              <th>Montant</th>
              <th>Payé</th>
              <th>Solde</th>
              <th>Statut</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let invoice of invoices()">
              <td>
                <strong class="invoice-number">{{ invoice.invoiceNumber }}</strong>
              </td>
              <td>{{ invoice.clientId }}</td>
              <td>
                <span class="shipment-badge">{{ getShipmentInfo(invoice.shipmentId) }}</span>
              </td>
              <td>{{ formatCurrency(invoice.total) }}</td>
              <td class="amount-paid">{{ formatCurrency(invoice.amountPaid) }}</td>
              <td>
                <span [class.text-danger]="invoice.balance > 0">
                  {{ formatCurrency(invoice.balance) }}
                </span>
              </td>
              <td>
                <span class="badge badge-{{ getStatusColor(invoice.status) }}">
                  {{ getStatusLabel(invoice.status) }}
                </span>
              </td>
              <td>{{ formatDate(invoice.createdAt) }}</td>
              <td>
                <div class="action-buttons">
                  <button 
                    class="btn btn-sm btn-outline" 
                    [routerLink]="['/billing/invoices', invoice.id]"
                    title="Voir détails">
                    👁️
                  </button>
                  <button 
                    class="btn btn-sm btn-outline"
                    (click)="downloadInvoice(invoice.id)"
                    title="Télécharger">
                    📥
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Create Invoice Modal -->
    <app-create-invoice-modal #createModal></app-create-invoice-modal>
  `,
  styles: [`
    .billing-container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 2rem;

      .page-header {
        margin-bottom: 2rem;
        
        h1 { 
          margin: 0;
          font-size: 2rem;
          font-weight: 700;
          color: #1f2937;
        }
      }

      .stats-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 1.5rem;
        margin-bottom: 2rem;

        .stat-card {
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          padding: 1.5rem;
          display: flex;
          align-items: center;
          gap: 1rem;
          transition: all 0.3s ease;

          &:hover {
            transform: translateY(-4px);
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
          }

          .stat-icon {
            width: 60px;
            height: 60px;
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.5rem;

            &.blue { background-color: #dbeafe; }
            &.green { background-color: #d1fae5; }
            &.yellow { background-color: #fef3c7; }
            &.red { background-color: #fee2e2; }
          }

          .stat-content {
            flex: 1;

            .stat-label {
              font-size: 0.875rem;
              color: #6b7280;
              margin-bottom: 0.25rem;
            }

            .stat-value {
              font-size: 1.75rem;
              font-weight: 700;
              color: #1f2937;
            }
          }
        }
      }

      .card {
        background: white;
        border: 1px solid #e5e7eb;
        border-radius: 12px;
        overflow: hidden;

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.5rem;
          border-bottom: 1px solid #e5e7eb;
          background-color: #f9fafb;

          h2 {
            margin: 0;
            font-size: 1.25rem;
            font-weight: 600;
            color: #1f2937;
          }
        }

        .loader {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 3rem;
          gap: 1rem;

          .spinner {
            width: 50px;
            height: 50px;
            border: 4px solid #f3f4f6;
            border-top: 4px solid #2563eb;
            border-radius: 50%;
            animation: spin 1s linear infinite;
          }

          p {
            color: #6b7280;
            font-weight: 500;
          }
        }

        .empty-state {
          text-align: center;
          padding: 3rem;

          p {
            color: #6b7280;
            margin-bottom: 1rem;
          }
        }

        .table {
          width: 100%;
          border-collapse: collapse;

          thead {
            background-color: #f9fafb;

            th {
              padding: 1rem;
              text-align: left;
              font-weight: 600;
              color: #374151;
              font-size: 0.875rem;
              text-transform: uppercase;
              letter-spacing: 0.05em;
            }
          }

          tbody {
            tr {
              border-top: 1px solid #e5e7eb;
              transition: background-color 0.2s;

              &:hover {
                background-color: #f9fafb;
              }

              td {
                padding: 1rem;
                color: #1f2937;

                .invoice-number {
                  color: #2563eb;
                  font-family: monospace;
                  font-size: 0.95rem;
                }

                .shipment-badge {
                  background-color: #f3f4f6;
                  padding: 0.25rem 0.75rem;
                  border-radius: 6px;
                  font-size: 0.875rem;
                  color: #374151;
                }

                .amount-paid {
                  color: #059669;
                  font-weight: 600;
                }

                &.text-danger {
                  color: #dc2626;
                  font-weight: 600;
                }

                .action-buttons {
                  display: flex;
                  gap: 0.5rem;

                  button {
                    padding: 0.375rem 0.75rem;
                  }
                }
              }
            }
          }
        }
      }
    }

    .badge {
      display: inline-block;
      padding: 0.4rem 0.9rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;

      &-warning {
        background-color: #fef3c7;
        color: #92400e;
      }

      &-info {
        background-color: #dbeafe;
        color: #1e40af;
      }

      &-success {
        background-color: #d1fae5;
        color: #065f46;
      }

      &-danger {
        background-color: #fee2e2;
        color: #991b1b;
      }
    }

    .btn {
      padding: 0.625rem 1.25rem;
      border: none;
      border-radius: 8px;
      font-size: 0.95rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;

      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
      }

      &-primary {
        background-color: #2563eb;
        color: white;

        &:hover {
          background-color: #1d4ed8;
        }
      }

      &-sm {
        padding: 0.375rem 0.75rem;
        font-size: 0.875rem;
      }

      &-outline {
        background-color: white;
        border: 1px solid #e5e7eb;
        color: #374151;

        &:hover {
          background-color: #f9fafb;
          border-color: #d1d5db;
        }
      }
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    @media (max-width: 768px) {
      .billing-container {
        padding: 1rem;

        .stats-grid {
          grid-template-columns: 1fr;
        }

        .table {
          font-size: 0.875rem;

          thead th,
          tbody td {
            padding: 0.75rem 0.5rem;
          }
        }
      }
    }
  `]
})
export class BillingComponent implements OnInit {
  @ViewChild('createModal') createModal!: CreateInvoiceModalComponent;
  
  invoices = signal<Invoice[]>([]);
  stats = signal<any>(null);
  isLoading = signal(true);

  statusLabels: { [key: string]: string } = {
    'PENDING': 'En attente',
    'PARTIAL': 'Partiel',
    'PAID': 'Payé',
    'CANCELLED': 'Annulé'
  };

  statusColors: { [key: string]: string } = {
    'PENDING': 'warning',
    'PARTIAL': 'info',
    'PAID': 'success',
    'CANCELLED': 'danger'
  };

  constructor(private billingService: BillingService) {}

  ngOnInit(): void {
    this.loadInvoices();
    this.loadStats();
  }

  loadInvoices(): void {
    this.isLoading.set(true);
    
    this.billingService.getAllInvoices().subscribe({
      next: (data) => {
        this.invoices.set(data);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  loadStats(): void {
    this.billingService.getInvoiceStats().subscribe({
      next: (data) => this.stats.set(data),
      error: (error) => console.error(error)
    });
  }

  openCreateModal(): void {
    this.createModal.open();
  }

  getStatusLabel(status: string): string {
    return this.statusLabels[status] || status;
  }

  getStatusColor(status: string): string {
    return this.statusColors[status] || 'secondary';
  }

  getShipmentInfo(shipmentId: string): string {
    // This could fetch actual shipment data if needed
    return `#${shipmentId.slice(0, 8)}`;
  }

  downloadInvoice(invoiceId: string): void {
    // Implement download functionality
    console.log('Downloading invoice:', invoiceId);
    this.billingService.downloadInvoicePDF(invoiceId).subscribe({
      next: (response) => {
        const blob = new Blob([response], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `invoice_${invoiceId}.pdf`;
        link.click();
        URL.revokeObjectURL(url);
      },
      error: (error) => console.error(error)
    });
  }

  formatCurrency(amount: number): string {
    return amount.toLocaleString('fr-FR') + ' FCFA';
  }

  formatDate(date: Date | string): string {
    return new Date(date).toLocaleDateString('fr-FR');
  }
}