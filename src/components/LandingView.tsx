import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Eye, EyeOff, Loader2, X } from 'lucide-react';
import { CAMPUS_LOGO_PATH, SCHEMA_LIMITS } from '../types/campus';

export interface SignupDraft {
  fullName: string;
  username: string;
  schoolId: string;
  gradeClass: string;
  section: string;
  bio: string;
}

interface LandingViewProps {
  onGoogleSignIn: (options?: { loginHint?: string; signupDraft?: SignupDraft | null }) => Promise<void>;
  signingIn: boolean;
  authError: string | null;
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

const GoogleEmblem: React.FC<{ className?: string }> = ({ className = 'w-[18px] h-[18px]' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
    />
  </svg>
);

export const LandingView: React.FC<LandingViewProps> = ({
  onGoogleSignIn,
  signingIn,
  authError,
}) => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Clean "Create new account" modal state
  const [signupOpen, setSignupOpen] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [surname, setSurname] = useState('');
  const [username, setUsername] = useState('');
  const [schoolId, setSchoolId] = useState('');
  const [gradeClass, setGradeClass] = useState('');
  const [section, setSection] = useState('');
  const [signupError, setSignupError] = useState<string | null>(null);

  const openSignupModal = () => {
    setSignupError(null);
    if (!username && identifier.trim() && !identifier.includes('@')) {
      setUsername(
        identifier
          .trim()
          .replace(/^@+/, '')
          .toLowerCase()
          .replace(/\s+/g, '_')
          .replace(/[^a-z0-9_.]/g, '')
      );
    }
    setSignupOpen(true);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = identifier.trim();
    await onGoogleSignIn({
      loginHint: trimmed.includes('@') ? trimmed : undefined,
    });
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignupError(null);

    const fullName = `${firstName.trim()} ${surname.trim()}`.trim();
    const cleanSchoolId = schoolId.trim();
    const cleanGrade = gradeClass.trim();

    if (firstName.trim().length < 2) {
      setSignupError('Please enter your first name.');
      return;
    }
    if (
      !SCHEMA_LIMITS.schoolIdPattern.test(cleanSchoolId) ||
      cleanSchoolId.length < SCHEMA_LIMITS.schoolIdMin
    ) {
      setSignupError('Please enter a valid School ID.');
      return;
    }
    if (cleanGrade.length < SCHEMA_LIMITS.gradeClassMin) {
      setSignupError('Please enter your Class or Grade.');
      return;
    }

    await onGoogleSignIn({
      loginHint: identifier.includes('@') ? identifier.trim() : undefined,
      signupDraft: {
        fullName,
        username,
        schoolId: cleanSchoolId,
        gradeClass: cleanGrade,
        section: section.trim(),
        bio: '',
      },
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F0F2F5] text-[#1C1E21]">
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10 sm:py-16">
        <div className="max-w-[920px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Clean Brand + Simple 1-Line Heading */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 text-center lg:text-left"
          >
            <div className="inline-flex flex-col sm:flex-row items-center gap-3.5 mb-3">
              <span className="w-14 h-14 sm:w-[60px] sm:h-[60px] rounded-[16px] overflow-hidden bg-[#003DFF] shadow-[0_6px_18px_rgba(8,102,255,0.26)] shrink-0 flex items-center justify-center">
                <img
                  src={CAMPUS_LOGO_PATH}
                  alt="MBook"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover scale-[1.14]"
                />
              </span>
              <span className="font-display text-[44px] sm:text-[54px] font-extrabold tracking-[-0.045em] text-[#0866FF] leading-none lowercase select-none">
                mbook
              </span>
            </div>

            <h1 className="text-[19px] sm:text-[24px] leading-[1.35] font-normal text-[#1C1E21] max-w-[440px] mx-auto lg:mx-0">
              Connect with friends and the campus around you on MBook.
            </h1>
          </motion.div>

          {/* Right Column: Clean Modern Facebook Login Card */}
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.3, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 w-full max-w-[396px] mx-auto"
          >
            <div className="bg-white rounded-2xl shadow-[0_8px_28px_rgba(0,0,0,0.09),0_1px_3px_rgba(0,0,0,0.05)] border border-[#E4E6EB] p-5 sm:p-6">
              {authError && (
                <div className="mb-3.5 p-2.5 rounded-lg bg-[#FFEBE8] border border-[#DD3C10]/50 text-[13px] text-[#1C1E21]">
                  {authError}
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-3">
                <div>
                  <label htmlFor="fb-login-email" className="sr-only">
                    Email address or username
                  </label>
                  <input
                    id="fb-login-email"
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Email address or username"
                    autoComplete="username"
                    className="w-full h-[48px] px-3.5 rounded-xl border border-[#DDDFE2] bg-[#F5F6F7]/70 text-[15px] text-[#1C1E21] placeholder:text-[#8D949E] focus:outline-none focus:bg-white focus:border-[#0866FF] focus:ring-2 focus:ring-[#0866FF]/15 transition-all"
                  />
                </div>

                <div className="relative">
                  <label htmlFor="fb-login-password" className="sr-only">
                    Password
                  </label>
                  <input
                    id="fb-login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    autoComplete="current-password"
                    className="w-full h-[48px] pl-3.5 pr-11 rounded-xl border border-[#DDDFE2] bg-[#F5F6F7]/70 text-[15px] text-[#1C1E21] placeholder:text-[#8D949E] focus:outline-none focus:bg-white focus:border-[#0866FF] focus:ring-2 focus:ring-[#0866FF]/15 transition-all"
                  />
                  {password.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full hover:bg-[#E4E6EB] text-[#606770] flex items-center justify-center"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={signingIn}
                  className="w-full h-[46px] rounded-xl bg-[#0866FF] hover:bg-[#0055E5] active:scale-[0.99] disabled:opacity-65 text-white text-[17px] font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  {signingIn ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Logging in...</span>
                    </>
                  ) : (
                    <span>Log in</span>
                  )}
                </button>
              </form>

              <div className="mt-3 text-center">
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={() =>
                    void onGoogleSignIn({
                      loginHint: identifier.includes('@') ? identifier.trim() : undefined,
                    })
                  }
                  className="text-[13.5px] font-medium text-[#0866FF] hover:underline cursor-pointer"
                >
                  Forgotten password?
                </button>
              </div>

              <div className="my-4 flex items-center gap-3">
                <div className="flex-1 h-px bg-[#DADDE1]" />
                <span className="text-[12px] font-medium text-[#8A8D91]">or</span>
                <div className="flex-1 h-px bg-[#DADDE1]" />
              </div>

              {/* Clean Continue with Google Option */}
              <button
                type="button"
                disabled={signingIn}
                onClick={() =>
                  void onGoogleSignIn({
                    loginHint: identifier.includes('@') ? identifier.trim() : undefined,
                  })
                }
                className="w-full h-[44px] rounded-xl bg-white hover:bg-[#F7F8FA] active:scale-[0.99] disabled:opacity-60 border border-[#DDDFE2] text-[#1C1E21] text-[15px] font-semibold inline-flex items-center justify-center gap-2.5 transition-all cursor-pointer"
              >
                <GoogleEmblem className="w-[18px] h-[18px]" />
                <span>Continue with Google</span>
              </button>

              <div className="border-t border-[#DADDE1] my-4" />

              <div className="flex justify-center">
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={openSignupModal}
                  className="h-[44px] px-6 rounded-xl bg-[#42B72A] hover:bg-[#36A420] active:scale-[0.99] disabled:opacity-60 text-white text-[15px] font-bold inline-flex items-center justify-center transition-all cursor-pointer"
                >
                  Create new account
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      <footer className="py-4 text-center text-[12px] text-[#737373]">
        MBook by alfahmid rafi
      </footer>

      {/* Clean Modern Facebook "Create a new account" Modal */}
      <AnimatePresence>
        {signupOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => !signingIn && setSignupOpen(false)}
            className="fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[432px] bg-white rounded-2xl shadow-2xl border border-[#E4E6EB] overflow-hidden my-auto"
            >
              <div className="px-5 py-3.5 border-b border-[#DADDE1] relative">
                <h2 className="text-[24px] sm:text-[26px] font-bold text-[#1C1E21] pr-9 leading-tight">
                  Create a new account
                </h2>
                <p className="text-[14px] text-[#606770] mt-0.5">
                  It&apos;s quick and easy.
                </p>
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={() => setSignupOpen(false)}
                  aria-label="Close"
                  className="absolute right-3.5 top-3.5 w-9 h-9 rounded-full hover:bg-[#F0F2F5] text-[#606770] flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSignupSubmit} className="p-5 space-y-3">
                {(signupError || authError) && (
                  <div className="p-2.5 rounded-lg bg-[#FFEBE8] border border-[#DD3C10]/50 text-[13px] text-[#1C1E21]">
                    {signupError || authError}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={40}
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="First name"
                    className="w-full h-[42px] px-3 rounded-lg border border-[#CCD0D5] bg-[#F5F6F7] text-[15px] text-[#1C1E21] placeholder:text-[#8D949E] focus:outline-none focus:bg-white focus:border-[#0866FF]"
                  />
                  <input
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
                  <input
                    type="text"
                    required
                    list="mbook-quick-classes"
                    minLength={SCHEMA_LIMITS.gradeClassMin}
                    maxLength={SCHEMA_LIMITS.gradeClassMax}
                    value={gradeClass}
                    onChange={(e) => setGradeClass(e.target.value)}
                    placeholder="Class / Grade"
                    className="w-full h-[42px] px-3 rounded-lg border border-[#CCD0D5] bg-white text-[15px] text-[#1C1E21] placeholder:text-[#8D949E] focus:outline-none focus:border-[#0866FF]"
                  />
                  <datalist id="mbook-quick-classes">
                    {QUICK_CLASSES.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                  <input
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
                    disabled={signingIn}
                    className="w-full h-[44px] rounded-xl bg-[#00A400] hover:bg-[#008F00] active:scale-[0.99] disabled:opacity-60 text-white text-[16px] font-bold inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    {signingIn ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Connecting Google...</span>
                      </>
                    ) : (
                      <span>Sign Up with Google</span>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={signingIn}
                    onClick={() => setSignupOpen(false)}
                    className="text-[14px] text-[#0866FF] hover:underline font-medium cursor-pointer"
                  >
                    Already have an account?
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
