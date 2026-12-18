import { auth } from '@/src/firebase';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export interface FirebaseErrorContext {
  provider?: 'google' | 'email';
  projectId?: string;
  hostname?: string;
}

export function extractFirebaseErrorCode(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    return String((error as { code?: unknown }).code || '');
  }
  const msg = error instanceof Error ? error.message : String(error || '');
  const match = msg.match(/\((auth\/[a-z0-9-]+)\)/i) || msg.match(/\b(auth\/[a-z0-9-]+)\b/i);
  return match ? match[1] : '';
}

export function formatUserFacingFirebaseError(
  error: unknown,
  lang: 'en' | 'te' = 'en',
  context?: FirebaseErrorContext
): string {
  const code = extractFirebaseErrorCode(error);
  let message = error instanceof Error ? error.message : String(error || '');
  let parsedPath: string | null = null;

  if (message.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(message) as Partial<FirestoreErrorInfo>;
      if (parsed && typeof parsed.error === 'string') {
        message = parsed.error;
        parsedPath = parsed.path ?? null;
      }
    } catch {
      // Keep original message
    }
  }

  const combined = `${code} ${message}`.toLowerCase();
  const runtimeHostname =
    context?.hostname?.trim() ||
    (typeof window !== 'undefined' && window.location?.hostname ? window.location.hostname.trim() : '');
  const projectLabel = context?.projectId?.trim() || '';

  if (combined.includes('auth/popup-closed-by-user') || combined.includes('auth/redirect-cancelled-by-user')) {
    return lang === 'te'
      ? 'సైన్ ఇన్ పూర్తయ్యేలోపు రద్దు చేయబడింది. దయచేసి మళ్లీ ప్రయత్నించండి.'
      : 'Google sign-in was cancelled before completing. Click Continue with Google to try again.';
  }
  if (combined.includes('auth/popup-blocked')) {
    return lang === 'te'
      ? 'బ్రౌజర్ సైన్-ఇన్ విండోను నిరోధించింది. పూర్తి బ్రౌజర్ ట్యాబ్‌లో యాప్‌ను తెరిచి Google తో కొనసాగండి.'
      : 'Browser security blocked the sign-in window in this frame. Open the app in a full browser tab and click Continue with Google.';
  }
  if (combined.includes('auth/cancelled-popup-request') || combined.includes('auth/redirect-operation-pending')) {
    return lang === 'te'
      ? 'సైన్-ఇన్ ప్రక్రియ ఇప్పటికే కొనసాగుతోంది. దయచేసి వేచి ఉండండి లేదా మళ్లీ ప్రయత్నించండి.'
      : 'A Google sign-in request is already in progress. Please wait or try again.';
  }
  if (combined.includes('auth/missing-or-invalid-nonce') || combined.includes('auth/invalid-auth-event')) {
    return lang === 'te'
      ? 'సైన్-ఇన్ రీడైరెక్ట్ సెషన్ గడువు ముగిసింది. పూర్తి బ్రౌజర్ ట్యాబ్‌లో మళ్లీ ప్రయత్నించండి.'
      : 'The sign-in redirect session could not be verified. Open the app in a full browser tab and try again.';
  }
  if (combined.includes('auth/web-storage-unsupported')) {
    return lang === 'te'
      ? 'ఈ బ్రౌజర్‌లో వెబ్ స్టోరేజ్ లేదా కుకీలు నిరోధించబడ్డాయి. దయచేసి వాటిని అనుమతించి లేదా కొత్త ట్యాబ్‌లో ప్రయత్నించండి.'
      : 'Browser storage/cookies are blocked in this context. Enable cookies or open the app in a standard browser tab to sign in.';
  }
  if (combined.includes('auth/unauthorized-domain')) {
    const hostDetailEn = runtimeHostname
      ? `Add "${runtimeHostname}" to Firebase Console → Authentication → Settings → Authorized domains${projectLabel ? ` (project: ${projectLabel})` : ''}.`
      : `Add this application hostname under Firebase Console → Authentication → Settings → Authorized domains${projectLabel ? ` (project: ${projectLabel})` : ''}.`;
    const hostDetailTe = runtimeHostname
      ? `Firebase Console → Authentication → Settings → Authorized domains లో "${runtimeHostname}" హోస్ట్‌నేమ్‌ను ఖచ్చితంగా జోడించండి.`
      : 'Firebase Console → Authentication → Settings → Authorized domains లో ఈ యాప్ హోస్ట్‌నేమ్‌ను జోడించండి.';
    return lang === 'te'
      ? `ఈ అప్లికేషన్ డొమైన్ Firebase Authentication లో ఇంకా అనుమతించబడలేదు. ${hostDetailTe}`
      : `This application domain is not authorized in Firebase Authentication. ${hostDetailEn}`;
  }
  if (combined.includes('auth/operation-not-allowed')) {
    const projectSuffix = projectLabel ? ` (project: ${projectLabel})` : '';
    if (context?.provider === 'email') {
      return lang === 'te'
        ? `ఈ Firebase ప్రాజెక్ట్‌లో Email/Password సైన్-ఇన్ ప్రారంభించబడలేదు${projectSuffix}. Firebase Console → Authentication → Sign-in method లో Email/Password లేదా Google ను ప్రారంభించండి.`
        : `Email/Password sign-in is disabled in this Firebase project${projectSuffix}. Enable Email/Password in Firebase Console → Authentication → Sign-in method, or use Google Sign-In after enabling the Google provider.`;
    }
    return lang === 'te'
      ? `ఈ Firebase ప్రాజెక్ట్‌లో Google సైన్-ఇన్ పద్ధతి ఇంకా ప్రారంభించబడలేదు${projectSuffix}. Firebase Console → Authentication → Sign-in method లో Google ప్రొవైడర్‌ను Enable చేయండి.`
      : `Google provider must be enabled in Firebase Console before signing in with Google${projectSuffix}. Go to Firebase Console → Authentication → Sign-in method → Google and click Enable.`;
  }
  if (combined.includes('auth/invalid-credential') || combined.includes('auth/wrong-password') || combined.includes('auth/user-not-found')) {
    return lang === 'te'
      ? 'ఇమెయిల్ లేదా పాస్‌వర్డ్ సరైనది కాదు. దయచేసి మళ్లీ ప్రయత్నించండి.'
      : 'Incorrect email or password. Please verify your credentials or reset your password.';
  }
  if (combined.includes('auth/email-already-in-use')) {
    return lang === 'te'
      ? 'ఈ ఇమెయిల్‌తో ఖాతా ఇప్పటికే ఉంది. దయచేసి సైన్ ఇన్ చేయండి లేదా పాస్‌వర్డ్ రీసెట్ ఉపయోగించండి.'
      : 'An account already exists for this email. Please sign in or use password reset.';
  }
  if (combined.includes('auth/weak-password')) {
    return lang === 'te'
      ? 'పాస్‌వర్డ్ కనీసం 6 అక్షరాలతో బలంగా ఉండాలి.'
      : 'Password is too weak. Please choose a password with at least 6 characters.';
  }
  if (combined.includes('auth/invalid-email')) {
    return lang === 'te'
      ? 'దయచేసి చెల్లుబాటు అయ్యే ఇమెయిల్ చిరునామాను నమోదు చేయండి.'
      : 'Please enter a valid email address.';
  }
  if (combined.includes('auth/too-many-requests')) {
    return lang === 'te'
      ? 'చాలా ప్రయత్నాలు జరిగాయి. దయచేసి కొద్దిసేపటి తర్వాత మళ్లీ ప్రయత్నించండి.'
      : 'Too many sign-in attempts. Please wait a few minutes and try again.';
  }
  if (combined.includes('auth/user-disabled')) {
    return lang === 'te'
      ? 'ఈ ఖాతాను నిర్వాహకులు నిలిపివేశారు.'
      : 'This account has been disabled. Please contact an administrator.';
  }
  if (combined.includes('auth/network-request-failed')) {
    return lang === 'te'
      ? 'నెట్‌వర్క్ లోపం కారణంగా సైన్ ఇన్ విఫలమైంది. దయచేసి ఇంటర్నెట్ కనెక్షన్ తనిఖీ చేసి మళ్లీ ప్రయత్నించండి.'
      : 'Network error while connecting to Firebase Authentication. Check your connection and try again.';
  }
  if (combined.includes('email-not-verified')) {
    return lang === 'te'
      ? 'మీ ఇమెయిల్ ఇంకా ధృవీకరించబడలేదు. ధృవీకరించబడిన Google ఖాతాను ఉపయోగించండి లేదా ఇన్‌బాక్స్‌లోని వెరిఫికేషన్ లింక్‌పై క్లిక్ చేయండి.'
      : 'Your email address is not verified yet. Sign in with a verified Google account or click the verification link sent to your inbox.';
  }
  if (combined.includes('quota exceeded')) {
    return lang === 'te'
      ? 'డేటాబేస్ రోజువారీ పరిమితి ముగిసింది. దయచేసి తర్వాత మళ్లీ ప్రయత్నించండి.'
      : 'Daily database quota exceeded. Quota resets at midnight Pacific Time.';
  }
  if (
    combined.includes('missing or insufficient permissions') ||
    combined.includes('permission-denied')
  ) {
    return lang === 'te'
      ? 'డేటాబేస్ అనుమతి లోపం ఎదురైంది. మీరు ధృవీకరించిన ఖాతాతో సైన్ ఇన్ అయ్యారని మరియు తాజా నియమాలు అమలులో ఉన్నాయని నిర్ధారించుకోండి.'
      : `Database permission denied${parsedPath ? ` (${parsedPath})` : ''}. Ensure you are signed in with the proper role and that the latest Firestore rules are deployed.`;
  }
  if (
    combined.includes('client is offline') ||
    combined.includes('unavailable') ||
    combined.includes('failed to get document')
  ) {
    return lang === 'te'
      ? 'Firestore డేటాబేస్‌కు కనెక్ట్ కాలేకపోయాము. దయచేసి కనెక్షన్‌ను తనిఖీ చేసి మళ్లీ ప్రయత్నించండి.'
      : 'Could not reach the Firestore database. Please check your connection or Firebase configuration and retry.';
  }

  return message || (lang === 'te' ? 'అనుకోని లోపం సంభవించింది.' : 'Something went wrong. Please try again.');
}
