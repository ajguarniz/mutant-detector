import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DnaInputComponent } from './components/dna-input/dna-input';
import { DnaResultComponent } from './components/dna-result/dna-result';
import { DnaGridComponent } from './components/dna-grid/dna-grid';
import { MutantDetectorService } from './services/mutant-detector';
import { DnaAnalysis } from './models/dna';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, DnaInputComponent, DnaResultComponent, DnaGridComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  private readonly mutantService = inject(MutantDetectorService);

  analysis: DnaAnalysis | null = null;
  analysisError = '';

  onAnalyze(dna: string[]): void {
    this.analysisError = '';
    try {
      this.analysis = this.mutantService.isMutant(dna);
    } catch (error) {
      this.analysisError = error instanceof Error ? error.message : 'Error inesperado';
      this.analysis = null;
    }
  }

  reset(): void {
    this.analysis = null;
    this.analysisError = '';
  }
}
