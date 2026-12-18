import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db } from '@/src/firebase';
import { handleFirestoreError, OperationType } from '@/src/lib/firestoreError';
import { CAREERS_LIBRARY } from '@/src/data/careersData';
import { EDUCATION_PATHS } from '@/src/data/educationPathsData';
import { getQuestionsByClass } from '@/src/data/assessmentsData';
import { DEFAULT_SCORING_WEIGHTS } from '@/src/lib/scoringEngine';
import type {
  AIUsageRecord,
  AssessmentQuestion,
  AssessmentResultData,
  AuditLogData,
  CareerRecord,
  ClassLevel,
  CounselorFeedbackData,
  EducationPathRecord,
  GuardianConsentData,
  Language,
  RecommendationItem,
  ReportRecord,
  RoadmapRecord,
  SavedCareerData,
  ScoringWeights,
  StudentAnswerAttempt,
  StudentProfileData,
  UserAccountData,
  UserPrivateInfoData,
  UserRole,
} from '@/src/types/career';

const BOOTSTRAP_ADMIN_EMAILS = new Set([
  'bharathichavakula6@gmail.com',
  'bharathichavakula225@gmail.com',
]);

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120) || 'item';
}

function truncateStr(val: string | undefined, max: number): string {
  return (val || '').trim().slice(0, max);
}

function sanitizeStringArray(arr: string[] | undefined, maxItems: number, maxLen = 100): string[] {
  if (!Array.isArray(arr)) return [];
  return arr
    .map((s) => String(s).trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function generateGuardianLinkCode(uid: string): string {
  const clean = uid.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6) || 'STDNT';
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `NAV-${clean}-${suffix}`;
}

export async function logAuditEvent(params: {
  actorUid: string;
  actorRole: UserRole;
  action: string;
  targetCollection: string;
  targetId: string;
  details?: string;
}): Promise<void> {
  const logId = `log_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `audit_logs/${logId}`;
  try {
    await setDoc(doc(db, 'audit_logs', logId), {
      actorUid: params.actorUid,
      actorRole: params.actorRole,
      action: truncateStr(params.action, 100),
      targetCollection: truncateStr(params.targetCollection, 80),
      targetId: truncateStr(params.targetId, 128),
      ...(params.details ? { details: truncateStr(params.details, 400) } : {}),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Audit log write skipped:', err);
  }
}

export async function getUserAccount(uid: string): Promise<UserAccountData | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    return snap.data() as UserAccountData;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createOrUpdateUserAccount(params: {
  uid: string;
  email: string;
  displayName: string;
  roleSelection: 'student' | 'parent' | 'counselor';
  preferredLanguage: Language;
  schoolName?: string;
}): Promise<UserAccountData> {
  const path = `users/${params.uid}`;
  const isBootstrapAdmin = BOOTSTRAP_ADMIN_EMAILS.has(params.email.toLowerCase());

  try {
    const existingSnap = await getDoc(doc(db, 'users', params.uid));
    const safeName = truncateStr(params.displayName, 100) || 'Learner';

    if (!existingSnap.exists()) {
      const assignedRole: UserRole = isBootstrapAdmin
        ? 'admin'
        : params.roleSelection === 'counselor'
          ? 'student'
          : params.roleSelection;

      const userPayload: Record<string, unknown> = {
        uid: params.uid,
        displayName: safeName,
        role: assignedRole,
        ...(params.roleSelection === 'counselor' && !isBootstrapAdmin ? { requestedRole: 'counselor' } : {}),
        preferredLanguage: params.preferredLanguage,
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'users', params.uid), userPayload);

      const privatePayload: UserPrivateInfoData = {
        uid: params.uid,
        email: truncateStr(params.email, 200),
        ...(params.schoolName ? { schoolName: truncateStr(params.schoolName, 150) } : {}),
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'users', params.uid, 'private', 'info'), privatePayload);

      await logAuditEvent({
        actorUid: params.uid,
        actorRole: assignedRole,
        action: 'USER_REGISTERED',
        targetCollection: 'users',
        targetId: params.uid,
        details: params.roleSelection === 'counselor' ? 'Requested counselor verification' : `Registered as ${assignedRole}`,
      });

      return {
        uid: params.uid,
        displayName: safeName,
        role: assignedRole,
        preferredLanguage: params.preferredLanguage,
        active: true,
      };
    } else {
      const existing = existingSnap.data() as UserAccountData;
      const updates: Record<string, unknown> = {
        displayName: safeName,
        preferredLanguage: params.preferredLanguage,
        updatedAt: serverTimestamp(),
      };
      if (params.roleSelection === 'counselor' && existing.role !== 'counselor' && existing.role !== 'admin') {
        updates.requestedRole = 'counselor';
      }
      await updateDoc(doc(db, 'users', params.uid), updates);
      return { ...existing, displayName: safeName, preferredLanguage: params.preferredLanguage };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserLanguage(uid: string, preferredLanguage: Language): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      preferredLanguage,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function getStudentProfile(studentUid: string): Promise<StudentProfileData | null> {
  const path = `student_profiles/${studentUid}`;
  try {
    const snap = await getDoc(doc(db, 'student_profiles', studentUid));
    if (!snap.exists()) return null;
    return snap.data() as StudentProfileData;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveStudentProfile(
  uid: string,
  input: Omit<StudentProfileData, 'userId' | 'createdAt' | 'updatedAt' | 'guardianLinkCode' | 'consentStatus'> & {
    guardianLinkCode?: string;
    consentStatus?: 'pending' | 'verified' | 'withdrawn';
  }
): Promise<StudentProfileData> {
  const path = `student_profiles/${uid}`;
  try {
    const existingSnap = await getDoc(doc(db, 'student_profiles', uid));
    const linkCode = existingSnap.exists()
      ? (existingSnap.data().guardianLinkCode as string) || generateGuardianLinkCode(uid)
      : input.guardianLinkCode || generateGuardianLinkCode(uid);

    const consentStatus = existingSnap.exists()
      ? (existingSnap.data().consentStatus as 'pending' | 'verified' | 'withdrawn') || 'pending'
      : input.consentStatus || 'pending';

    const cleanPayload: Record<string, unknown> = {
      userId: uid,
      displayName: truncateStr(input.displayName, 100),
      classLevel: input.classLevel,
      board: truncateStr(input.board, 80),
      state: truncateStr(input.state, 80),
      district: truncateStr(input.district, 80),
      preferredLanguage: input.preferredLanguage,
      interests: sanitizeStringArray(input.interests, 10),
      favouriteSubjects: sanitizeStringArray(input.favouriteSubjects, 10),
      hobbies: sanitizeStringArray(input.hobbies, 10),
      learningPreferences: sanitizeStringArray(input.learningPreferences, 8),
      strengths: sanitizeStringArray(input.strengths, 10),
      aspirations: truncateStr(input.aspirations, 500),
      guardianLinkCode: linkCode,
      consentStatus,
      updatedAt: serverTimestamp(),
    };

    if (input.schoolName) {
      cleanPayload.schoolName = truncateStr(input.schoolName, 150);
    }

    if (existingSnap.exists()) {
      await updateDoc(doc(db, 'student_profiles', uid), cleanPayload);
    } else {
      cleanPayload.createdAt = serverTimestamp();
      await setDoc(doc(db, 'student_profiles', uid), cleanPayload);
    }

    // Ensure guardian_links lookup doc exists and stays in sync for parent verification
    const linkRef = doc(db, 'guardian_links', linkCode);
    const linkSnap = await getDoc(linkRef);
    const safeLinkDisplayName = truncateStr(input.displayName, 100);
    if (!linkSnap.exists()) {
      await setDoc(linkRef, {
        linkCode,
        studentUid: uid,
        studentDisplayName: safeLinkDisplayName,
        classLevel: input.classLevel,
        createdAt: serverTimestamp(),
      });
    } else if (
      linkSnap.data().studentDisplayName !== safeLinkDisplayName ||
      linkSnap.data().classLevel !== input.classLevel
    ) {
      await updateDoc(linkRef, {
        studentDisplayName: safeLinkDisplayName,
        classLevel: input.classLevel,
      });
    }

    await logAuditEvent({
      actorUid: uid,
      actorRole: 'student',
      action: existingSnap.exists() ? 'STUDENT_PROFILE_UPDATED' : 'STUDENT_PROFILE_CREATED',
      targetCollection: 'student_profiles',
      targetId: uid,
    });

    const refreshed = await getDoc(doc(db, 'student_profiles', uid));
    return refreshed.data() as StudentProfileData;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function linkGuardianByCode(params: {
  linkCode: string;
  guardianUid: string;
  guardianName: string;
  relationship: 'parent' | 'legal_guardian';
}): Promise<{ studentProfile: StudentProfileData; consent: GuardianConsentData }> {
  const cleanCode = params.linkCode.trim().toUpperCase();
  const linkPath = `guardian_links/${cleanCode}`;
  try {
    const linkSnap = await getDoc(doc(db, 'guardian_links', cleanCode));
    if (!linkSnap.exists()) {
      throw new Error('Invalid Guardian Link Code. Please double check the code on your child’s dashboard.');
    }
    const linkData = linkSnap.data() as { studentUid: string; studentDisplayName: string };
    const studentUid = linkData.studentUid;

    await updateDoc(doc(db, 'student_profiles', studentUid), {
      linkedGuardianUid: params.guardianUid,
      consentStatus: 'verified',
      updatedAt: serverTimestamp(),
    });

    const consentId = `${studentUid}_${params.guardianUid}`;
    const consentPayload = {
      studentUid,
      studentDisplayName: truncateStr(linkData.studentDisplayName, 100),
      guardianUid: params.guardianUid,
      guardianName: truncateStr(params.guardianName, 100) || 'Parent / Guardian',
      relationship: params.relationship,
      verificationMethod: 'link_code_and_google_auth' as const,
      consentStatus: 'granted' as const,
      dpdpNoticeVersion: 'DPDP-2026-v1',
      consentScope: ['profile_exploration', 'assessment_scoring', 'ai_mentor_context'],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const existingConsent = await getDoc(doc(db, 'guardian_consents', consentId));
    if (existingConsent.exists()) {
      await updateDoc(doc(db, 'guardian_consents', consentId), {
        consentStatus: 'granted',
        consentScope: consentPayload.consentScope,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'guardian_consents', consentId), consentPayload);
    }

    await logAuditEvent({
      actorUid: params.guardianUid,
      actorRole: 'parent',
      action: 'GUARDIAN_CONSENT_GRANTED',
      targetCollection: 'guardian_consents',
      targetId: consentId,
      details: `Linked to student ${studentUid}`,
    });

    const profileSnap = await getDoc(doc(db, 'student_profiles', studentUid));
    const consentSnap = await getDoc(doc(db, 'guardian_consents', consentId));
    return {
      studentProfile: profileSnap.data() as StudentProfileData,
      consent: { id: consentId, ...(consentSnap.data() as GuardianConsentData) },
    };
  } catch (error) {
    if (error instanceof Error && error.message.includes('Invalid Guardian Link Code')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.WRITE, linkPath);
  }
}

export async function updateGuardianConsentStatus(params: {
  consentId: string;
  studentUid: string;
  guardianUid: string;
  status: 'granted' | 'withdrawn';
}): Promise<void> {
  const path = `guardian_consents/${params.consentId}`;
  try {
    await updateDoc(doc(db, 'guardian_consents', params.consentId), {
      consentStatus: params.status,
      updatedAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'student_profiles', params.studentUid), {
      linkedGuardianUid: params.guardianUid,
      consentStatus: params.status === 'granted' ? 'verified' : 'withdrawn',
      updatedAt: serverTimestamp(),
    });
    await logAuditEvent({
      actorUid: params.guardianUid,
      actorRole: 'parent',
      action: params.status === 'granted' ? 'GUARDIAN_CONSENT_GRANTED' : 'GUARDIAN_CONSENT_WITHDRAWN',
      targetCollection: 'guardian_consents',
      targetId: params.consentId,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function getGuardianConsents(uid: string, role: 'student' | 'parent'): Promise<GuardianConsentData[]> {
  const path = 'guardian_consents';
  try {
    const field = role === 'parent' ? 'guardianUid' : 'studentUid';
    const q = query(collection(db, 'guardian_consents'), where(field, '==', uid), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as GuardianConsentData) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getLinkedStudentsForGuardian(guardianUid: string): Promise<StudentProfileData[]> {
  const path = 'student_profiles';
  try {
    const q = query(
      collection(db, 'student_profiles'),
      where('linkedGuardianUid', '==', guardianUid),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as StudentProfileData);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getAuthorizedStudentsForCounselor(counselorUid: string): Promise<StudentProfileData[]> {
  const path = 'student_profiles';
  try {
    const q = query(
      collection(db, 'student_profiles'),
      where('linkedCounselorUid', '==', counselorUid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as StudentProfileData);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// --- Assessment Attempt Save & Resume ---
export async function getStudentAssessmentAttempt(
  studentUid: string,
  assessmentId: string
): Promise<StudentAnswerAttempt | null> {
  const attemptId = `${studentUid}_${assessmentId}`;
  const path = `student_answers/${attemptId}`;
  try {
    const snap = await getDoc(doc(db, 'student_answers', attemptId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as StudentAnswerAttempt) };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveAssessmentProgress(params: {
  studentUid: string;
  assessmentId: string;
  classLevel: ClassLevel;
  currentQuestionIndex: number;
  answers: Record<string, string>;
  status: 'in_progress' | 'completed';
  authorizedGuardianUid?: string;
  authorizedCounselorUid?: string;
}): Promise<string> {
  const attemptId = `${params.studentUid}_${params.assessmentId}`;
  const path = `student_answers/${attemptId}`;
  try {
    const existingSnap = await getDoc(doc(db, 'student_answers', attemptId));
    const payload: Record<string, unknown> = {
      studentUid: params.studentUid,
      assessmentId: params.assessmentId,
      classLevel: params.classLevel,
      status: params.status,
      currentQuestionIndex: params.currentQuestionIndex,
      answers: params.answers,
      ...(params.authorizedGuardianUid ? { authorizedGuardianUid: params.authorizedGuardianUid } : {}),
      ...(params.authorizedCounselorUid ? { authorizedCounselorUid: params.authorizedCounselorUid } : {}),
      updatedAt: serverTimestamp(),
    };

    if (existingSnap.exists()) {
      await updateDoc(doc(db, 'student_answers', attemptId), payload);
    } else {
      payload.createdAt = serverTimestamp();
      await setDoc(doc(db, 'student_answers', attemptId), payload);
    }
    return attemptId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveAssessmentResultAndRecommendations(params: {
  result: AssessmentResultData;
  recommendations: RecommendationItem[];
  profile: StudentProfileData;
}): Promise<{ resultId: string; reportId: string }> {
  const resultId = `${params.result.studentUid}_${params.result.assessmentId}_latest`;
  const reportId = `${params.result.studentUid}_report_latest`;
  try {
    const batch = writeBatch(db);
    const linkFields = {
      ...(params.profile.linkedGuardianUid ? { authorizedGuardianUid: params.profile.linkedGuardianUid } : {}),
      ...(params.profile.linkedCounselorUid ? { authorizedCounselorUid: params.profile.linkedCounselorUid } : {}),
    };

    const resRef = doc(db, 'assessment_results', resultId);
    const existingRes = await getDoc(resRef);
    batch.set(resRef, {
      studentUid: params.result.studentUid,
      ...linkFields,
      assessmentId: params.result.assessmentId,
      classLevel: params.result.classLevel,
      dimensionScores: params.result.dimensionScores,
      overallCoverage: params.result.overallCoverage,
      confidenceLevel: params.result.confidenceLevel,
      limitationsNote: truncateStr(params.result.limitationsNote, 600),
      createdAt: existingRes.exists() ? existingRes.data().createdAt : serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const topRecs = params.recommendations.slice(0, 6);
    for (const rec of topRecs) {
      const recId = sanitizeId(`${params.result.studentUid}_${rec.careerId}`);
      batch.set(doc(db, 'recommendations', recId), {
        studentUid: params.result.studentUid,
        ...linkFields,
        resultId,
        careerId: rec.careerId,
        matchScore: rec.matchScore,
        confidence: rec.confidence,
        coverage: rec.coverage,
        contributingFactors: sanitizeStringArray(rec.contributingFactors, 8, 120),
        limitations: truncateStr(rec.limitations, 500),
        createdAt: serverTimestamp(),
      });
    }

    const reportRef = doc(db, 'reports', reportId);
    batch.set(reportRef, {
      studentUid: params.result.studentUid,
      ...linkFields,
      resultId,
      title: `Class ${params.profile.classLevel} Career Exploration Report`,
      exploratoryDisclaimer:
        'Exploratory report only. Not a definitive career decision or future prediction. Review with parents, teachers, and counselors.',
      summaryData: {
        classLevel: params.profile.classLevel,
        board: params.profile.board,
        state: params.profile.state,
        overallCoverage: params.result.overallCoverage,
        confidenceLevel: params.result.confidenceLevel,
        dimensionScores: params.result.dimensionScores,
        topCareerTitles: topRecs.slice(0, 3).map((r) => r.career?.titleEn || r.careerId),
        nextSteps: [
          'Compare Class 10 stream pathways side by side',
          'Explore at least 2 careers outside top matches',
          'Discuss findings with parents and school counselor',
        ],
      },
      createdAt: serverTimestamp(),
    });

    await batch.commit();

    await logAuditEvent({
      actorUid: params.result.studentUid,
      actorRole: 'student',
      action: 'ASSESSMENT_COMPLETED',
      targetCollection: 'assessment_results',
      targetId: resultId,
    });

    return { resultId, reportId };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `assessment_results/${resultId}`);
  }
}

export async function getLatestAssessmentResult(
  studentUid: string,
  classLevel: ClassLevel,
  viewerRole: 'student' | 'parent' | 'counselor' | 'admin' = 'student'
): Promise<AssessmentResultData | null> {
  const assessmentId = classLevel === '9' ? 'class9_exploratory_v1' : 'class10_exploratory_v1';
  const resultId = `${studentUid}_${assessmentId}_latest`;
  const currentUid = auth.currentUser?.uid;
  try {
    if (viewerRole === 'student' || viewerRole === 'admin' || currentUid === studentUid) {
      const snap = await getDoc(doc(db, 'assessment_results', resultId));
      if (snap.exists()) {
        return { id: snap.id, ...(snap.data() as AssessmentResultData) };
      }
      const q = query(collection(db, 'assessment_results'), where('studentUid', '==', studentUid), limit(5));
      const listSnap = await getDocs(q);
      if (listSnap.empty) return null;
      const first = listSnap.docs[0];
      return { id: first.id, ...(first.data() as AssessmentResultData) };
    }

    if (!currentUid) return null;
    const accessField = viewerRole === 'parent' ? 'authorizedGuardianUid' : 'authorizedCounselorUid';
    const q = query(
      collection(db, 'assessment_results'),
      where('studentUid', '==', studentUid),
      where(accessField, '==', currentUid),
      limit(5)
    );
    const listSnap = await getDocs(q);
    if (listSnap.empty) return null;
    const preferred = listSnap.docs.find((d) => d.id === resultId) || listSnap.docs[0];
    return { id: preferred.id, ...(preferred.data() as AssessmentResultData) };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `assessment_results/${resultId}`);
  }
}

export async function getStudentAssessmentHistory(studentUid: string): Promise<AssessmentResultData[]> {
  try {
    const q = query(collection(db, 'assessment_results'), where('studentUid', '==', studentUid), limit(20));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as AssessmentResultData) }));
    return items.sort((a, b) => {
      const aSec = (a.updatedAt as { seconds?: number } | undefined)?.seconds ?? 0;
      const bSec = (b.updatedAt as { seconds?: number } | undefined)?.seconds ?? 0;
      return bSec - aSec;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'assessment_results');
  }
}

// --- Saved Careers ---
export async function getSavedCareers(studentUid: string): Promise<SavedCareerData[]> {
  try {
    const q = query(collection(db, 'saved_careers'), where('studentUid', '==', studentUid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as SavedCareerData) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'saved_careers');
  }
}

export async function toggleSavedCareer(studentUid: string, careerId: string, currentlySaved: boolean): Promise<void> {
  const savedId = sanitizeId(`${studentUid}_${careerId}`);
  const path = `saved_careers/${savedId}`;
  try {
    if (currentlySaved) {
      await deleteDoc(doc(db, 'saved_careers', savedId));
    } else {
      await setDoc(doc(db, 'saved_careers', savedId), {
        studentUid,
        careerId,
        notes: '',
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Roadmaps ---
export async function getStudentRoadmaps(
  studentUid: string,
  viewerRole: 'student' | 'parent' | 'counselor' | 'admin' = 'student'
): Promise<RoadmapRecord[]> {
  const currentUid = auth.currentUser?.uid;
  try {
    const constraints = [where('studentUid', '==', studentUid)];
    if (viewerRole === 'parent' && currentUid && currentUid !== studentUid) {
      constraints.push(where('authorizedGuardianUid', '==', currentUid));
    } else if (viewerRole === 'counselor' && currentUid && currentUid !== studentUid) {
      constraints.push(where('authorizedCounselorUid', '==', currentUid));
    }
    const q = query(collection(db, 'roadmaps'), ...constraints, limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as RoadmapRecord) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'roadmaps');
  }
}

export async function saveStudentRoadmap(roadmap: RoadmapRecord, profile?: StudentProfileData | null): Promise<string> {
  const roadmapId = sanitizeId(roadmap.id || `${roadmap.studentUid}_${roadmap.careerId}`);
  const path = `roadmaps/${roadmapId}`;
  try {
    const existingSnap = await getDoc(doc(db, 'roadmaps', roadmapId));
    const linkFields = {
      ...(profile?.linkedGuardianUid ? { authorizedGuardianUid: profile.linkedGuardianUid } : {}),
      ...(profile?.linkedCounselorUid ? { authorizedCounselorUid: profile.linkedCounselorUid } : {}),
    };
    const payload = {
      studentUid: roadmap.studentUid,
      ...linkFields,
      careerId: roadmap.careerId,
      title: truncateStr(roadmap.title, 160),
      stages: roadmap.stages.slice(0, 8),
      alternateRoutes: sanitizeStringArray(roadmap.alternateRoutes, 5, 200),
      updatedAt: serverTimestamp(),
    };
    if (existingSnap.exists()) {
      await updateDoc(doc(db, 'roadmaps', roadmapId), payload);
    } else {
      await setDoc(doc(db, 'roadmaps', roadmapId), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
    return roadmapId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Counselor Feedback ---
export async function getCounselorFeedbackForStudent(
  studentUid: string,
  viewerRole: 'student' | 'parent' | 'counselor' | 'admin' = 'student'
): Promise<CounselorFeedbackData[]> {
  const currentUid = auth.currentUser?.uid;
  try {
    const constraints = [where('studentUid', '==', studentUid)];
    if (viewerRole === 'parent' && currentUid && currentUid !== studentUid) {
      constraints.push(where('authorizedGuardianUid', '==', currentUid));
    } else if (viewerRole === 'counselor' && currentUid && currentUid !== studentUid) {
      constraints.push(where('counselorUid', '==', currentUid));
    }
    const q = query(collection(db, 'counselor_feedback'), ...constraints, limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as CounselorFeedbackData) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'counselor_feedback');
  }
}

export async function addCounselorFeedback(params: {
  studentUid: string;
  authorizedGuardianUid?: string;
  counselorUid: string;
  counselorName: string;
  feedbackText: string;
  recommendedNextSteps: string[];
}): Promise<void> {
  const fbId = sanitizeId(`fb_${params.studentUid}_${Date.now()}`);
  const path = `counselor_feedback/${fbId}`;
  try {
    await setDoc(doc(db, 'counselor_feedback', fbId), {
      studentUid: params.studentUid,
      ...(params.authorizedGuardianUid ? { authorizedGuardianUid: params.authorizedGuardianUid } : {}),
      counselorUid: params.counselorUid,
      counselorName: truncateStr(params.counselorName, 100),
      feedbackText: truncateStr(params.feedbackText, 1500),
      recommendedNextSteps: sanitizeStringArray(params.recommendedNextSteps, 6, 120),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await logAuditEvent({
      actorUid: params.counselorUid,
      actorRole: 'counselor',
      action: 'COUNSELOR_FEEDBACK_ADDED',
      targetCollection: 'counselor_feedback',
      targetId: fbId,
      details: `Added feedback for student ${params.studentUid}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// --- Reference Catalogs (Firestore Overrides + Curated Defaults) ---
export async function getScoringWeights(): Promise<ScoringWeights> {
  try {
    const snap = await getDoc(doc(db, 'scoring_config', 'default'));
    if (snap.exists()) {
      return snap.data() as ScoringWeights;
    }
    return DEFAULT_SCORING_WEIGHTS;
  } catch {
    return DEFAULT_SCORING_WEIGHTS;
  }
}

export async function updateScoringWeights(weights: ScoringWeights, adminUid: string): Promise<void> {
  const path = 'scoring_config/default';
  try {
    await setDoc(doc(db, 'scoring_config', 'default'), {
      interestWeight: Number(weights.interestWeight),
      aptitudeWeight: Number(weights.aptitudeWeight),
      subjectPreferenceWeight: Number(weights.subjectPreferenceWeight),
      skillsPreferencesWeight: Number(weights.skillsPreferencesWeight),
      updatedBy: adminUid,
      updatedAt: serverTimestamp(),
    });
    await logAuditEvent({
      actorUid: adminUid,
      actorRole: 'admin',
      action: 'SCORING_WEIGHTS_UPDATED',
      targetCollection: 'scoring_config',
      targetId: 'default',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadCareersCatalog(): Promise<CareerRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'careers'), limit(100)));
    if (snap.empty) return CAREERS_LIBRARY;
    const firestoreMap = new Map<string, CareerRecord>();
    for (const c of CAREERS_LIBRARY) firestoreMap.set(c.id, c);
    for (const d of snap.docs) {
      const data = d.data() as CareerRecord;
      firestoreMap.set(d.id, { ...data, id: d.id });
    }
    return Array.from(firestoreMap.values());
  } catch {
    return CAREERS_LIBRARY;
  }
}

export async function upsertCareerRecord(career: CareerRecord, adminUid: string): Promise<void> {
  const careerId = sanitizeId(career.id);
  const path = `careers/${careerId}`;
  try {
    await setDoc(doc(db, 'careers', careerId), {
      ...career,
      id: careerId,
      updatedAt: serverTimestamp(),
    });
    await logAuditEvent({
      actorUid: adminUid,
      actorRole: 'admin',
      action: 'CAREER_RECORD_SAVED',
      targetCollection: 'careers',
      targetId: careerId,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCareerOverride(careerId: string, adminUid: string): Promise<void> {
  const path = `careers/${careerId}`;
  try {
    await deleteDoc(doc(db, 'careers', careerId));
    await logAuditEvent({
      actorUid: adminUid,
      actorRole: 'admin',
      action: 'CAREER_RECORD_DELETED',
      targetCollection: 'careers',
      targetId: careerId,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadQuestionsForClass(classLevel: ClassLevel): Promise<AssessmentQuestion[]> {
  const defaults = getQuestionsByClass(classLevel);
  if (!auth.currentUser) {
    return defaults;
  }
  try {
    const q = query(collection(db, 'questions'), where('classLevel', '==', classLevel), limit(100));
    const snap = await getDocs(q);
    if (snap.empty) return defaults;
    const map = new Map<string, AssessmentQuestion>();
    for (const item of defaults) map.set(item.id, item);
    for (const d of snap.docs) {
      const qData = d.data() as AssessmentQuestion;
      map.set(d.id, { ...qData, id: d.id });
    }
    return Array.from(map.values()).sort((a, b) => a.orderIndex - b.orderIndex);
  } catch {
    return defaults;
  }
}

export async function upsertQuestionRecord(question: AssessmentQuestion, adminUid: string): Promise<void> {
  const qId = sanitizeId(question.id);
  const path = `questions/${qId}`;
  try {
    await setDoc(doc(db, 'questions', qId), {
      ...question,
      id: qId,
      updatedAt: serverTimestamp(),
    });
    await logAuditEvent({
      actorUid: adminUid,
      actorRole: 'admin',
      action: 'QUESTION_UPDATED',
      targetCollection: 'questions',
      targetId: qId,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadEducationPaths(): Promise<EducationPathRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'education_paths'), limit(30)));
    if (snap.empty) return EDUCATION_PATHS;
    const map = new Map<string, EducationPathRecord>();
    for (const p of EDUCATION_PATHS) map.set(p.id, p);
    for (const d of snap.docs) {
      const pData = d.data() as EducationPathRecord;
      map.set(d.id, { ...pData, id: d.id });
    }
    return Array.from(map.values());
  } catch {
    return EDUCATION_PATHS;
  }
}

export async function upsertEducationPath(pathItem: EducationPathRecord, adminUid: string): Promise<void> {
  const id = sanitizeId(pathItem.id);
  const path = `education_paths/${id}`;
  try {
    await setDoc(doc(db, 'education_paths', id), {
      ...pathItem,
      id,
      updatedAt: serverTimestamp(),
    });
    await logAuditEvent({
      actorUid: adminUid,
      actorRole: 'admin',
      action: 'EDUCATION_PATH_UPDATED',
      targetCollection: 'education_paths',
      targetId: id,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Admin Queries ---
export async function adminFetchAllUsers(): Promise<UserAccountData[]> {
  try {
    const snap = await getDocs(query(collection(db, 'users'), limit(100)));
    return snap.docs.map((d) => d.data() as UserAccountData);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function adminUpdateUserRole(targetUid: string, newRole: UserRole, active: boolean, adminUid: string): Promise<void> {
  const path = `users/${targetUid}`;
  try {
    await updateDoc(doc(db, 'users', targetUid), {
      role: newRole,
      active,
      updatedAt: serverTimestamp(),
    });
    await logAuditEvent({
      actorUid: adminUid,
      actorRole: 'admin',
      action: 'USER_ROLE_UPDATED',
      targetCollection: 'users',
      targetId: targetUid,
      details: `Set role=${newRole}, active=${active}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminFetchStudentProfiles(): Promise<StudentProfileData[]> {
  try {
    const snap = await getDocs(query(collection(db, 'student_profiles'), limit(100)));
    return snap.docs.map((d) => d.data() as StudentProfileData);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'student_profiles');
  }
}

export async function syncStudentAccessLinks(params: {
  studentUid: string;
  authorizedGuardianUid?: string;
  authorizedCounselorUid?: string;
}): Promise<void> {
  const { studentUid, authorizedGuardianUid, authorizedCounselorUid } = params;
  if (!authorizedGuardianUid && !authorizedCounselorUid) return;

  const targetCollections = [
    'student_answers',
    'assessment_results',
    'recommendations',
    'roadmaps',
    'reports',
  ] as const;

  const batch = writeBatch(db);
  let updatesCount = 0;

  for (const colName of targetCollections) {
    try {
      const snap = await getDocs(
        query(collection(db, colName), where('studentUid', '==', studentUid), limit(25))
      );
      for (const d of snap.docs) {
        const data = d.data() as Record<string, unknown>;
        const patch: Record<string, unknown> = {};
        if (
          authorizedGuardianUid !== undefined &&
          data.authorizedGuardianUid !== authorizedGuardianUid
        ) {
          patch.authorizedGuardianUid = authorizedGuardianUid;
        }
        if (
          authorizedCounselorUid !== undefined &&
          data.authorizedCounselorUid !== authorizedCounselorUid
        ) {
          patch.authorizedCounselorUid = authorizedCounselorUid;
        }
        if (Object.keys(patch).length > 0) {
          if (colName !== 'recommendations' && colName !== 'reports') {
            patch.updatedAt = serverTimestamp();
          }
          batch.update(d.ref, patch);
          updatesCount += 1;
        }
      }
    } catch {
      // Skip collection if viewer permissions prohibit syncing it directly
    }
  }

  if (updatesCount > 0) {
    await batch.commit();
  }
}

export async function adminAssignCounselorToStudent(studentUid: string, counselorUid: string, adminUid: string): Promise<void> {
  const path = `student_profiles/${studentUid}`;
  try {
    await updateDoc(doc(db, 'student_profiles', studentUid), {
      linkedCounselorUid: counselorUid,
      updatedAt: serverTimestamp(),
    });
    await syncStudentAccessLinks({
      studentUid,
      authorizedCounselorUid: counselorUid,
    });
    await logAuditEvent({
      actorUid: adminUid,
      actorRole: 'admin',
      action: 'COUNSELOR_ASSIGNED',
      targetCollection: 'student_profiles',
      targetId: studentUid,
      details: counselorUid ? `Assigned counselor ${counselorUid}` : 'Unassigned counselor',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminFetchConsents(): Promise<GuardianConsentData[]> {
  try {
    const snap = await getDocs(query(collection(db, 'guardian_consents'), limit(100)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as GuardianConsentData) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'guardian_consents');
  }
}

export async function adminFetchAssessmentResults(): Promise<AssessmentResultData[]> {
  try {
    const snap = await getDocs(query(collection(db, 'assessment_results'), limit(100)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as AssessmentResultData) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'assessment_results');
  }
}

export async function adminFetchAuditLogs(): Promise<AuditLogData[]> {
  try {
    const snap = await getDocs(query(collection(db, 'audit_logs'), orderBy('createdAt', 'desc'), limit(60)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as AuditLogData) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'audit_logs');
  }
}

export async function recordAiUsage(params: Omit<AIUsageRecord, 'id' | 'createdAt'>): Promise<void> {
  const usageId = sanitizeId(`ai_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);
  try {
    await setDoc(doc(db, 'ai_usage', usageId), {
      userUid: params.userUid,
      serviceType: params.serviceType,
      language: params.language,
      model: truncateStr(params.model, 80) || 'gemini-4-hydrogen',
      promptChars: Math.max(0, Math.round(params.promptChars || 0)),
      responseChars: Math.max(0, Math.round(params.responseChars || 0)),
      latencyMs: Math.max(0, Math.round(params.latencyMs || 0)),
      cached: Boolean(params.cached),
      status: params.status,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('AI usage telemetry write skipped:', err);
  }
}

export async function adminFetchAiUsageRecords(): Promise<AIUsageRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'ai_usage'), orderBy('createdAt', 'desc'), limit(100)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as AIUsageRecord) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'ai_usage');
  }
}

// --- DPDP Data Minimization & Deletion Workflow ---
export async function deleteStudentPersonalData(studentUid: string): Promise<void> {
  const path = `student_profiles/${studentUid}`;
  try {
    const profileSnap = await getDoc(doc(db, 'student_profiles', studentUid));
    if (profileSnap.exists()) {
      const linkCode = profileSnap.data().guardianLinkCode as string | undefined;
      if (linkCode) {
        await deleteDoc(doc(db, 'guardian_links', linkCode)).catch(() => {});
      }
    }

    const colNames = [
      'student_answers',
      'assessment_results',
      'recommendations',
      'saved_careers',
      'roadmaps',
      'reports',
      'guardian_consents',
      'counselor_feedback',
    ];

    for (const colName of colNames) {
      const q = query(collection(db, colName), where('studentUid', '==', studentUid), limit(50));
      const snap = await getDocs(q);
      for (const d of snap.docs) {
        await deleteDoc(d.ref);
      }
    }

    await deleteDoc(doc(db, 'student_profiles', studentUid)).catch(() => {});
    await deleteDoc(doc(db, 'users', studentUid, 'private', 'info')).catch(() => {});

    await logAuditEvent({
      actorUid: studentUid,
      actorRole: 'student',
      action: 'DPDP_PERSONAL_DATA_DELETED',
      targetCollection: 'student_profiles',
      targetId: studentUid,
      details: 'User initiated personal data deletion workflow',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Canonical Phase 4 API aliases (delegating without duplicating logic)
export const createStudentProfile = saveStudentProfile;
export const updateStudentProfile = saveStudentProfile;
export const saveAssessmentResult = saveAssessmentResultAndRecommendations;
export const getAssessmentResults = getStudentAssessmentHistory;
export const getParentLinkedStudents = getLinkedStudentsForGuardian;
export const getCounselorAssignedStudents = getAuthorizedStudentsForCounselor;

export async function saveCareerRecommendation(studentUid: string, careerId: string): Promise<void> {
  return toggleSavedCareer(studentUid, careerId, false);
}

export async function saveCareerReport(params: {
  report: ReportRecord;
  profile?: StudentProfileData | null;
}): Promise<string> {
  const reportId = sanitizeId(params.report.id || `${params.report.studentUid}_report_latest`);
  const path = `reports/${reportId}`;
  try {
    await setDoc(doc(db, 'reports', reportId), {
      studentUid: params.report.studentUid,
      ...(params.profile?.linkedGuardianUid ? { authorizedGuardianUid: params.profile.linkedGuardianUid } : {}),
      ...(params.profile?.linkedCounselorUid ? { authorizedCounselorUid: params.profile.linkedCounselorUid } : {}),
      resultId: params.report.resultId,
      title: truncateStr(params.report.title, 160),
      exploratoryDisclaimer: truncateStr(params.report.exploratoryDisclaimer, 500),
      summaryData: params.report.summaryData,
      createdAt: serverTimestamp(),
    });
    return reportId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

