import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Camera,
  Clapperboard,
  Heart,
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
  const [sampleLiked, setSampleLiked] = useState(false);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Clean 3-Zone Frosted Top Bar */}
      <header className="sticky top-0 z-30 glass-header border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-3 sm:gap-8">
          <a
            href="#top"
            className="flex items-center gap-2 sm:gap-2.5 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1877F2] rounded-xl group"
          >
            <img
              src={CAMPUS_LOGO_PATH}
              alt="MISC Students Book"
              referrerPolicy="no-referrer"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl object-cover shadow-xs shrink-0 group-hover:scale-105 transition-transform duration-300"
            />
            <span className="font-display text-lg font-extrabold tracking-tight text-[#1877F2] sm:hidden whitespace-nowrap">
              MISC Book
            </span>
            <span className="hidden sm:inline font-display text-lg font-extrabold tracking-tight text-[#1877F2] truncate">
              MISC Students Book
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#65676B]">
            <a
              href="#feed-preview"
              className="hover:text-[#050505] transition-colors whitespace-nowrap shrink-0 relative py-1 after:absolute after:bottom-0 after:left-0 after:w-0 hover:after:w-full after:h-[2px] after:bg-[#1877F2] after:transition-all after:duration-200"
            >
              News Feed
            </a>
            <a
              href="#reels-preview"
              className="hover:text-[#050505] transition-colors whitespace-nowrap shrink-0 relative py-1 after:absolute after:bottom-0 after:left-0 after:w-0 hover:after:w-full after:h-[2px] after:bg-[#1877F2] after:transition-all after:duration-200"
            >
              Reels
            </a>
            <a
              href="#friends-preview"
              className="hover:text-[#050505] transition-colors whitespace-nowrap shrink-0 relative py-1 after:absolute after:bottom-0 after:left-0 after:w-0 hover:after:w-full after:h-[2px] after:bg-[#1877F2] after:transition-all after:duration-200"
            >
              Friends
            </a>
          </nav>

          <div className="shrink-0">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 450, damping: 24 }}
              onClick={onGoogleSignIn}
              disabled={signingIn}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 rounded-xl bg-[#1877F2] text-white text-xs sm:text-sm font-semibold hover:bg-[#166FE5] disabled:opacity-60 shadow-[0_2px_10px_rgba(24,119,242,0.24)] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              {signingIn ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="hidden sm:inline">Signing in...</span>
                  <span className="sm:hidden">Signing in</span>
                </>
              ) : (
                <>
                  <span className="sm:hidden">Sign in</span>
                  <span className="hidden sm:inline">Sign in with Google</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </motion.button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Asymmetric Split Hero + Interactive Showcase */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-10 sm:pt-10 sm:pb-14 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-8 lg:gap-12 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 flex flex-col justify-center"
            >
              <p className="text-xs font-semibold tracking-wide text-[#1877F2] mb-3">
                School Social Network
              </p>

              <h1
                className="font-display font-bold tracking-tight text-[#050505] leading-[1.06] mb-5"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.6rem)', textWrap: 'balance' }}
              >
                Connect, Share, and Celebrate{' '}
                <span className="bg-gradient-to-r from-[#1877F2] to-[#0099FF] bg-clip-text text-transparent">
                  Campus Life
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[#65676B] leading-relaxed max-w-xl mb-8">
                A dedicated social space for students to post photos, upload full-length reels, add
                classmates as friends, and stay connected with your school community.
              </p>

              {authError && (
                <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-[#E41E3F]">
                  {authError}
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                  onClick={onGoogleSignIn}
                  disabled={signingIn}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#1877F2] text-white text-sm font-semibold shadow-[0_6px_20px_-4px_rgba(24,119,242,0.38)] hover:bg-[#166FE5] disabled:opacity-60 transition-colors whitespace-nowrap min-h-[48px]"
                >
                  {signingIn ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Connecting Google Account...
                    </>
                  ) : (
                    <>
                      Continue with Google
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </motion.button>

                <a
                  href="#feed-preview"
                  className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-3.5 rounded-xl border border-[#E4E6EB] bg-white text-[#050505] text-sm font-semibold hover:bg-[#F0F2F5] transition-all whitespace-nowrap min-h-[48px] shadow-xs"
                >
                  Explore Features
                </a>

                <PWAInstallButton variant="pill" className="w-full sm:w-auto" />
              </div>

              <div className="mt-8 pt-6 border-t border-[#E4E6EB] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#65676B]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#050505]">
                  <ShieldCheck className="w-4 h-4 text-[#1877F2]" />
                  Google Sign-In &amp; School ID profiles
                </span>
                <span aria-hidden="true">·</span>
                <span>Photos &amp; Unlimited Video Reels</span>
                <span aria-hidden="true">·</span>
                <span>Reactions, Comments &amp; Friends</span>
              </div>
            </motion.div>

            {/* Right Hero Editorial Showcase */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 relative"
            >
              <div className="h-full min-h-[290px] sm:min-h-[380px] lg:min-h-[460px] rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200/90 bg-white shadow-[0_20px_50px_-15px_rgba(15,23,42,0.16)] relative group">
                <img
                  src={SHOWCASE_IMAGES.robotics}
                  alt="Students collaborating in the school innovation lab"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/10 to-transparent" />

                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 bg-white/94 backdrop-blur-xl rounded-2xl p-3 sm:p-3.5 border border-white/80 shadow-xl flex items-center justify-between gap-2.5 sm:gap-3"
                >
                  <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                    <img
                      src={CAMPUS_LOGO_PATH}
                      alt="MISC"
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                        Science &amp; Robotics Fair 2026
                      </p>
                      <p className="text-[11px] sm:text-xs text-slate-500 truncate">
                        Shared on Campus Feed · Class 10
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 sm:gap-2 text-xs font-semibold text-slate-600 shrink-0">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.85 }}
                      onClick={() => setSampleLiked((v) => !v)}
                      className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-lg transition-colors ${
                        sampleLiked
                          ? 'bg-[#E7F3FF] text-[#1877F2]'
                          : 'hover:bg-slate-100 text-[#1877F2]'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${sampleLiked ? 'fill-[#1877F2]' : ''}`} />
                      <span className="font-mono-tabular">{sampleLiked ? '129' : '128'}</span>
                    </motion.button>
                    <a
                      href="#feed-preview"
                      className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg hover:bg-slate-100 text-[#65676B] transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span className="font-mono-tabular">24</span>
                    </a>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Bento Feature Showcase */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16 lg:pb-24">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6">
            <motion.article
              id="feed-preview"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -4 }}
              className="md:col-span-5 fb-card fb-card-hover overflow-hidden flex flex-col group"
            >
              <div className="aspect-[4/3] bg-slate-100 border-b border-slate-100 overflow-hidden">
                <img
                  src={SHOWCASE_IMAGES.art}
                  alt="Students creating artwork and campus photography"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
              </div>
              <div className="p-5 sm:p-6 flex-1 flex flex-col">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1877F2] mb-2">
                  <Camera className="w-4 h-4" />
                  <span>News Feed &amp; Stories</span>
                </div>
                <h2 className="font-display text-xl font-bold text-[#050505] mb-2">
                  Share Campus Moments
                </h2>
                <p className="text-sm text-[#65676B] leading-relaxed">
                  Post photos, status updates, and activities with classmates. React with emojis,
                  comment, bookmark favorites, and browse campus stories.
                </p>
              </div>
            </motion.article>

            <motion.article
              id="reels-preview"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -4 }}
              className="md:col-span-4 fb-card fb-card-hover overflow-hidden flex flex-col group"
            >
              <div className="aspect-[4/3] bg-slate-100 border-b border-slate-100 overflow-hidden">
                <img
                  src={SHOWCASE_IMAGES.sports}
                  alt="School track team celebrating a campus athletics highlight"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
              </div>
              <div className="p-5 sm:p-6 flex-1 flex flex-col">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1877F2] mb-2">
                  <Clapperboard className="w-4 h-4" />
                  <span>Campus Reels</span>
                </div>
                <h2 className="font-display text-xl font-bold text-[#050505] mb-2">
                  Videos of Any Length
                </h2>
                <p className="text-sm text-[#65676B] leading-relaxed">
                  Upload video reels directly from your phone or computer with smooth playback and
                  a full-screen mobile reels viewer.
                </p>
              </div>
            </motion.article>

            <motion.article
              id="friends-preview"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -4 }}
              className="md:col-span-3 fb-card fb-card-hover overflow-hidden flex flex-col group"
            >
              <div className="aspect-[4/3] bg-gradient-to-br from-[#F0F2F5] via-white to-[#E7F3FF] border-b border-[#E4E6EB] flex items-center justify-center p-8">
                <img
                  src={CAMPUS_LOGO_PATH}
                  alt="MISC Students Book emblem"
                  referrerPolicy="no-referrer"
                  className="w-24 h-24 rounded-3xl shadow-md object-cover bg-white group-hover:scale-105 group-hover:-rotate-2 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
              </div>
              <div className="p-5 sm:p-6 flex-1 flex flex-col">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1877F2] mb-2">
                  <Users className="w-4 h-4" />
                  <span>Friends &amp; Profiles</span>
                </div>
                <h2 className="font-display text-xl font-bold text-[#050505] mb-2">
                  Connect with Classmates
                </h2>
                <p className="text-sm text-[#65676B] leading-relaxed">
                  Send friend requests, customize your profile cover and photo, and stay updated with
                  campus notices.
                </p>
              </div>
            </motion.article>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200/80 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span className="font-semibold text-slate-700">MISC Students Book</span>
          <span>School Community Platform</span>
        </div>
      </footer>
    </div>
  );
};
