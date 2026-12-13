import React from 'react';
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
    <div className="min-h-screen bg-[#F0F2F5] flex flex-col">
      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D91E2A] rounded-xl"
          >
            <img
              src={CAMPUS_LOGO_PATH}
              alt="MISC Students Book"
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover border border-slate-200"
            />
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
              MISC Students Book
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a
              href="#feed-preview"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              News Feed
            </a>
            <a
              href="#reels-preview"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Reels
            </a>
            <a
              href="#friends-preview"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Friends
            </a>
          </nav>

          <div className="shrink-0">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              onClick={onGoogleSignIn}
              disabled={signingIn}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D91E2A] text-white text-sm font-semibold hover:bg-[#B91520] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              {signingIn ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in with Google
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </motion.button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Facebook-Inspired Asymmetric Split Hero + Live Card Stack */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 flex flex-col justify-center"
            >
              <p className="text-xs font-semibold tracking-wide text-[#0B7A2C] mb-3">
                School Social Network
              </p>

              <h1
                className="font-display font-bold tracking-tight text-slate-900 leading-[1.06] mb-5"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.6rem)', textWrap: 'balance' }}
              >
                Connect, Share, and Celebrate Campus Life
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mb-8">
                A dedicated social space for students to post photos, upload full-length reels, add
                classmates as friends, and stay connected with your school community.
              </p>

              {authError && (
                <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-[#D91E2A]">
                  {authError}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-4">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={onGoogleSignIn}
                  disabled={signingIn}
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#D91E2A] text-white text-sm font-semibold shadow-sm hover:bg-[#B91520] disabled:opacity-60 transition-colors whitespace-nowrap min-h-[48px]"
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
                  className="inline-flex items-center justify-center px-5 py-3.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50 transition-colors whitespace-nowrap min-h-[48px]"
                >
                  Explore Features
                </a>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-200/80 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#0B7A2C]" />
                  Google Sign-In & School ID profiles
                </span>
                <span>Photos & Unlimited Video Reels</span>
                <span>Reactions, Comments & Friends</span>
              </div>
            </motion.div>

            {/* Right Hero Editorial Showcase with Floating Social Card Preview */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 relative"
            >
              <div className="h-full min-h-[340px] lg:min-h-[450px] rounded-3xl overflow-hidden border border-slate-200 bg-white shadow-md relative">
                <img
                  src={SHOWCASE_IMAGES.robotics}
                  alt="Students collaborating in the school innovation lab"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />

                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.28 }}
                  className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md rounded-2xl p-3.5 border border-white/60 shadow-lg flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={CAMPUS_LOGO_PATH}
                      alt="MISC"
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        Science & Robotics Fair 2026
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        Shared on Campus Feed · Class 10
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs font-semibold text-slate-600 shrink-0">
                    <span className="inline-flex items-center gap-1 text-[#D91E2A]">
                      <Heart className="w-3.5 h-3.5 fill-[#D91E2A]" />
                      React
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MessageCircle className="w-3.5 h-3.5" />
                      Comment
                    </span>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Bento Feature Showcase */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 lg:pb-24">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <motion.article
              id="feed-preview"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4 }}
              whileHover={{ y: -3 }}
              className="md:col-span-5 bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col fb-card-hover"
            >
              <div className="aspect-[4/3] bg-slate-100 border-b border-slate-200 overflow-hidden">
                <img
                  src={SHOWCASE_IMAGES.art}
                  alt="Students creating artwork and campus photography"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#D91E2A] mb-2">
                  <Camera className="w-4 h-4" />
                  <span>News Feed & Stories</span>
                </div>
                <h2 className="font-display text-xl font-bold text-slate-900 mb-2">
                  Share Campus Moments
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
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
              transition={{ duration: 0.4, delay: 0.08 }}
              whileHover={{ y: -3 }}
              className="md:col-span-4 bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col fb-card-hover"
            >
              <div className="aspect-[4/3] bg-slate-100 border-b border-slate-200 overflow-hidden">
                <img
                  src={SHOWCASE_IMAGES.sports}
                  alt="School track team celebrating a campus athletics highlight"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0B7A2C] mb-2">
                  <Clapperboard className="w-4 h-4" />
                  <span>Campus Reels</span>
                </div>
                <h2 className="font-display text-xl font-bold text-slate-900 mb-2">
                  Videos of Any Length
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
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
              transition={{ duration: 0.4, delay: 0.16 }}
              whileHover={{ y: -3 }}
              className="md:col-span-3 bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col fb-card-hover"
            >
              <div className="aspect-[4/3] bg-slate-50 border-b border-slate-200 flex items-center justify-center p-8">
                <img
                  src={CAMPUS_LOGO_PATH}
                  alt="MISC Students Book emblem"
                  referrerPolicy="no-referrer"
                  className="w-24 h-24 rounded-3xl border border-slate-200 shadow-sm object-cover bg-white"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 mb-2">
                  <Users className="w-4 h-4 text-[#D91E2A]" />
                  <span>Friends & Profiles</span>
                </div>
                <h2 className="font-display text-xl font-bold text-slate-900 mb-2">
                  Connect with Classmates
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Send friend requests, customize your profile cover and photo, and stay updated with
                  campus notices.
                </p>
              </div>
            </motion.article>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>MISC Students Book</span>
          <span>School Community Platform</span>
        </div>
      </footer>
    </div>
  );
};
