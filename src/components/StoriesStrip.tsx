import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Clapperboard, Plus } from 'lucide-react';
import { CampusPost, StudentProfile } from '../types/campus';
import { getCachedMedia, loadMediaAssetUrl } from '../lib/mediaPipeline';
import { AssetImage } from './AssetImage';
import { VerifiedBadge } from './VerifiedBadge';

interface StoriesStripProps {
  student: StudentProfile;
  posts: CampusPost[];
  verifiedUids?: Set<string>;
  onCreateStoryOrReel: () => void;
  onSelectStoryIndex: (index: number, stories: CampusPost[]) => void;
}

const StoryTileThumb: React.FC<{ post: CampusPost }> = ({ post }) => {
  const [imgSrc, setImgSrc] = useState<string>(() =>
    post.mediaAssetId ? getCachedMedia(post.mediaAssetId) || '' : ''
  );

  useEffect(() => {
    let active = true;
    if (!post.mediaAssetId || post.kind === 'reel') return;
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
  }, [post.mediaAssetId, post.kind]);

  if (imgSrc) {
    return (
      <img
        src={imgSrc}
        alt={post.authorName}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
      />
    );
  }

  return (
    <div className="w-full h-full bg-gradient-to-br from-[#1877F2] via-[#155CC2] to-[#0E3F8A] flex flex-col items-center justify-center p-2 text-white">
      <div className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-xs flex items-center justify-center">
        <Clapperboard className="w-5 h-5 text-white" />
      </div>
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
  const storyPosts = posts.filter((p) => p.kind === 'photo' || p.kind === 'reel').slice(0, 10);

  return (
    <div className="fb-feed-card p-3">
      <div className="flex items-stretch gap-2.5 overflow-x-auto pb-0.5 no-scrollbar snap-x snap-mandatory scroll-px-3">
        <motion.button
          type="button"
          whileHover={{ y: -3, scale: 1.015 }}
          whileTap={{ scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 420, damping: 24 }}
          onClick={onCreateStoryOrReel}
          className="relative w-[104px] sm:w-28 h-[168px] sm:h-44 rounded-2xl border border-[#E4E6EB] overflow-hidden bg-[#F0F2F5] shrink-0 snap-start flex flex-col group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1877F2]"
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

        {storyPosts.map((post, idx) => (
          <motion.button
            key={post.id}
            type="button"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.22, delay: Math.min(idx * 0.03, 0.16), ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -3, scale: 1.015 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => onSelectStoryIndex(idx, storyPosts)}
            className="relative w-[104px] sm:w-28 h-[168px] sm:h-44 rounded-2xl border border-[#E4E6EB] overflow-hidden shrink-0 snap-start group text-left shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1877F2]"
          >
            <StoryTileThumb post={post} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/25 group-hover:from-black/85 transition-colors" />
            <span className="absolute top-2 left-2 w-8 h-8 rounded-full p-[2px] story-ring shadow-sm">
              <AssetImage
                src={post.authorAvatarUrl}
                alt={post.authorName}
                className="w-full h-full rounded-full object-cover border border-white"
              />
            </span>
            <span className="absolute bottom-2.5 left-2.5 right-2.5 text-[11px] font-semibold text-white leading-tight line-clamp-2 drop-shadow-xs inline-flex items-center gap-1">
              <span className="truncate">{post.authorName}</span>
              {verifiedUids?.has(post.authorUid) && <VerifiedBadge size="xs" />}
            </span>
          </motion.button>
        ))}
      </div>
    </div>
  );
};
