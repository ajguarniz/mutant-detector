import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DnaResult } from './dna-result';

describe('DnaResult', () => {
  let component: DnaResult;
  let fixture: ComponentFixture<DnaResult>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DnaResult],
    }).compileComponents();

    fixture = TestBed.createComponent(DnaResult);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
