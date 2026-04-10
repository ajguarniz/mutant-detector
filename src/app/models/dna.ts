export interface DnaAnalysis {
  dna: string[];
  isMutant: boolean;
  sequences: SequenceFound[];
  analyzedAt: Date;
}

export interface SequenceFound {
  direction: 'horizontal' | 'vertical' | 'diagonal' | 'anti-diagonal';
  startRow: number;
  startCol: number;
  base: string;
  cells: CellPosition[];
}

export interface CellPosition {
  row: number;
  col: number;
}

export interface CellState {
  base: string;
  isHighlighted: boolean;
  sequenceIndex: number;
  direction?: string;
}
