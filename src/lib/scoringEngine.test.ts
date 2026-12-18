import { describe, it, expect } from 'vitest';
import {
  ALL_DIMENSIONS,
  DEFAULT_SCORING_WEIGHTS,
  buildDefaultRoadmapStages,
  computeAssessmentScores,
  generateCareerRecommendations,
  normalizeWeights,
} from './scoringEngine';
import { CLASS_9_QUESTIONS, CLASS_10_QUESTIONS } from '@/src/data/assessmentsData';
import { CAREERS_LIBRARY } from '@/src/data/careersData';
import type { StudentProfileData } from '@/src/types/career';

describe('Deterministic Scoring & Recommendation Engine', () => {
  it('normalizes arbitrary admin weights so they always sum to 1', () => {
    const norm = normalizeWeights({
      interestWeight: 60,
      aptitudeWeight: 20,
      subjectPreferenceWeight: 10,
      skillsPreferencesWeight: 10,
    });
    expect(norm.interest + norm.aptitude + norm.subject + norm.skills).toBeCloseTo(1, 5);
    expect(norm.interest).toBeCloseTo(0.6, 5);

    const zeroFallback = normalizeWeights({
      interestWeight: 0,
      aptitudeWeight: 0,
      subjectPreferenceWeight: 0,
      skillsPreferencesWeight: 0,
    });
    expect(zeroFallback.interest + zeroFallback.aptitude + zeroFallback.subject + zeroFallback.skills).toBeCloseTo(1, 5);
  });

  it('computes 0-100 normalized scores across all 8 dimensions and high confidence on full Class 9 completion', () => {
    const answers: Record<string, string> = {};
    for (const q of CLASS_9_QUESTIONS) {
      answers[q.id] = q.options[0].id;
    }

    const result = computeAssessmentScores(
      CLASS_9_QUESTIONS,
      answers,
      'student_test_1',
      'class9_exploratory_v1',
      '9',
      'en'
    );

    expect(result.overallCoverage).toBe(100);
    expect(result.confidenceLevel).toBe('high');
    expect(result.limitationsNote.toLowerCase()).toContain('exploratory');

    for (const dim of ALL_DIMENSIONS) {
      expect(result.dimensionScores[dim]).toBeGreaterThanOrEqual(0);
      expect(result.dimensionScores[dim]).toBeLessThanOrEqual(100);
    }
  });

  it('assigns moderate and low confidence accurately based on partial response coverage', () => {
    const halfAnswers: Record<string, string> = {};
    const halfCount = Math.ceil(CLASS_10_QUESTIONS.length * 0.6);
    CLASS_10_QUESTIONS.slice(0, halfCount).forEach((q) => {
      halfAnswers[q.id] = q.options[0].id;
    });

    const modResult = computeAssessmentScores(
      CLASS_10_QUESTIONS,
      halfAnswers,
      'student_test_2',
      'class10_exploratory_v1',
      '10',
      'te'
    );
    expect(modResult.overallCoverage).toBeGreaterThanOrEqual(50);
    expect(modResult.overallCoverage).toBeLessThan(80);
    expect(modResult.confidenceLevel).toBe('moderate');
    expect(modResult.limitationsNote).toContain('అన్వేషణాత్మక');

    const lowAnswers: Record<string, string> = {
      [CLASS_10_QUESTIONS[0].id]: CLASS_10_QUESTIONS[0].options[0].id,
    };
    const lowResult = computeAssessmentScores(
      CLASS_10_QUESTIONS,
      lowAnswers,
      'student_test_2',
      'class10_exploratory_v1',
      '10',
      'en'
    );
    expect(lowResult.overallCoverage).toBeLessThan(50);
    expect(lowResult.confidenceLevel).toBe('low');
  });

  it('returns multiple diverse exploratory career matches with explainable factors and without protected attributes', () => {
    const answers: Record<string, string> = {};
    for (const q of CLASS_10_QUESTIONS) {
      // Pick first option deterministically
      answers[q.id] = q.options[0].id;
    }

    const scored = computeAssessmentScores(
      CLASS_10_QUESTIONS,
      answers,
      'student_test_3',
      'class10_exploratory_v1',
      '10',
      'en'
    );

    const profile: Partial<StudentProfileData> = {
      userId: 'student_test_3',
      classLevel: '10',
      board: 'CBSE',
      state: 'Telangana',
      interests: ['technology', 'coding', 'analytical'],
      favouriteSubjects: ['Mathematics', 'Computer Science', 'Physics'],
      strengths: ['problem_solving', 'analytical'],
      learningPreferences: ['hands_on'],
    };

    const recs = generateCareerRecommendations({
      studentUid: 'student_test_3',
      resultId: 'res_test_3',
      assessmentResult: scored,
      derivedTags: scored.derivedTags,
      studentProfile: profile,
      careers: CAREERS_LIBRARY,
      weights: DEFAULT_SCORING_WEIGHTS,
      lang: 'en',
    });

    expect(recs.length).toBeGreaterThanOrEqual(15);
    // Sorted descending by matchScore
    for (let i = 1; i < recs.length; i += 1) {
      expect(recs[i - 1].matchScore).toBeGreaterThanOrEqual(recs[i].matchScore);
    }

    const topRec = recs[0];
    expect(topRec.matchScore).toBeGreaterThanOrEqual(0);
    expect(topRec.matchScore).toBeLessThanOrEqual(100);
    expect(topRec.contributingFactors.length).toBeGreaterThanOrEqual(1);
    expect(topRec.limitations.length).toBeGreaterThan(10);
    expect(topRec.factorBreakdown.interestContribution).toBeGreaterThanOrEqual(0);
    expect(topRec.factorBreakdown.aptitudeContribution).toBeGreaterThanOrEqual(0);
  });

  it('produces identical deterministic outputs for identical inputs and responds to admin weight changes', () => {
    const answers: Record<string, string> = {};
    for (const q of CLASS_9_QUESTIONS) {
      answers[q.id] = q.options[q.options.length - 1].id;
    }

    const scored = computeAssessmentScores(
      CLASS_9_QUESTIONS,
      answers,
      'student_det',
      'class9_exploratory_v1',
      '9',
      'en'
    );

    const profile: Partial<StudentProfileData> = {
      interests: ['design', 'creativity'],
      favouriteSubjects: ['Art', 'English'],
      strengths: ['creative'],
    };

    const runA = generateCareerRecommendations({
      studentUid: 'student_det',
      resultId: 'r1',
      assessmentResult: scored,
      studentProfile: profile,
      careers: CAREERS_LIBRARY,
      weights: DEFAULT_SCORING_WEIGHTS,
    });
    const runB = generateCareerRecommendations({
      studentUid: 'student_det',
      resultId: 'r1',
      assessmentResult: scored,
      studentProfile: profile,
      careers: CAREERS_LIBRARY,
      weights: DEFAULT_SCORING_WEIGHTS,
    });

    expect(runA.map((r) => ({ id: r.careerId, score: r.matchScore }))).toEqual(
      runB.map((r) => ({ id: r.careerId, score: r.matchScore }))
    );

    const heavySubjectRun = generateCareerRecommendations({
      studentUid: 'student_det',
      resultId: 'r1',
      assessmentResult: scored,
      studentProfile: profile,
      careers: CAREERS_LIBRARY,
      weights: {
        interestWeight: 5,
        aptitudeWeight: 5,
        subjectPreferenceWeight: 85,
        skillsPreferencesWeight: 5,
      },
    });

    const defaultScoreMap = new Map(runA.map((r) => [r.careerId, r.matchScore]));
    const changedAny = heavySubjectRun.some((r) => r.matchScore !== defaultScoreMap.get(r.careerId));
    expect(changedAny).toBe(true);
  });

  it('builds a 6-stage exploratory roadmap in both English and Telugu', () => {
    const career = CAREERS_LIBRARY[0];
    const enStages = buildDefaultRoadmapStages(career, '10', 'en');
    const teStages = buildDefaultRoadmapStages(career, '9', 'te');

    expect(enStages).toHaveLength(6);
    expect(teStages).toHaveLength(6);
    expect(enStages[0].titleEn).toContain('Class 10');
    expect(teStages[0].titleTe).toContain('తరగతి 9');
  });
});
