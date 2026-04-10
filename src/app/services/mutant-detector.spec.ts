import { TestBed } from '@angular/core/testing';
import { MutantDetectorService } from './mutant-detector';

describe('MutantDetectorService', () => {
  let service: MutantDetectorService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MutantDetectorService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('isMutant', () => {
    it('should detect mutant with horizontal sequence', () => {
      const dna = ['AAAATG', 'CAGTTC', 'TTATGT', 'AGAAGG', 'CCGCTA', 'TCACTG'];
      const result = service.isMutant(dna);
      expect(result.isMutant).toBeTrue();
    });

    it('should detect mutant with provided example', () => {
      const dna = ['ATGCGA', 'CAGTGC', 'TTATGT', 'AGAAGG', 'CCCCTA', 'TCACTG'];
      const result = service.isMutant(dna);
      expect(result.isMutant).toBeTrue();
    });

    it('should return false for non-mutant', () => {
      const dna = ['ATGCGA', 'CAGTGC', 'TTATTT', 'AGACGG', 'GCGTCA', 'TCACTG'];
      const result = service.isMutant(dna);
      expect(result.isMutant).toBeFalse();
    });

    it('should detect mutant with vertical sequence', () => {
      const dna = ['ATGCGA', 'AAGTGC', 'ATATGT', 'AGAAGG', 'CCCCTA', 'TCACTG'];
      const result = service.isMutant(dna);
      expect(result.isMutant).toBeTrue();
    });

    it('should detect mutant with diagonal sequence', () => {
      const dna = ['ATGCGA', 'CAATGC', 'TTAAGT', 'AGAAAG', 'CCCATA', 'TCACTG'];
      const result = service.isMutant(dna);
      expect(result.isMutant).toBeTrue();
    });
  });

  describe('validateDna', () => {
    it('should reject empty DNA', () => {
      const result = service.validateDna([]);
      expect(result.valid).toBeFalse();
    });

    it('should reject non-square matrix', () => {
      const result = service.validateDna(['ATCG', 'ATC', 'ATCG', 'ATCG']);
      expect(result.valid).toBeFalse();
    });

    it('should reject invalid characters', () => {
      const result = service.validateDna(['ATCG', 'AXCG', 'ATCG', 'ATCG']);
      expect(result.valid).toBeFalse();
    });

    it('should accept valid 4x4 DNA', () => {
      const result = service.validateDna(['ATCG', 'GCTA', 'CGAT', 'TAGC']);
      expect(result.valid).toBeTrue();
    });
  });

  describe('parseDnaInput', () => {
    it('should parse comma-separated input', () => {
      const result = service.parseDnaInput('ATGCGA,CAGTGC');
      expect(result).toEqual(['ATGCGA', 'CAGTGC']);
    });

    it('should parse newline-separated input', () => {
      const result = service.parseDnaInput('ATGCGA\nCAGTGC');
      expect(result).toEqual(['ATGCGA', 'CAGTGC']);
    });

    it('should normalize to uppercase', () => {
      const result = service.parseDnaInput('atgcga,cagtgc');
      expect(result).toEqual(['ATGCGA', 'CAGTGC']);
    });
  });
});
