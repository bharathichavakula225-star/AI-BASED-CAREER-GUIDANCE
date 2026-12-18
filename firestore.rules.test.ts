import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Structural & Invariant Verification Suite for Firestore Security Rules.
 * Verifies that all collections from firebase-blueprint.json and all Dirty Dozen
 * protections from security_spec.md are enforced in firestore.rules.
 */
describe('Firestore Security Rules Structural Invariants', () => {
  const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
  const blueprintPath = path.resolve(process.cwd(), 'firebase-blueprint.json');
  const rulesContent = fs.readFileSync(rulesPath, 'utf-8');
  const blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf-8'));

  it('starts with rules_version = 2 and global default-deny catch-all', () => {
    expect(rulesContent).toContain("rules_version = '2';");
    expect(rulesContent).toContain('match /{document=**} {\n      allow read, write: if false;\n    }');
  });

  it('enforces email_verified == true in isSignedIn and admin bootstrap checks', () => {
    expect(rulesContent).toContain('request.auth.token.email_verified == true');
  });

  it('defines match blocks for every collection in firebase-blueprint.json', () => {
    const collectionPaths = Object.keys(blueprint.firestore || {});
    for (const colPath of collectionPaths) {
      // Extract root collection name
      const rootName = colPath.split('/')[1];
      expect(rulesContent).toContain(`match /${rootName}/`);
    }
  });

  it('blocks self-privilege escalation on user creation and updates', () => {
    expect(rulesContent).toContain("incoming().role in ['student', 'parent']");
    expect(rulesContent).toContain('incoming().role == existing().role');
  });

  it('isolates user PII under /users/{userId}/private/info restricted to owner or admin', () => {
    expect(rulesContent).toContain('match /private/info');
    expect(rulesContent).toContain('allow get: if isValidId(userId) && (isOwner(userId) || isAdmin());');
  });

  it('makes audit_logs append-only (no updates or deletes)', () => {
    const auditSection = rulesContent.slice(rulesContent.indexOf('match /audit_logs/'));
    expect(auditSection).toContain('allow update, delete: if false;');
  });

  it('enforces ID regex hardening and request.time timestamp integrity', () => {
    expect(rulesContent).toContain("id.matches('^[a-zA-Z0-9_\\\\-]+$')");
    expect(rulesContent).toContain('request.time');
  });

  it('guards optional linkedGuardianUid and linkedCounselorUid fields against undefined rule errors', () => {
    expect(rulesContent).toContain("'linkedGuardianUid' in get(");
    expect(rulesContent).toContain("!('linkedGuardianUid' in existing())");
  });

  it('allows verified student owners to retake assessments and overwrite their own latest recommendations and reports', () => {
    expect(rulesContent).not.toContain("existing().status != 'completed'");
    expect(rulesContent).toContain('match /recommendations/{recId}');
    expect(rulesContent).toContain('match /reports/{reportId}');
    expect(rulesContent).toContain('bharathichavakula6@gmail.com');
    expect(rulesContent).toContain('(incoming().createdAt == request.time || incoming().createdAt == existing().createdAt)');
  });

  it('guards resource == null on owner-prefixed student document gets and protects health ping', () => {
    expect(rulesContent).toContain('match /test/connection {\n      allow get: if true;\n    }');
    expect(rulesContent).toContain("(resource == null && isSignedIn() && attemptId.matches('^' + request.auth.uid + '_.*'))");
    expect(rulesContent).toContain("(resource == null && isSignedIn() && resultId.matches('^' + request.auth.uid + '_.*'))");
    expect(rulesContent).toContain("(resource == null && isSignedIn() && roadmapId.matches('^' + request.auth.uid + '_.*'))");
    expect(rulesContent).toContain("(resource == null && isSignedIn() && consentId.matches('.*_' + request.auth.uid + '$'))");
  });

  it('makes ai_usage append-only and isolates reads to owner or admin', () => {
    const aiUsageIdx = rulesContent.indexOf('match /ai_usage/');
    const aiUsageSection = rulesContent.slice(aiUsageIdx);
    expect(aiUsageSection).toContain('allow get: if isValidId(usageId) && resource != null && (isAdmin() || isOwner(existing().userUid));');
    expect(aiUsageSection).toContain('allow list: if isAdmin() || (isSignedIn() && resource.data.userUid == request.auth.uid);');
    expect(aiUsageSection).toContain('allow update, delete: if false;');
  });

  it('restricts counselor_feedback creation to active verified counselors assigned to the student', () => {
    const fbIdx = rulesContent.indexOf('match /counselor_feedback/');
    const fbSection = rulesContent.slice(fbIdx, rulesContent.indexOf('match /audit_logs/'));
    expect(fbSection).toContain('isCounselor()');
    expect(fbSection).toContain('canAccessStudent(incoming().studentUid)');
    expect(fbSection).toContain("incoming().diff(existing()).affectedKeys().hasOnly(['feedbackText', 'recommendedNextSteps', 'updatedAt'])");
  });
});
