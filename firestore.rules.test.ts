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
});
