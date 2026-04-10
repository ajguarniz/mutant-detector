import { Component, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MutantDetectorService } from '../../services/mutant-detector';

@Component({
  selector: 'app-dna-input',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dna-input.html',
  styleUrl: './dna-input.scss'
})
export class DnaInputComponent {
  @Output() analyze = new EventEmitter<string[]>();

  private readonly mutantService = inject(MutantDetectorService);

  dnaInput = '';
  validationError = '';
  isLoading = false;

  readonly presets = [
    {
      label: 'Caso Mutante',
      description: 'Ejemplo del enunciado',
      value: 'ATGCGA\nCAGTGC\nTTATGT\nAGAAGG\nCCCCTA\nTCACTG'
    },
    {
      label: 'No Mutante',
      description: 'Humano normal',
      value: 'ATGCGA\nCAGTGC\nTTATTT\nAGACGG\nGCGTCA\nTCACTG'
    },
    {
      label: 'Diagonal',
      description: 'Secuencia diagonal',
      value: 'ATGCGA\nCAATGC\nTTAAGT\nAGAAAG\nCCCCTA\nTCACTG'
    }
  ];

  loadPreset(value: string): void {
    this.dnaInput = value;
    this.validationError = '';
  }

  onSubmit(): void {
    this.validationError = '';
    const dna = this.mutantService.parseDnaInput(this.dnaInput);

    const validation = this.mutantService.validateDna(dna);
    if (!validation.valid) {
      this.validationError = validation.message;
      return;
    }

    this.isLoading = true;
    // Small delay for UX feedback
    setTimeout(() => {
      this.analyze.emit(dna);
      this.isLoading = false;
    }, 400);
  }

  clearInput(): void {
    this.dnaInput = '';
    this.validationError = '';
  }

  get rowCount(): number {
    return this.mutantService.parseDnaInput(this.dnaInput).length;
  }
}
