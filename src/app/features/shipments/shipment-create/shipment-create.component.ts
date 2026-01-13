import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ShipmentService } from '../../../core/services/shipment.service';
import { BillingService } from '../../../core/services/billing.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-shipment-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './shipment-create.component.html',
  styleUrls: ['./shipment-create.component.scss']
})
export class ShipmentCreateComponent {
  shipmentForm: FormGroup;
  isLoading = signal(false);
  isCalculating = signal(false);
  estimatedCost = signal<number | null>(null);

  originOptions = [
    { value: 'CHINA', label: 'Chine' },
    { value: 'DUBAI', label: 'Dubaï' },
    { value: 'USA', label: 'USA' },
    { value: 'TURKEY', label: 'Turquie' }
  ];

  destinationOptions = [
    { value: 'CAMEROON', label: 'Cameroun' },
    { value: 'GABON', label: 'Gabon' },
    { value: 'CONGO', label: 'Congo' },
    { value: 'CHAD', label: 'Tchad' }
  ];

  constructor(
    private fb: FormBuilder,
    private shipmentService: ShipmentService,
    private billingService: BillingService,
    private router: Router,
    private toastr: ToastrService
  ) {
    this.shipmentForm = this.fb.group({
      senderName: ['', [Validators.required, Validators.minLength(3)]],
      senderPhone: [''],
      receiverName: ['', [Validators.required, Validators.minLength(3)]],
      receiverPhone: ['', [Validators.required, Validators.pattern(/^\+?[0-9]{9,15}$/)]],
      receiverAddress: ['', [Validators.required, Validators.minLength(5)]],
      receiverCity: [''],
      origin: ['CHINA', Validators.required],
      destination: ['CAMEROON', Validators.required],
      weight: ['', [Validators.required, Validators.min(0.1)]],
      volume: [''],
      declaredValue: [''],
      description: [''],
      numberOfPackages: [1, [Validators.required, Validators.min(1)]]
    });

    // Auto-calculate cost when relevant fields change
    this.shipmentForm.valueChanges.subscribe(() => {
      if (this.shipmentForm.get('origin')?.valid && 
          this.shipmentForm.get('destination')?.valid &&
          this.shipmentForm.get('weight')?.valid) {
        this.calculateCost();
      }
    });
  }

  calculateCost(): void {
    const { origin, destination, weight, volume, declaredValue } = this.shipmentForm.value;
    
    if (!origin || !destination || !weight) return;

    this.isCalculating.set(true);
    
    this.billingService.calculateCost({
      origin,
      destination,
      weight: parseFloat(weight),
      volume: volume ? parseFloat(volume) : undefined,
      declaredValue: declaredValue ? parseFloat(declaredValue) : undefined
    }).subscribe({
      next: (result) => {
        this.estimatedCost.set(result.total);
        this.isCalculating.set(false);
      },
      error: () => {
        this.isCalculating.set(false);
      }
    });
  }

  onSubmit(): void {
    if (this.shipmentForm.valid) {
      this.isLoading.set(true);
      
      const formValue = { ...this.shipmentForm.value };
      formValue.weight = parseFloat(formValue.weight);
      formValue.volume = formValue.volume ? parseFloat(formValue.volume) : undefined;
      formValue.declaredValue = formValue.declaredValue ? parseFloat(formValue.declaredValue) : undefined;
      formValue.numberOfPackages = parseInt(formValue.numberOfPackages);

      this.shipmentService.create(formValue).subscribe({
        next: (shipment) => {
          this.toastr.success(`Colis ${shipment.trackingNumber} créé avec succès!`, 'Succès');
          this.router.navigate(['/shipments', shipment.id]);
        },
        error: (error) => {
          this.toastr.error('Erreur lors de la création du colis', 'Erreur');
          this.isLoading.set(false);
        }
      });
    } else {
      Object.keys(this.shipmentForm.controls).forEach(key => {
        this.shipmentForm.get(key)?.markAsTouched();
      });
      this.toastr.warning('Veuillez remplir tous les champs obligatoires', 'Attention');
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.shipmentForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  getFieldError(fieldName: string): string {
    const field = this.shipmentForm.get(fieldName);
    if (field?.errors) {
      if (field.errors['required']) return 'Ce champ est requis';
      if (field.errors['minlength']) return `Minimum ${field.errors['minlength'].requiredLength} caractères`;
      if (field.errors['min']) return `Valeur minimum : ${field.errors['min'].min}`;
      if (field.errors['pattern']) return 'Format invalide';
    }
    return '';
  }

  formatCurrency(amount: number): string {
    return amount.toLocaleString('fr-FR') + ' FCFA';
  }
}
