import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DnaGrid } from './dna-grid';

describe('DnaGrid', () => {
  let component: DnaGrid;
  let fixture: ComponentFixture<DnaGrid>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DnaGrid],
    }).compileComponents();

    fixture = TestBed.createComponent(DnaGrid);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
