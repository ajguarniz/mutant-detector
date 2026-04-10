import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DnaAnalysis } from '../../models/dna';

@Component({
  selector: 'app-dna-result',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dna-result.html',
  styleUrl: './dna-result.scss'
})
export class DnaResultComponent {
  @Input() analysis!: DnaAnalysis;

  get directionLabel(): Record<string, string> {
    return {
      horizontal: 'Horizontal',
      vertical: 'Vertical',
      diagonal: 'Diagonal ↘',
      'anti-diagonal': 'Diagonal ↙'
    };
  }
}
