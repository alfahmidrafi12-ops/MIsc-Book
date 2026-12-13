import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Clapperboard, Plus } from 'lucide-react';
import { CampusPost, StudentProfile } from '../types/campus';
import { getCachedMedia, loadMediaAssetUrl } from '../lib/mediaPipeline';
import { AssetImage } from './AssetImage';

interface StoriesStripProps {
  student: StudentProfile;
  posts: CampusPost[];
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
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
      />
    );
  }

  return (
    <div className="w-full h-full bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 flex flex-col items-center justify-center p-2 text-white">
      <Clapperboard className="w-6 h-6 text-[#D91E2A]" />
    </div>
  );
};

export const StoriesStrip: React.FC<StoriesStripProps> = ({
  student,
  posts,
  onCreateStoryOrReel,
  onSelectStoryIndex,
}) => {
  const storyPosts = posts.filter((p) => p.kind === 'photo' || p.kind === 'reel').slice(0, 10);

  return (
    <div className="bg-white sm:rounded-2xl border-y sm:border border-slate-200/90 p-3 shadow-xs">
      <div className="flex items-stretch gap-2.5 overflow-x-auto pb-1 no-scrollbar">
        <motion.button
          type="button"
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.96 }}
          onClick={onCreateStoryOrReel}
          className="relative w-26 sm:w-28 h-44 rounded-2xl border border-slate-200 overflow-hidden bg-slate-50 shrink-0 flex flex-col group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D91E2A]"
        >
          <div className="h-[72%] w-full overflow-hidden bg-slate-200">
            <AssetImage
              src={student.avatarUrl}
              alt={student.fullName}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
          <div className="relative flex-1 w-full bg-white flex items-end justify-center pb-2 px-1.5">
            <span className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-[#D91E2A] text-white border-4 border-white flex items-center justify-center shadow-sm">
              <Plus className="w-4 h-4" />
            </span>
            <span className="text-[11px] font-semibold text-slate-900 leading-tight">
              Create Story
            </span>
          </div>
        </motion.button>

        {storyPosts.map((post, idx) => (
          <motion.button
            key={post.id}
            type="button"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25, delay: Math.min(idx * 0.04, 0.2) }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => onSelectStoryIndex(idx, storyPosts)}
            className="relative w-26 sm:w-28 h-44 rounded-2xl border border-slate-200 overflow-hidden shrink-0 group text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D91E2A]"
          >
            <StoryTileThumb post={post} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/20" />
            <span className="absolute top-2 left-2 w-8 h-8 rounded-full p-0.5 bg-gradient-to-tr from-[#D91E2A] to-[#0B7A2C]">
              <AssetImage
                src={post.authorAvatarUrl}
                alt={post.authorName}
                className="w-full h-full rounded-full object-cover border border-white"
              />
            </span>
            <span className="absolute bottom-2 left-2 right-2 text-[11px] font-semibold text-white leading-tight line-clamp-2">
              {post.authorName}
            </span>
          </motion.button>
        ))}
      </div>
    </div>
  );
};
