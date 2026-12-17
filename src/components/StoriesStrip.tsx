import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Clapperboard, Plus } from 'lucide-react';
import { CampusPost, POST_BG_PRESETS, StudentProfile } from '../types/campus';
import { getTimestampMillis } from '../lib/campusService';
import { getCachedMedia, loadMediaAssetUrl } from '../lib/mediaPipeline';
import { AssetImage } from './AssetImage';
import { VerifiedBadge } from './VerifiedBadge';
import { AppleEmojiText } from './AppleEmoji';

const STORY_TTL_MS = 24 * 60 * 60 * 1000;
const VIEWED_STORIES_KEY = 'misc_viewed_stories';

export function readViewedStoryIds(): Set<string> {
  try {
    const raw = window.localStorage.getItem(VIEWED_STORIES_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as string[];
    return Array.isArray(parsed) ? new Set(parsed) : new Set();
  } catch {
    return new Set();
  }
}

export function markStoryViewed(storyId: string): void {
  try {
    const existing = readViewedStoryIds();
    if (existing.has(storyId)) return;
    existing.add(storyId);
    const trimmed = Array.from(existing).slice(-120);
    window.localStorage.setItem(VIEWED_STORIES_KEY, JSON.stringify(trimmed));
    window.dispatchEvent(new CustomEvent('misc-story-viewed'));
  } catch {
    // Ignore storage errors
  }
}

export function isActiveStoryPost(post: CampusPost, nowMs = Date.now()): boolean {
  if (post.kind !== 'story') return false;
  const createdMs = getTimestampMillis(post.createdAt);
  if (!createdMs) return true; // freshly written optimistic serverTimestamp
  return nowMs - createdMs <= STORY_TTL_MS;
}

interface StoriesStripProps {
  student: StudentProfile;
  posts: CampusPost[];
  verifiedUids?: Set<string>;
  onCreateStoryOrReel: () => void;
  onSelectStoryIndex: (index: number, stories: CampusPost[]) => void;
}

const StoryTileThumb: React.FC<{ post: CampusPost }> = ({ post }) => {
  const isVideoStory =
    post.videoSourceType === 'upload' || Boolean(post.externalVideoUrl);
  const [imgSrc, setImgSrc] = useState<string>(() =>
    post.mediaAssetId && !isVideoStory ? getCachedMedia(post.mediaAssetId) || '' : ''
  );

  useEffect(() => {
    let active = true;
    if (!post.mediaAssetId || isVideoStory) {
      setImgSrc('');
      return;
    }
    const cached = getCachedMedia(post.mediaAssetId);
    if (cached) {
      setImgSrc(cached);
      return;
    }
    loadMediaAssetUrl(post.mediaAssetId)
      .then((url) => {
        if (active && url) setImgSrc(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [post.mediaAssetId, isVideoStory]);

  if (imgSrc) {
    return (
      <img
        src={imgSrc}
        alt={post.authorName}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
      />
    );
  }

  if (isVideoStory) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#1877F2] via-[#155CC2] to-[#0E3F8A] flex flex-col items-center justify-center p-2 text-white">
        <div className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-xs flex items-center justify-center">
          <Clapperboard className="w-5 h-5 text-white" />
        </div>
      </div>
    );
  }

  const bgPreset = post.bgStyle ? POST_BG_PRESETS.find((b) => b.id === post.bgStyle) : undefined;

  return (
    <div
      className={`w-full h-full ${
        bgPreset?.className || 'bg-gradient-to-br from-[#1877F2] via-[#4599FF] to-[#00B2FF]'
      } flex items-center justify-center px-2.5 py-6 text-center`}
    >
      <p
        className={`text-[11px] font-semibold leading-snug line-clamp-4 drop-shadow-xs ${
          bgPreset?.textClass || 'text-white'
        }`}
      >
        <AppleEmojiText text={post.caption || post.feeling || 'Story'} />
      </p>
    </div>
  );
};

export const StoriesStrip: React.FC<StoriesStripProps> = ({
  student,
  posts,
  verifiedUids,
  onCreateStoryOrReel,
  onSelectStoryIndex,
}) => {
  const [viewedIds, setViewedIds] = useState<Set<string>>(() => readViewedStoryIds());

  useEffect(() => {
    const syncViewed = () => setViewedIds(readViewedStoryIds());
    window.addEventListener('misc-story-viewed', syncViewed);
    return () => window.removeEventListener('misc-story-viewed', syncViewed);
  }, []);

  const { authorCards, orderedStories } = useMemo(() => {
    const nowMs = Date.now();
    const activeStories = posts.filter((p) => isActiveStoryPost(p, nowMs));

    const grouped = new Map<string, CampusPost[]>();
    for (const story of activeStories) {
      const list = grouped.get(story.authorUid);
      if (list) list.push(story);
      else grouped.set(story.authorUid, [story]);
    }

    const cards: {
      authorUid: string;
      cover: CampusPost;
      count: number;
      startIndex: number;
      allViewed: boolean;
    }[] = [];
    const flatOrdered: CampusPost[] = [];

    for (const [authorUid, items] of grouped.entries()) {
      const startIndex = flatOrdered.length;
      flatOrdered.push(...items);
      cards.push({
        authorUid,
        cover: items[0],
        count: items.length,
        startIndex,
        allViewed: items.every((item) => viewedIds.has(item.id)),
      });
    }

    return { authorCards: cards, orderedStories: flatOrdered };
  }, [posts, viewedIds]);

  return (
    <div className="fb-feed-card px-2.5 py-3 sm:p-3">
      <div className="flex items-stretch gap-2 sm:gap-2.5 overflow-x-auto pb-0.5 no-scrollbar snap-x snap-mandatory scroll-px-2.5">
        <motion.button
          type="button"
          whileHover={{ y: -3, scale: 1.015 }}
          whileTap={{ scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 420, damping: 24 }}
          onClick={onCreateStoryOrReel}
          className="relative w-[98px] sm:w-28 h-[156px] sm:h-44 rounded-2xl border border-[#E4E6EB] overflow-hidden bg-[#F0F2F5] shrink-0 snap-start flex flex-col group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1877F2]"
        >
          <div className="h-[72%] w-full overflow-hidden bg-[#E4E6EB]">
            <AssetImage
              src={student.avatarUrl}
              alt={student.fullName}
              className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            />
          </div>
          <div className="relative flex-1 w-full bg-white flex items-end justify-center pb-2 px-1.5">
            <span className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-gradient-to-tr from-[#1877F2] to-[#4599FF] text-white border-[3px] border-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-200">
              <Plus className="w-4 h-4" />
            </span>
            <span className="text-[11px] font-semibold text-[#050505] leading-tight">
              Create Story
            </span>
          </div>
        </motion.button>

        {authorCards.length === 0 ? (
          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.985 }}
            onClick={onCreateStoryOrReel}
            className="flex-1 min-w-[196px] h-[156px] sm:h-44 rounded-2xl border border-[#E4E6EB] bg-gradient-to-br from-[#F0F2F5] via-white to-[#E7F3FF]/60 hover:border-[#1877F2]/40 hover:from-[#E7F3FF]/50 hover:to-[#E7F3FF]/80 transition-all px-4 flex flex-col items-center justify-center text-center gap-2 group"
          >
            <span className="w-10 h-10 rounded-full bg-[#E7F3FF] text-[#1877F2] flex items-center justify-center shadow-2xs group-hover:scale-110 transition-transform">
              <Plus className="w-5 h-5" />
            </span>
            <span className="text-[13px] font-bold text-[#050505]">Share a Campus Story</span>
            <span className="text-[11px] text-[#65676B] max-w-[200px] leading-snug">
              Post a 24-hour photo, video, or text update for classmates
            </span>
          </motion.button>
        ) : (
          authorCards.map((card, idx) => {
            const post = card.cover;
            return (
              <motion.button
                key={card.authorUid}
                type="button"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.22, delay: Math.min(idx * 0.03, 0.16), ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -3, scale: 1.015 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => onSelectStoryIndex(card.startIndex, orderedStories)}
                className="relative w-[98px] sm:w-28 h-[156px] sm:h-44 rounded-2xl border border-[#E4E6EB] overflow-hidden shrink-0 snap-start group text-left shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1877F2]"
              >
                <StoryTileThumb post={post} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/25 group-hover:from-black/85 transition-colors" />
                <span
                  className={`absolute top-2 left-2 w-8 h-8 rounded-full p-[2px] shadow-sm ${
                    card.allViewed ? 'bg-[#CED0D4]' : 'story-ring'
                  }`}
                >
                  <AssetImage
                    src={post.authorAvatarUrl}
                    alt={post.authorName}
                    className="w-full h-full rounded-full object-cover border border-white"
                  />
                </span>
                {card.count > 1 && (
                  <span className="absolute top-2.5 right-2 px-1.5 py-0.5 rounded-full bg-black/55 backdrop-blur-xs text-[10px] font-mono-tabular font-semibold text-white">
                    {card.count}
                  </span>
                )}
                <span className="absolute bottom-2.5 left-2.5 right-2.5 text-[11px] font-semibold text-white leading-tight line-clamp-2 drop-shadow-xs inline-flex items-center gap-1">
                  <span className="truncate">{post.authorName}</span>
                  {verifiedUids?.has(post.authorUid) && <VerifiedBadge size="xs" />}
                </span>
              </motion.button>
            );
          })
        )}
      </div>
    </div>
  );
};
