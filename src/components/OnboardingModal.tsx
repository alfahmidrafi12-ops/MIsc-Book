import React, { useState } from 'react';
import { motion } from 'motion/react';
import { User } from 'firebase/auth';
import { Loader2, LogOut } from 'lucide-react';
import { CAMPUS_LOGO_PATH, SCHEMA_LIMITS, StudentProfile } from '../types/campus';
import { createStudentOnboarding } from '../lib/campusService';
import { getReadableErrorMessage } from '../lib/firebase';

interface OnboardingModalProps {
  user: User;
  onComplete: (profile: StudentProfile) => void;
  onSignOut: () => Promise<void>;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  user,
  onComplete,
  onSignOut,
}) => {
  const [fullName, setFullName] = useState(user.displayName || '');
  const [username, setUsername] = useState('');
  const [schoolId, setSchoolId] = useState('');
  const [gradeClass, setGradeClass] = useState('');
  const [section, setSection] = useState('');
  const [bio, setBio] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const profile = await createStudentOnboarding(user, {
        fullName,
        username,
        schoolId,
        gradeClass,
        section,
        bio,
      });
      onComplete(profile);
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Could not save your student profile.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F2F5] flex items-center justify-center p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
        className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl shadow-lg overflow-hidden"
      >
        <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={CAMPUS_LOGO_PATH}
              alt="MISC Students Book"
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-xl border border-[#E4E6EB] object-cover shrink-0"
            />
            <div className="min-w-0">
              <h1 className="font-display text-xl font-bold text-slate-900 truncate">
                Set Up Your Student Profile
              </h1>
              <p className="text-xs text-slate-500 truncate">{user.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            Switch Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-[#E41E3F]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="onb-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Full Name *
              </label>
              <input
                id="onb-name"
                type="text"
                required
                minLength={SCHEMA_LIMITS.fullNameMin}
                maxLength={SCHEMA_LIMITS.fullNameMax}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Arian Rahman"
                className="w-full h-11 px-3.5 rounded-xl border border-[#E4E6EB] bg-[#F0F2F5]/60 text-sm text-[#050505] focus:outline-none focus:bg-white focus:border-[#1877F2]"
              />
            </div>

            <div>
              <label
                htmlFor="onb-username"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Username (for Search)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-mono-tabular text-slate-400 pointer-events-none">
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
                  placeholder="arian_rahman"
                  className="w-full h-11 pl-8 pr-3.5 rounded-xl border border-[#E4E6EB] bg-[#F0F2F5]/60 text-sm font-mono-tabular text-[#050505] focus:outline-none focus:bg-white focus:border-[#1877F2]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="onb-school-id"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                School ID *
              </label>
              <input
                id="onb-school-id"
                type="text"
                required
                minLength={SCHEMA_LIMITS.schoolIdMin}
                maxLength={SCHEMA_LIMITS.schoolIdMax}
                value={schoolId}
                onChange={(e) => setSchoolId(e.target.value)}
                placeholder="e.g., MISC-2026-104"
                className="w-full h-11 px-3.5 rounded-xl border border-[#E4E6EB] bg-[#F0F2F5]/60 text-sm font-mono-tabular text-[#050505] focus:outline-none focus:bg-white focus:border-[#1877F2]"
              />
            </div>

            <div>
              <label htmlFor="onb-grade" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Class / Grade *
              </label>
              <input
                id="onb-grade"
                type="text"
                required
                minLength={SCHEMA_LIMITS.gradeClassMin}
                maxLength={SCHEMA_LIMITS.gradeClassMax}
                value={gradeClass}
                onChange={(e) => setGradeClass(e.target.value)}
                placeholder="e.g., Class 10"
                className="w-full h-11 px-3.5 rounded-xl border border-[#E4E6EB] bg-[#F0F2F5]/60 text-sm text-[#050505] focus:outline-none focus:bg-white focus:border-[#1877F2]"
              />
            </div>

            <div>
              <label
                htmlFor="onb-section"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Section
              </label>
              <input
                id="onb-section"
                type="text"
                maxLength={SCHEMA_LIMITS.sectionMax}
                value={section}
                onChange={(e) => setSection(e.target.value)}
                placeholder="e.g., Section A"
                className="w-full h-11 px-3.5 rounded-xl border border-[#E4E6EB] bg-[#F0F2F5]/60 text-sm text-[#050505] focus:outline-none focus:bg-white focus:border-[#1877F2]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="onb-bio" className="text-xs font-semibold text-slate-700">
                Bio
              </label>
              <span className="text-xs font-mono-tabular text-slate-400">
                {bio.length}/{SCHEMA_LIMITS.bioMax}
              </span>
            </div>
            <textarea
              id="onb-bio"
              rows={3}
              maxLength={SCHEMA_LIMITS.bioMax}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell classmates about your interests, clubs, or favorite subjects..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E6EB] bg-[#F0F2F5]/60 text-sm text-[#050505] focus:outline-none focus:bg-white focus:border-[#1877F2] resize-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end">
            <motion.button
              type="submit"
              whileTap={{ scale: 0.97 }}
              disabled={submitting}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#1877F2] text-white text-sm font-semibold hover:bg-[#166FE5] disabled:opacity-60 transition-colors min-h-[44px]"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating Profile...
                </>
              ) : (
                'Continue to MISC Students Book'
              )}
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
