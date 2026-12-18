import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, UserCheck } from 'lucide-react';
import type { ClassLevel, Language, StudentProfileData, UserAccountData } from '@/src/types/career';
import { createOrUpdateUserAccount, saveStudentProfile } from '@/src/services/dataService';
import { formatUserFacingFirebaseError } from '@/src/lib/firestoreError';
import { useToast } from '@/src/components/ToastContext';
import { t } from '@/src/i18n/translations';

interface OnboardingPageProps {
  uid: string;
  email: string;
  initialDisplayName: string;
  lang: Language;
  existingAccount: UserAccountData | null;
  existingProfile: StudentProfileData | null;
  onComplete: (account: UserAccountData, profile: StudentProfileData | null) => void;
}

const INTEREST_OPTIONS = [
  'Technology & Coding',
  'Science & Experiments',
  'Medicine & Healthcare',
  'Design & Visual Arts',
  'Finance & Business',
  'Law & Public Policy',
  'Teaching & Mentoring',
  'Agriculture & Nature',
  'Sports & Fitness',
  'Defence & Leadership',
  'Hands-on Electronics / Trades',
  'Entrepreneurship',
];

const SUBJECT_OPTIONS = [
  'Mathematics',
  'Science / Physics',
  'Biology',
  'Chemistry',
  'Social Studies / Civics',
  'English',
  'Telugu / Regional Language',
  'Computer Science',
  'Economics',
  'Fine Arts / Drawing',
];

const LEARNING_PREF_OPTIONS = [
  'Visual Diagrams & Videos',
  'Hands-on Labs & Projects',
  'Step-by-Step Logical Notes',
  'Group Discussion & Debates',
  'Quiet Reading & Research',
];

const STRENGTH_OPTIONS = [
  'Analytical Thinking',
  'Numerical Accuracy',
  'Clear Writing & Speaking',
  'Creativity & Sketching',
  'Empathy & Helping Others',
  'Practical Tool Skills',
  'Team Leadership',
  'Patience & Consistency',
];

const INDIAN_BOARDS = ['CBSE', 'ICSE', 'Telangana SSC', 'AP SSC', 'NIOS', 'State Board (Other)'];
const INDIAN_STATES = [
  'Telangana',
  'Andhra Pradesh',
  'Karnataka',
  'Tamil Nadu',
  'Maharashtra',
  'Delhi NCR',
  'Kerala',
  'Other State / UT',
];

export function OnboardingPage({
  uid,
  email,
  initialDisplayName,
  lang,
  existingAccount,
  existingProfile,
  onComplete,
}: OnboardingPageProps) {
  const { showToast } = useToast();
  const [roleSelection, setRoleSelection] = useState<'student' | 'parent' | 'counselor'>(
    existingAccount?.role === 'parent'
      ? 'parent'
      : existingAccount?.role === 'counselor'
        ? 'counselor'
        : 'student'
  );
  const [displayName, setDisplayName] = useState(
    existingProfile?.displayName || existingAccount?.displayName || initialDisplayName || ''
  );
  const [classLevel, setClassLevel] = useState<ClassLevel>(existingProfile?.classLevel || '10');
  const [board, setBoard] = useState(existingProfile?.board || 'CBSE');
  const [stateName, setStateName] = useState(existingProfile?.state || 'Telangana');
  const [district, setDistrict] = useState(existingProfile?.district || '');
  const [schoolName, setSchoolName] = useState(existingProfile?.schoolName || '');
  const [preferredLanguage, setPreferredLanguage] = useState<Language>(
    existingProfile?.preferredLanguage || lang
  );
  const [interests, setInterests] = useState<string[]>(existingProfile?.interests || []);
  const [favouriteSubjects, setFavouriteSubjects] = useState<string[]>(
    existingProfile?.favouriteSubjects || []
  );
  const [hobbiesText, setHobbiesText] = useState((existingProfile?.hobbies || []).join(', '));
  const [learningPreferences, setLearningPreferences] = useState<string[]>(
    existingProfile?.learningPreferences || []
  );
  const [strengths, setStrengths] = useState<string[]>(existingProfile?.strengths || []);
  const [aspirations, setAspirations] = useState(existingProfile?.aspirations || '');

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const toggleItem = (list: string[], setList: (v: string[]) => void, item: string, max: number) => {
    if (list.includes(item)) {
      setList(list.filter((x) => x !== item));
    } else if (list.length < max) {
      setList([...list, item]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!displayName.trim()) {
      setErrorMsg(lang === 'te' ? 'దయచేసి మీ పేరు నమోదు చేయండి.' : 'Please enter your display name.');
      return;
    }

    if (roleSelection === 'student' && !district.trim()) {
      setErrorMsg(lang === 'te' ? 'దయచేసి మీ జిల్లా పేరు నమోదు చేయండి.' : 'Please enter your district.');
      return;
    }

    setSaving(true);
    try {
      const account = await createOrUpdateUserAccount({
        uid,
        email,
        displayName: displayName.trim(),
        roleSelection,
        preferredLanguage,
        schoolName: schoolName.trim() || undefined,
      });

      let savedProfile: StudentProfileData | null = existingProfile;
      if (roleSelection === 'student' && account.role === 'student') {
        const parsedHobbies = hobbiesText
          .split(',')
          .map((h) => h.trim())
          .filter(Boolean)
          .slice(0, 10);

        savedProfile = await saveStudentProfile(uid, {
          displayName: displayName.trim(),
          classLevel,
          board,
          state: stateName,
          district: district.trim(),
          preferredLanguage,
          schoolName: schoolName.trim() || undefined,
          interests,
          favouriteSubjects,
          hobbies: parsedHobbies,
          learningPreferences,
          strengths,
          aspirations: aspirations.trim(),
        });
      }

      const msg = lang === 'te' ? 'ప్రొఫైల్ సేవ్ చేయబడింది!' : 'Profile saved successfully.';
      setSuccessMsg(msg);
      showToast(msg, 'success');
      onComplete(account, savedProfile);
    } catch (err) {
      const msg = formatUserFacingFirebaseError(err, lang);
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="saas-card p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#172554]">
            <UserCheck className="w-4 h-4 text-[#2563EB]" />
            <span>{lang === 'te' ? 'ప్రొఫైల్ సెటప్' : 'Account & Profile'}</span>
          </div>
          <h1 className="page-title">{t(lang, 'onboardingTitle')}</h1>
          <p className="text-sm text-[#64748B]">
            {lang === 'te'
              ? 'మీరు పంచుకున్న సమాచారం వ్యక్తిగత కెరీర్ అన్వేషణకు మాత్రమే ఉపయోగించబడుతుంది.'
              : 'Your details tailor the Class 9/10 exploration experience. No sensitive personal identifiers are shared publicly.'}
          </p>
        </div>

        {errorMsg && (
          <div className="app-alert app-alert-danger text-sm">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="app-alert app-alert-success text-sm">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Account Role Selector */}
          {(!existingAccount || existingAccount.role === 'student' || existingAccount.role === 'parent') && (
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-[#1E293B]">
                {t(lang, 'onboardingRoleLabel')}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(
                  [
                    { id: 'student', label: t(lang, 'roleStudent') },
                    { id: 'parent', label: t(lang, 'roleParent') },
                    { id: 'counselor', label: t(lang, 'roleCounselor') },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setRoleSelection(opt.id)}
                    className={`btn-press p-3 rounded-[8px] border text-left text-sm font-medium ${
                      roleSelection === opt.id
                        ? 'border-[#2563EB] bg-blue-50 text-[#172554] font-semibold'
                        : 'border-[#E2E8F0] bg-white text-[#1E293B] hover:bg-[#F5F7FB]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {roleSelection === 'counselor' && (
                <p className="text-xs text-[#D97706]">
                  {lang === 'te'
                    ? 'కౌన్సిలర్ పాత్రకు అడ్మిన్ ఆమోదం అవసరం; ఆమోదం వచ్చేవరకు మీరు విద్యార్థి అన్వేషణ వీక్షణను చూడవచ్చు.'
                    : 'Counselor access requires administrator approval. Until verified, your account stays in standard learner mode.'}
                </p>
              )}
            </div>
          )}

          {/* Basic Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="displayName" className="block text-sm font-medium text-[#1E293B]">
                {lang === 'te' ? 'పూర్తి పేరు' : 'Full Name'} *
              </label>
              <input
                id="displayName"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={100}
                required
                className="app-input"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prefLang" className="block text-sm font-medium text-[#1E293B]">
                {lang === 'te' ? 'ఇష్టమైన భాష' : 'Preferred Language'}
              </label>
              <select
                id="prefLang"
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value as Language)}
                className="app-select"
              >
                <option value="en">English</option>
                <option value="te">తెలుగు (Telugu)</option>
              </select>
            </div>
          </div>

          {roleSelection === 'student' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <span className="block text-sm font-medium text-[#1E293B]">
                    {t(lang, 'classLabel')} *
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {(['9', '10'] as const).map((cls) => (
                      <button
                        key={cls}
                        type="button"
                        onClick={() => setClassLevel(cls)}
                        className={`btn-press py-2.5 rounded-[8px] border text-sm font-semibold ${
                          classLevel === cls
                            ? 'border-[#172554] bg-[#172554] text-white'
                            : 'border-[#E2E8F0] bg-white text-[#1E293B] hover:bg-[#F5F7FB]'
                        }`}
                      >
                        {cls === '9' ? t(lang, 'class9') : t(lang, 'class10')}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="boardSelect" className="block text-sm font-medium text-[#1E293B]">
                    {t(lang, 'boardLabel')} *
                  </label>
                  <select
                    id="boardSelect"
                    value={board}
                    onChange={(e) => setBoard(e.target.value)}
                    className="app-select"
                  >
                    {INDIAN_BOARDS.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="stateSelect" className="block text-sm font-medium text-[#1E293B]">
                    {t(lang, 'stateLabel')} *
                  </label>
                  <select
                    id="stateSelect"
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="app-select"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="districtInput" className="block text-sm font-medium text-[#1E293B]">
                    {t(lang, 'districtLabel')} *
                  </label>
                  <input
                    id="districtInput"
                    type="text"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="e.g. Hyderabad, Visakhapatnam, Warangal"
                    maxLength={80}
                    required
                    className="app-input"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="schoolInput" className="block text-sm font-medium text-[#1E293B]">
                  {t(lang, 'schoolLabel')}
                </label>
                <input
                  id="schoolInput"
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  maxLength={150}
                  placeholder={lang === 'te' ? 'ఐచ్ఛికం — పాఠశాల పేరు' : 'Optional — leave blank if preferred'}
                  className="app-input"
                />
              </div>

              {/* Multi-select interactive selector buttons */}
              <div className="space-y-2">
                <span className="block text-sm font-semibold text-[#1E293B]">
                  {t(lang, 'interestsLabel')} <span className="font-mono-num text-xs text-[#64748B]">({interests.length}/6)</span>
                </span>
                <div className="flex flex-wrap gap-2">
                  {INTEREST_OPTIONS.map((item) => {
                    const selected = interests.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleItem(interests, setInterests, item, 6)}
                        className={`btn-press px-3 py-1.5 text-xs font-medium rounded-[8px] border ${
                          selected
                            ? 'bg-[#172554] text-white border-[#172554]'
                            : 'bg-[#F5F7FB] text-[#1E293B] border-[#E2E8F0] hover:border-[#2563EB]'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-sm font-semibold text-[#1E293B]">
                  {t(lang, 'subjectsLabel')} <span className="font-mono-num text-xs text-[#64748B]">({favouriteSubjects.length}/5)</span>
                </span>
                <div className="flex flex-wrap gap-2">
                  {SUBJECT_OPTIONS.map((item) => {
                    const selected = favouriteSubjects.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleItem(favouriteSubjects, setFavouriteSubjects, item, 5)}
                        className={`btn-press px-3 py-1.5 text-xs font-medium rounded-[8px] border ${
                          selected
                            ? 'bg-[#2563EB] text-white border-[#2563EB]'
                            : 'bg-[#F5F7FB] text-[#1E293B] border-[#E2E8F0] hover:border-[#2563EB]'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-sm font-semibold text-[#1E293B]">
                  {t(lang, 'learningPrefsLabel')} <span className="font-mono-num text-xs text-[#64748B]">({learningPreferences.length}/4)</span>
                </span>
                <div className="flex flex-wrap gap-2">
                  {LEARNING_PREF_OPTIONS.map((item) => {
                    const selected = learningPreferences.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleItem(learningPreferences, setLearningPreferences, item, 4)}
                        className={`btn-press px-3 py-1.5 text-xs font-medium rounded-[8px] border ${
                          selected
                            ? 'bg-[#172554] text-white border-[#172554]'
                            : 'bg-[#F5F7FB] text-[#1E293B] border-[#E2E8F0] hover:border-[#2563EB]'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-sm font-semibold text-[#1E293B]">
                  {t(lang, 'strengthsLabel')} <span className="font-mono-num text-xs text-[#64748B]">({strengths.length}/5)</span>
                </span>
                <div className="flex flex-wrap gap-2">
                  {STRENGTH_OPTIONS.map((item) => {
                    const selected = strengths.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleItem(strengths, setStrengths, item, 5)}
                        className={`btn-press px-3 py-1.5 text-xs font-medium rounded-[8px] border ${
                          selected
                            ? 'bg-[#2563EB] text-white border-[#2563EB]'
                            : 'bg-[#F5F7FB] text-[#1E293B] border-[#E2E8F0] hover:border-[#2563EB]'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="hobbiesInput" className="block text-sm font-medium text-[#1E293B]">
                  {t(lang, 'hobbiesLabel')}
                </label>
                <input
                  id="hobbiesInput"
                  type="text"
                  value={hobbiesText}
                  onChange={(e) => setHobbiesText(e.target.value)}
                  placeholder="e.g. sketching, gardening, chess, robotics, cricket"
                  className="app-input"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="aspirationsInput" className="block text-sm font-medium text-[#1E293B]">
                  {t(lang, 'aspirationsLabel')}
                </label>
                <textarea
                  id="aspirationsInput"
                  rows={3}
                  value={aspirations}
                  onChange={(e) => setAspirations(e.target.value)}
                  maxLength={500}
                  placeholder={
                    lang === 'te'
                      ? 'మీకు భవిష్యత్తులో ఏ రంగాల గురించి తెలుసుకోవాలని ఉంది?'
                      : 'Share any curiosities or questions you have about careers right now...'
                  }
                  className="app-textarea"
                />
              </div>
            </>
          )}

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="btn-primary px-6 py-3"
            >
              {saving ? t(lang, 'loading') : t(lang, 'saveProfile')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
