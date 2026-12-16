import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CalendarDays,
  Camera,
  Clapperboard,
  Loader2,
  MessageCircle,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { CAMPUS_LOGO_PATH, SHOWCASE_IMAGES } from '../types/campus';
import { PWAInstallButton } from './PWAInstallButton';

interface LandingViewProps {
  onGoogleSignIn: () => Promise<void>;
  signingIn: boolean;
  authError: string | null;
}

export const LandingView: React.FC<LandingViewProps> = ({
  onGoogleSignIn,
  signingIn,
  authError,
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F0F2F5]">
      {/* Authentic Facebook Split Login Section */}
      <main className="flex-1 flex flex-col justify-center">
        <section className="max-w-[980px] w-full mx-auto px-4 sm:px-6 py-10 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Brand Block */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7 text-center lg:text-left"
            >
              <div className="inline-flex lg:flex items-center gap-3 mb-3">
                <img
                  src={CAMPUS_LOGO_PATH}
                  alt="MISC Students Book"
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl object-cover shadow-md"
                />
                <span className="font-display text-[36px] sm:text-[46px] font-extrabold tracking-tight text-[#1877F2] leading-none">
                  MISC Book
                </span>
              </div>

              <h1 className="text-[22px] sm:text-[26px] font-normal text-[#1C1E21] leading-snug max-w-[500px] mx-auto lg:mx-0">
                Connect with classmates, share stories and reels, join campus groups, and chat in
                real time.
              </h1>

              <div className="hidden lg:grid grid-cols-2 gap-3 mt-8 max-w-[480px]">
                <div className="bg-white rounded-xl p-3 border border-[#E4E6EB] flex items-center gap-2.5 shadow-2xs">
                  <span className="w-9 h-9 rounded-full bg-[#E7F3FF] text-[#1877F2] flex items-center justify-center shrink-0">
                    <Camera className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#050505]">Feed &amp; 24h Stories</p>
                    <p className="text-[11px] text-[#65676B] truncate">Photos, polls &amp; backgrounds</p>
                  </div>
                </div>
                <div className="bg-white rounded-xl p-3 border border-[#E4E6EB] flex items-center gap-2.5 shadow-2xs">
                  <span className="w-9 h-9 rounded-full bg-rose-50 text-[#F33E58] flex items-center justify-center shrink-0">
                    <Clapperboard className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#050505]">Facebook-style Reels</p>
                    <p className="text-[11px] text-[#65676B] truncate">Full-screen video theater</p>
                  </div>
                </div>
                <div className="bg-white rounded-xl p-3 border border-[#E4E6EB] flex items-center gap-2.5 shadow-2xs">
                  <span className="w-9 h-9 rounded-full bg-[#E7F3FF] text-[#0084FF] flex items-center justify-center shrink-0">
                    <MessageCircle className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#050505]">Real-time Messenger</p>
                    <p className="text-[11px] text-[#65676B] truncate">Replies, reactions &amp; themes</p>
                  </div>
                </div>
                <div className="bg-white rounded-xl p-3 border border-[#E4E6EB] flex items-center gap-2.5 shadow-2xs">
                  <span className="w-9 h-9 rounded-full bg-emerald-50 text-[#31A24C] flex items-center justify-center shrink-0">
                    <CalendarDays className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#050505]">Groups &amp; Events</p>
                    <p className="text-[11px] text-[#65676B] truncate">Study clubs &amp; RSVPs</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right Elevated Facebook Sign-In Box */}
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5"
            >
              <div className="bg-white rounded-2xl border border-[#DDDFE2] shadow-[0_8px_28px_rgba(0,0,0,0.12)] p-5 sm:p-6 space-y-4 max-w-[396px] mx-auto">
                <div className="text-center space-y-1">
                  <h2 className="font-display text-lg font-bold text-[#050505]">
                    Log in to MISC Students Book
                  </h2>
                  <p className="text-xs text-[#65676B]">
                    Use your Google account to enter your campus community
                  </p>
                </div>

                {authError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-[#E41E3F]">
                    {authError}
                  </div>
                )}

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={onGoogleSignIn}
                  disabled={signingIn}
                  className="w-full h-12 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] disabled:opacity-60 text-white text-[16px] font-bold shadow-sm inline-flex items-center justify-center gap-2 transition-colors"
                >
                  {signingIn ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <>
                      <span>Continue with Google</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </motion.button>

                <div className="border-t border-[#DADDE1] pt-4 flex flex-col items-center gap-3">
                  <PWAInstallButton variant="pill" className="w-full justify-center" />
                  <p className="text-[11px] text-[#65676B] flex items-center gap-1.5 text-center">
                    <ShieldCheck className="w-4 h-4 text-[#31A24C] shrink-0" />
                    Verified Student Profiles &amp; School ID Badges
                  </p>
                </div>
              </div>

              <p className="text-center text-xs text-[#1C1E21] mt-5">
                <strong>Create a student profile</strong> in seconds after signing in.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Compact Campus Preview Strip */}
        <section className="max-w-[980px] w-full mx-auto px-4 sm:px-6 pb-12">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl border border-[#DDDFE2] overflow-hidden shadow-2xs">
              <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
                <img
                  src={SHOWCASE_IMAGES.robotics}
                  alt="Students collaborating in the robotics lab"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3.5">
                <p className="text-xs font-bold text-[#1877F2] inline-flex items-center gap-1">
                  <Camera className="w-3.5 h-3.5" /> News Feed
                </p>
                <p className="text-sm font-bold text-[#050505] mt-0.5">Share Campus Moments</p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-[#DDDFE2] overflow-hidden shadow-2xs">
              <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
                <img
                  src={SHOWCASE_IMAGES.sports}
                  alt="School sports highlight"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3.5">
                <p className="text-xs font-bold text-[#F33E58] inline-flex items-center gap-1">
                  <Clapperboard className="w-3.5 h-3.5" /> Reels &amp; Stories
                </p>
                <p className="text-sm font-bold text-[#050505] mt-0.5">Watch Campus Highlights</p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-[#DDDFE2] overflow-hidden shadow-2xs">
              <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
                <img
                  src={SHOWCASE_IMAGES.art}
                  alt="Student clubs and community"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3.5">
                <p className="text-xs font-bold text-[#31A24C] inline-flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" /> Groups &amp; Events
                </p>
                <p className="text-sm font-bold text-[#050505] mt-0.5">Clubs, Polls &amp; Messenger</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Classic Facebook Minimal Footer */}
      <footer className="bg-white border-t border-[#DDDFE2]">
        <div className="max-w-[980px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#737373]">
          <span className="font-semibold text-[#1877F2]">MISC Students Book</span>
          <span>News Feed · Reels · Messenger · Groups · Events</span>
        </div>
      </footer>
    </div>
  );
};
