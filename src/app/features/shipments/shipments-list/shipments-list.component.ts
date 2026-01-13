import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ShipmentService } from '../../../core/services/shipment.service';
import { Shipment, ShipmentStatus } from '../../../core/models/shipment.model';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-shipments-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './shipments-list.component.html',
  styleUrls: ['./shipments-list.component.scss']
})
export class ShipmentsListComponent implements OnInit {
  shipments = signal<Shipment[]>([]);
  filteredShipments = signal<Shipment[]>([]);
  isLoading = signal(true);

  // Update Modal
  showUpdateModal = signal(false);
  selectedShipment = signal<Shipment | null>(null);
  selectedStatus = signal<string>('');

  // Filters
  searchTerm = signal('');
  statusFilter = signal<string>('ALL');
  originFilter = signal<string>('ALL');

  // Pagination
  currentPage = signal(1);
  itemsPerPage = 10;
  totalPages = signal(1);

  // Status options
  statusOptions = [
    { value: 'ALL', label: 'Tous les statuts' },
    { value: 'PENDING', label: 'En attente' },
    { value: 'IN_TRANSIT', label: 'En transit' },
    { value: 'IN_WAREHOUSE', label: 'En entrepôt' },
    { value: 'DELIVERED', label: 'Livré' },
    { value: 'CANCELLED', label: 'Annulé' }
  ];

  // Available status for update
  availableStatuses = [
    { value: 'PENDING', label: 'En attente' },
    { value: 'RECEIVED_ORIGIN', label: 'Reçu à l\'origine' },
    { value: 'IN_TRANSIT', label: 'En transit' },
    { value: 'ARRIVED_HUB', label: 'Arrivé au hub' },
    { value: 'IN_WAREHOUSE', label: 'En entrepôt' },
    { value: 'CUSTOMS_CLEARANCE', label: 'En dédouanement' },
    { value: 'OUT_FOR_DELIVERY', label: 'En livraison' },
    { value: 'DELIVERED', label: 'Livré' },
    { value: 'CANCELLED', label: 'Annulé' },
    { value: 'RETURNED', label: 'Retourné' }
  ];

  originOptions = [
    { value: 'ALL', label: 'Toutes les origines' },
    { value: 'CHINA', label: 'Chine' },
    { value: 'DUBAI', label: 'Dubaï' },
    { value: 'USA', label: 'USA' }
  ];

  statusLabels: { [key: string]: string } = {
    'PENDING': 'En attente',
    'RECEIVED_ORIGIN': 'Reçu origine',
    'IN_TRANSIT': 'En transit',
    'ARRIVED_HUB': 'Arrivé au hub',
    'IN_WAREHOUSE': 'En entrepôt',
    'CUSTOMS_CLEARANCE': 'En dédouanement',
    'OUT_FOR_DELIVERY': 'En livraison',
    'DELIVERED': 'Livré',
    'CANCELLED': 'Annulé',
    'RETURNED': 'Retourné'
  };

  statusColors: { [key: string]: string } = {
    'PENDING': 'warning',
    'RECEIVED_ORIGIN': 'info',
    'IN_TRANSIT': 'info',
    'ARRIVED_HUB': 'info',
    'IN_WAREHOUSE': 'secondary',
    'CUSTOMS_CLEARANCE': 'warning',
    'OUT_FOR_DELIVERY': 'info',
    'DELIVERED': 'success',
    'CANCELLED': 'danger',
    'RETURNED': 'danger'
  };

  constructor(
    private shipmentService: ShipmentService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.loadShipments();
  }

  loadShipments(): void {
    this.isLoading.set(true);
    
    this.shipmentService.getAll().subscribe({
      next: (data) => {
        this.shipments.set(data);
        this.applyFilters();
        this.isLoading.set(false);
      },
      error: (error) => {
        this.toastr.error('Erreur lors du chargement des colis');
        this.isLoading.set(false);
      }
    });
  }

  applyFilters(): void {
    let filtered = [...this.shipments()];

    // Search filter
    const search = this.searchTerm().toLowerCase();
    if (search) {
      filtered = filtered.filter(s => 
        s.trackingNumber.toLowerCase().includes(search) ||
        s.receiverName.toLowerCase().includes(search) ||
        s.senderName.toLowerCase().includes(search)
      );
    }

    // Status filter
    if (this.statusFilter() !== 'ALL') {
      filtered = filtered.filter(s => s.status === this.statusFilter());
    }

    // Origin filter
    if (this.originFilter() !== 'ALL') {
      filtered = filtered.filter(s => s.origin === this.originFilter());
    }

    this.filteredShipments.set(filtered);
    this.totalPages.set(Math.ceil(filtered.length / this.itemsPerPage));
    this.currentPage.set(1);
  }

  onSearchChange(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchTerm.set(value);
    this.applyFilters();
  }

  onStatusChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.statusFilter.set(value);
    this.applyFilters();
  }

  onOriginChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.originFilter.set(value);
    this.applyFilters();
  }

  getPaginatedShipments(): Shipment[] {
    const start = (this.currentPage() - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return this.filteredShipments().slice(start, end);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  getStatusLabel(status: string): string {
    return this.statusLabels[status] || status;
  }

  getStatusColor(status: string): string {
    return this.statusColors[status] || 'secondary';
  }

  formatDate(date: Date | string): string {
    return new Date(date).toLocaleDateString('fr-FR');
  }

  // Update Status Methods
  openUpdateModal(shipment: Shipment): void {
    this.selectedShipment.set(shipment);
    this.selectedStatus.set(shipment.status);
    this.showUpdateModal.set(true);
  }

  closeUpdateModal(): void {
    this.showUpdateModal.set(false);
    this.selectedShipment.set(null);
    this.selectedStatus.set('');
  }

  onStatusUpdateChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.selectedStatus.set(value);
  }

  updateShipmentStatus(): void {
    const shipment = this.selectedShipment();
    const newStatus = this.selectedStatus();

    if (!shipment || !newStatus) return;

    const updatedShipment = {
      ...shipment,
      status: newStatus as ShipmentStatus
    };

    this.shipmentService.update(shipment.id, updatedShipment).subscribe({
      next: () => {
        this.toastr.success('Statut mis à jour avec succès');
        this.closeUpdateModal();
        this.loadShipments();
      },
      error: () => {
        this.toastr.error('Erreur lors de la mise à jour');
      }
    });
  }

  deleteShipment(shipment: Shipment): void {
    if (confirm(`Êtes-vous sûr de vouloir supprimer le colis ${shipment.trackingNumber} ?`)) {
      this.shipmentService.delete(shipment.id).subscribe({
        next: () => {
          this.toastr.success('Colis supprimé avec succès');
          this.loadShipments();
        },
        error: () => {
          this.toastr.error('Erreur lors de la suppression');
        }
      });
    }
  }

  exportToCSV(): void {
    const csv = this.generateCSV(this.filteredShipments());
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shipments-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  }

  private generateCSV(shipments: Shipment[]): string {
    const headers = ['Tracking', 'Expéditeur', 'Destinataire', 'Origine', 'Destination', 'Statut', 'Date'];
    const rows = shipments.map(s => [
      s.trackingNumber,
      s.senderName,
      s.receiverName,
      s.origin,
      s.destination,
      this.getStatusLabel(s.status),
      this.formatDate(s.createdAt)
    ]);

    return [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');
  }
}