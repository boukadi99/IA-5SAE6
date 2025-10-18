import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CandidatureService } from './candidature.service';
import { Candidature } from '../models/candidature.model';

describe('CandidatureService', () => {
  let service: CandidatureService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [CandidatureService]
    });
    service = TestBed.inject(CandidatureService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should validate allowed file type and size', () => {
    const file = new File(['hello'], 'test.pdf', { type: 'application/pdf' });
    Object.defineProperty(file, 'size', { value: 1024 * 100 });
    expect(service.isAllowedFileType(file)).toBeTrue();
    expect(service.isAllowedFileSize(file)).toBeTrue();
  });

  it('should reject disallowed file type', () => {
    const file = new File(['hello'], 'test.txt', { type: 'text/plain' });
    expect(service.isAllowedFileType(file)).toBeFalse();
  });

  it('should reject too large file', () => {
    const file = new File(['a'.repeat(6 * 1024 * 1024)], 'big.pdf', { type: 'application/pdf' });
    Object.defineProperty(file, 'size', { value: 6 * 1024 * 1024 });
    expect(service.isAllowedFileSize(file)).toBeFalse();
  });

  it('should return false for null/undefined file checks', () => {
    expect(service.isAllowedFileType(null as any)).toBeFalse();
    expect(service.isAllowedFileSize(undefined as any)).toBeFalse();
  });

  it('should throw specific errors for validate missing fields', () => {
    const missingEmail: any = { studentId: 'S1', cv: new File(['x'], 'a.pdf', { type: 'application/pdf' }) };
    expect(() => service.validate(missingEmail)).toThrowError('Email required');

    const missingStudent: any = { email: 'a@b.com', cv: new File(['x'], 'a.pdf', { type: 'application/pdf' }) };
    expect(() => service.validate(missingStudent)).toThrowError('Student ID required');

    const missingCv: any = { email: 'a@b.com', studentId: 'S1' };
    expect(() => service.validate(missingCv)).toThrowError('CV required');
  });

  it('validate should not throw for valid candidature', () => {
    const file = new File(['ok'], 'cv.pdf', { type: 'application/pdf' });
    const valid: Candidature = { email: 'x@y.com', studentId: 'S2', cv: file, stageId: 1, status: 'new' } as any;
    expect(() => service.validate(valid)).not.toThrow();
  });

  it('should throw on invalid candidature during validate', () => {
    const empty: any = {};
    expect(() => service.validate(empty)).toThrow();
  });

  it('should build correct FormData', () => {
    const file = new File(['ok'], 'cv.pdf', { type: 'application/pdf' });
    const c: Candidature = { email: 'a@b.com', studentId: 'S001', cv: file, stageId: 1, status: 'new' } as any;
    const fd = service.buildFormData(c, 42);
    // FormData is difficult to inspect; rely on serialization via entries
    const entries: any[] = [];
    // @ts-ignore
    for (const pair of fd.entries()) { entries.push(pair); }
    expect(entries.find(e => e[0] === 'email')[1]).toBe('a@b.com');
    expect(entries.find(e => e[0] === 'studentId')[1]).toBe('S001');
    expect(entries.find(e => e[0] === 'stageId')[1]).toBe('42');
  });

  it('should POST formData when submitting', () => {
    const file = new File(['ok'], 'cv.pdf', { type: 'application/pdf' });
    const c: Candidature = { email: 'a@b.com', studentId: 'S001', cv: file, stageId: 1, status: 'new' } as any;
    const fd = service.buildFormData(c, 10);
    service.submitApplication(fd).subscribe(resp => {
      expect(resp).toEqual({ success: true });
    });
  const req = httpMock.expectOne('http://localhost:8080/application/addApplication');
    expect(req.request.method).toBe('POST');
    req.flush({ success: true });
  });
});
