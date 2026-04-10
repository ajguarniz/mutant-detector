import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DnaAnalysis, CellState, SequenceFound } from '../../models/dna';

@Component({
  selector: 'app-dna-grid',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dna-grid.html',
  styleUrl: './dna-grid.scss'
})
export class DnaGridComponent implements OnChanges {
  @Input() analysis!: DnaAnalysis;

  grid: CellState[][] = [];

  // Color palette for each found sequence
  readonly sequenceColors = [
    'sequence-0',
    'sequence-1',
    'sequence-2',
    'sequence-3'
  ];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['analysis'] && this.analysis) {
      this.buildGrid();
    }
  }

  private buildGrid(): void {
    const { dna, sequences } = this.analysis;

    // Initialize grid
    this.grid = dna.map(row =>
      row.split('').map(base => ({
        base,
        isHighlighted: false,
        sequenceIndex: -1,
        direction: undefined
      }))
    );

    // Mark cells that belong to a sequence
    sequences.forEach((seq: SequenceFound, index: number) => {
      seq.cells.forEach(cell => {
        this.grid[cell.row][cell.col].isHighlighted = true;
        this.grid[cell.row][cell.col].sequenceIndex = index;
        this.grid[cell.row][cell.col].direction = seq.direction;
      });
    });
  }

  getCellClass(cell: CellState): string {
    if (!cell.isHighlighted) return 'cell-normal';
    return `cell-highlighted ${this.sequenceColors[cell.sequenceIndex % this.sequenceColors.length]}`;
  }

  trackByIndex(index: number): number {
    return index;
  }
}
