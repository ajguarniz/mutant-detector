import { Injectable } from '@angular/core';
import { DnaAnalysis, SequenceFound, CellPosition } from '../models/dna';

@Injectable({
  providedIn: 'root'
})
export class MutantDetectorService {
  private readonly SEQUENCE_LENGTH = 4;
  private readonly VALID_BASES = new Set(['A', 'T', 'C', 'G']);

  /**
   * Main entry point: determines if a human is mutant.
   * A mutant has MORE THAN ONE sequence of 4 equal letters
   * in any direction: horizontal, vertical or diagonal.
   */
  isMutant(dna: string[]): DnaAnalysis {
    const validation = this.validateDna(dna);
    if (!validation.valid) {
      throw new Error(validation.message);
    }

    const sequences = this.findAllSequences(dna);
    const isMutant = sequences.length > 1;

    return {
      dna,
      isMutant,
      sequences,
      analyzedAt: new Date()
    };
  }

  /**
   * Validates the DNA matrix:
   * - Must be NxN
   * - Only A, T, C, G characters allowed
   */
  validateDna(dna: string[]): { valid: boolean; message: string } {
    if (!dna || dna.length === 0) {
      return { valid: false, message: 'El ADN no puede estar vacío.' };
    }

    const n = dna.length;

    for (let i = 0; i < n; i++) {
      const row = dna[i].toUpperCase();

      if (row.length !== n) {
        return {
          valid: false,
          message: `La fila ${i + 1} tiene ${row.length} caracteres, se esperaban ${n}. La matriz debe ser NxN.`
        };
      }

      for (const char of row) {
        if (!this.VALID_BASES.has(char)) {
          return {
            valid: false,
            message: `Carácter inválido "${char}" en fila ${i + 1}. Solo se permiten A, T, C, G.`
          };
        }
      }
    }

    if (n < this.SEQUENCE_LENGTH) {
      return {
        valid: false,
        message: `La matriz debe ser de al menos ${this.SEQUENCE_LENGTH}x${this.SEQUENCE_LENGTH}.`
      };
    }

    return { valid: true, message: '' };
  }

  /**
   * Finds all sequences of 4 equal bases in all directions.
   * Uses early exit optimization: stops after finding 2 sequences
   * since that's all we need to determine mutant status.
   */
  private findAllSequences(dna: string[]): SequenceFound[] {
    const matrix = dna.map(row => row.toUpperCase().split(''));
    const n = matrix.length;
    const sequences: SequenceFound[] = [];

    // Directions: [row delta, col delta, direction name]
    const directions: Array<[number, number, SequenceFound['direction']]> = [
      [0, 1, 'horizontal'],
      [1, 0, 'vertical'],
      [1, 1, 'diagonal'],
      [1, -1, 'anti-diagonal']
    ];

    outer: for (let row = 0; row < n; row++) {
      for (let col = 0; col < n; col++) {
        for (const [dr, dc, direction] of directions) {
          const sequence = this.checkSequence(matrix, row, col, dr, dc, direction);
          if (sequence) {
            sequences.push(sequence);
            // Early exit: we found more than 1, enough to confirm mutant
            if (sequences.length > 1) break outer;
          }
        }
      }
    }

    return sequences;
  }

  /**
   * Checks if a sequence of SEQUENCE_LENGTH equal bases starts
   * at (startRow, startCol) in the given direction.
   */
  private checkSequence(
    matrix: string[][],
    startRow: number,
    startCol: number,
    dr: number,
    dc: number,
    direction: SequenceFound['direction']
  ): SequenceFound | null {
    const n = matrix.length;
    const base = matrix[startRow][startCol];
    const cells: CellPosition[] = [];

    for (let step = 0; step < this.SEQUENCE_LENGTH; step++) {
      const r = startRow + dr * step;
      const c = startCol + dc * step;

      if (r < 0 || r >= n || c < 0 || c >= n) return null;
      if (matrix[r][c] !== base) return null;

      cells.push({ row: r, col: c });
    }

    return { direction, startRow, startCol, base, cells };
  }

  /**
   * Normalizes and parses a raw DNA string input into an array.
   * Accepts comma-separated or newline-separated sequences.
   */
  parseDnaInput(input: string): string[] {
    return input
      .split(/[\n,;]+/)
      .map(s => s.trim().toUpperCase())
      .filter(s => s.length > 0);
  }
}
