import React, { useState } from 'react';
import { motion } from 'motion/react';
import { User } from 'firebase/auth';
import { Loader2 } from 'lucide-react';
import { CAMPUS_LOGO_PATH, SCHEMA_LIMITS, StudentProfile } from '../types/campus';
import { createStudentOnboarding } from '../lib/campusService';
import { getReadableErrorMessage } from '../lib/firebase';
import type { SignupDraft } from './LandingView';

interface OnboardingModalProps {
  user: User;
  initialDraft?: SignupDraft | null;
  initialError?: string | null;
  onComplete: (profile: StudentProfile) => void;
  onSignOut: () => Promise<void>;
}

const QUICK_CLASSES = [
  'Class 6',
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
  'Class 11',
  'Class 12',
  'Undergraduate',
  'Faculty / Staff',
];

function splitDisplayName(rawName: string): { first: string; last: string } {
  const clean = rawName.trim();
  if (!clean) return { first: '', last: '' };
  const parts = clean.split(/\s+/);
  if (parts.length === 1) return { first: parts[0], last: '' };
  return {
    first: parts[0],
    last: parts.slice(1).join(' '),
  };
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  user,
  initialDraft = null,
  initialError = null,
  onComplete,
  onSignOut,
}) => {
  const seedNames = splitDisplayName(initialDraft?.fullName || user.displayName || '');
  const [firstName, setFirstName] = useState(seedNames.first);
  const [surname, setSurname] = useState(seedNames.last);
  const [username, setUsername] = useState(initialDraft?.username || '');
  const [schoolId, setSchoolId] = useState(initialDraft?.schoolId || '');
  const [gradeClass, setGradeClass] = useState(initialDraft?.gradeClass || '');
  const [section, setSection] = useState(initialDraft?.section || '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(initialError);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const fullName = `${firstName.trim()} ${surname.trim()}`.trim();
    if (firstName.trim().length < SCHEMA_LIMITS.fullNameMin) {
      setError('Please enter your first name.');
      return;
    }

    setSubmitting(true);
    try {
      const profile = await createStudentOnboarding(user, {
        fullName,
        username,
        schoolId,
        gradeClass,
        section,
        bio: '',
      });
      onComplete(profile);
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Could not create your account.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F2F5] flex flex-col justify-between">
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8 sm:py-12">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center justify-center gap-3 mb-5"
        >
          <span className="w-11 h-11 sm:w-12 sm:h-12 rounded-[13px] overflow-hidden bg-[#003DFF] shadow-[0_6px_16px_rgba(8,102,255,0.26)] shrink-0 flex items-center justify-center">
            <img
              src={CAMPUS_LOGO_PATH}
              alt="MBook"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover scale-[1.14]"
            />
          </span>
          <span className="font-display text-[40px] sm:text-[46px] font-extrabold tracking-[-0.045em] text-[#0866FF] leading-none lowercase select-none">
            mbook
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[432px] bg-white rounded-2xl shadow-[0_8px_28px_rgba(0,0,0,0.09),0_1px_3px_rgba(0,0,0,0.05)] border border-[#E4E6EB] overflow-hidden"
        >
          <div className="px-5 py-3.5 border-b border-[#DADDE1] text-center">
            <h1 className="text-[24px] font-bold text-[#1C1E21] leading-tight">
              Create a new account
            </h1>
            <p className="text-[14px] text-[#606770] mt-0.5">
              It&apos;s quick and easy.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-5 space-y-3">
            {error && (
              <div className="p-2.5 rounded-lg bg-[#FFEBE8] border border-[#DD3C10]/50 text-[13px] text-[#1C1E21]">
                {error}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <input
                id="onb-first-name"
                type="text"
                required
                minLength={SCHEMA_LIMITS.fullNameMin}
                maxLength={40}
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="First name"
                className="w-full h-[42px] px-3 rounded-lg border border-[#CCD0D5] bg-[#F5F6F7] text-[15px] text-[#1C1E21] placeholder:text-[#8D949E] focus:outline-none focus:bg-white focus:border-[#0866FF]"
              />
              <input
                id="onb-surname"
                type="text"
                maxLength={40}
                value={surname}
                onChange={(e) => setSurname(e.target.value)}
                placeholder="Surname"
                className="w-full h-[42px] px-3 rounded-lg border border-[#CCD0D5] bg-[#F5F6F7] text-[15px] text-[#1C1E21] placeholder:text-[#8D949E] focus:outline-none focus:bg-white focus:border-[#0866FF]"
              />
            </div>

            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[14px] font-mono-tabular text-[#606770] pointer-events-none">
                @
              </span>
              <input
                id="onb-username"
                type="text"
                maxLength={SCHEMA_LIMITS.usernameMax}
                value={username}
                onChange={(e) =>
                  setUsername(
                    e.target.value
                      .replace(/^@+/, '')
                      .toLowerCase()
                      .replace(/\s+/g, '_')
                      .replace(/[^a-z0-9_.]/g, '')
                  )
                }
                placeholder="Username (optional)"
                className="w-full h-[42px] pl-7 pr-3 rounded-lg border border-[#CCD0D5] bg-[#F5F6F7] text-[15px] text-[#1C1E21] placeholder:text-[#8D949E] focus:outline-none focus:bg-white focus:border-[#0866FF]"
              />
            </div>

            <input
              id="onb-school-id"
              type="text"
              required
              minLength={SCHEMA_LIMITS.schoolIdMin}
              maxLength={SCHEMA_LIMITS.schoolIdMax}
              value={schoolId}
              onChange={(e) => setSchoolId(e.target.value)}
              placeholder="School ID"
              className="w-full h-[42px] px-3 rounded-lg border border-[#CCD0D5] bg-[#F5F6F7] text-[15px] text-[#1C1E21] placeholder:text-[#8D949E] focus:outline-none focus:bg-white focus:border-[#0866FF]"
            />

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <input
                  id="onb-grade"
                  type="text"
                  required
                  list="onb-quick-classes"
                  minLength={SCHEMA_LIMITS.gradeClassMin}
                  maxLength={SCHEMA_LIMITS.gradeClassMax}
                  value={gradeClass}
                  onChange={(e) => setGradeClass(e.target.value)}
                  placeholder="Class / Grade"
                  className="w-full h-[42px] px-3 rounded-lg border border-[#CCD0D5] bg-white text-[15px] text-[#1C1E21] placeholder:text-[#8D949E] focus:outline-none focus:border-[#0866FF]"
                />
                <datalist id="onb-quick-classes">
                  {QUICK_CLASSES.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>
              <input
                id="onb-section"
                type="text"
                maxLength={SCHEMA_LIMITS.sectionMax}
                value={section}
                onChange={(e) => setSection(e.target.value)}
                placeholder="Section"
                className="w-full h-[42px] px-3 rounded-lg border border-[#CCD0D5] bg-white text-[15px] text-[#1C1E21] placeholder:text-[#8D949E] focus:outline-none focus:border-[#0866FF]"
              />
            </div>

            <div className="pt-2 flex flex-col items-center gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="w-full h-[44px] rounded-xl bg-[#00A400] hover:bg-[#008F00] active:scale-[0.99] disabled:opacity-60 text-white text-[16px] font-bold inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing Up...</span>
                  </>
                ) : (
                  <span>Sign Up</span>
                )}
              </button>

              <button
                type="button"
                onClick={onSignOut}
                className="text-[14px] text-[#0866FF] hover:underline font-medium cursor-pointer"
              >
                Already have an account?
              </button>
            </div>
          </form>
        </motion.div>
      </main>

      <footer className="py-4 text-center text-[12px] text-[#737373]">
        MBook by alfahmid rafi
      </footer>
    </div>
  );
};
