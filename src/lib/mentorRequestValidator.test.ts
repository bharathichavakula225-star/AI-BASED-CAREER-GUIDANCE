import { describe, it, expect } from 'vitest';
import { validateMentorRequest } from './mentorRequestValidator';

describe('AI Mentor Request Validation & PII Stripping', () => {
  it('rejects empty or whitespace-only messages', () => {
    expect(validateMentorRequest(null)).toEqual({
      ok: false,
      error: 'Please enter a valid question.',
    });
    expect(validateMentorRequest({ message: '   ' })).toEqual({
      ok: false,
      error: 'Please enter a valid question.',
    });
  });

  it('defaults language to en and accepts te when explicitly specified', () => {
    const en = validateMentorRequest({ message: 'What is MPC?' });
    expect(en.ok).toBe(true);
    if (en.ok) expect(en.language).toBe('en');

    const te = validateMentorRequest({ message: 'MPC గురించి చెప్పండి', language: 'te' });
    expect(te.ok).toBe(true);
    if (te.ok) expect(te.language).toBe('te');
  });

  it('strips all PII fields from studentContext and honors useStudentContext flag', () => {
    const optedOut = validateMentorRequest({
      message: 'Help me choose',
      useStudentContext: false,
      studentContext: {
        email: 'student@example.com',
        displayName: 'Aarav',
        classLevel: '10',
        interests: ['coding'],
      },
    });
    expect(optedOut.ok).toBe(true);
    if (optedOut.ok) {
      expect(optedOut.safeStudentContext).toBeNull();
    }

    const optedIn = validateMentorRequest({
      message: 'How does BiPC differ from MPC?',
      useStudentContext: true,
      studentContext: {
        email: 'student@example.com',
        displayName: 'Aarav',
        guardianContactEmail: 'parent@example.com',
        schoolName: 'ZP High School',
        phone: '9999999999',
        classLevel: '10',
        board: 'TSBIE',
        state: 'Telangana',
        interests: ['biology', 'medicine'],
        favouriteSubjects: ['Biology', 'Chemistry'],
        strengths: ['empathy'],
        topMatchedCareers: ['Healthcare & Medical Sciences'],
        dimensionScores: { logical: 82, interest: 88, hackedField: 999 },
      },
    });

    expect(optedIn.ok).toBe(true);
    if (optedIn.ok && optedIn.safeStudentContext) {
      const serialized = JSON.stringify(optedIn.safeStudentContext);
      expect(serialized).not.toContain('student@example.com');
      expect(serialized).not.toContain('Aarav');
      expect(serialized).not.toContain('parent@example.com');
      expect(serialized).not.toContain('ZP High School');
      expect(serialized).not.toContain('9999999999');
      expect(serialized).not.toContain('hackedField');
      expect(optedIn.safeStudentContext.classLevel).toBe('10');
      expect(optedIn.safeStudentContext.board).toBe('TSBIE');
      expect(optedIn.safeStudentContext.dimensionScores).toEqual({
        logical: 82,
        interest: 88,
      });
    }
  });

  it('keeps at most the last 6 valid chat history items', () => {
    const history = Array.from({ length: 10 }, (_, idx) => ({
      role: idx % 2 === 0 ? 'user' : 'assistant',
      text: `Message ${idx}`,
    }));
    const res = validateMentorRequest({ message: 'Next question', history });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.history).toHaveLength(6);
      expect(res.history[0].text).toBe('Message 4');
    }
  });
});
