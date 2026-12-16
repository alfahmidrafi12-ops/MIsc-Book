import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Check,
  Clapperboard,
  Globe,
  ImagePlus,
  Link as LinkIcon,
  Loader2,
  Smile,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import {
  PostKind,
  SCHEMA_LIMITS,
  StudentProfile,
  VideoSourceType,
} from '../types/campus';
import {
  compressImageFile,
  isValidImageFile,
  isValidVideoFile,
  parseVideoUrl,
  uploadCampusReelVideo,
} from '../lib/mediaPipeline';
import { createCampusPost } from '../lib/campusService';
import { getReadableErrorMessage } from '../lib/firebase';
import { AssetImage } from './AssetImage';
import { VerifiedBadge } from './VerifiedBadge';
import { AppleEmoji, AppleEmojiText } from './AppleEmoji';
import { AppleEmojiPicker } from './AppleEmojiPicker';

interface CreatePostModalProps {
  open: boolean;
  initialKind?: PostKind;
  initialOpenFeeling?: boolean;
  student: StudentProfile;
  onClose: () => void;
  onPublished: (message: string) => void;
}

const FB_FEELING_ITEMS: { emoji: string; label: string; value: string }[] = [
  { emoji: '😊', label: 'Feeling Happy', value: '😊 Feeling Happy' },
  { emoji: '📚', label: 'Studying Hard', value: '📚 Studying Hard' },
  { emoji: '🔬', label: 'In Lab', value: '🔬 In Lab' },
  { emoji: '⚽', label: 'At Sports Ground', value: '⚽ At Sports Ground' },
  { emoji: '🎉', label: 'Celebrating', value: '🎉 Celebrating' },
  { emoji: '💻', label: 'Working on a Project', value: '💻 Working on a Project' },
  { emoji: '🎧', label: 'Listening to Music', value: '🎧 Listening to Music' },
  { emoji: '🔥', label: 'Feeling Motivated', value: '🔥 Feeling Motivated' },
  { emoji: '🥳', label: 'Excited', value: '🥳 Excited' },
  { emoji: '😌', label: 'Blessed', value: '😌 Blessed' },
  { emoji: '🤔', label: 'Thinking', value: '🤔 Thinking' },
  { emoji: '☕', label: 'Break Time', value: '☕ Break Time' },
];

export const CreatePostModal: React.FC<CreatePostModalProps> = ({
  open,
  initialKind = 'photo',
  initialOpenFeeling = false,
  student,
  onClose,
  onPublished,
}) => {
  const [kind, setKind] = useState<PostKind>(initialKind === 'icon' ? 'text' : initialKind);
  const [caption, setCaption] = useState('');
  const [feeling, setFeeling] = useState('');
  const [feelingPickerOpen, setFeelingPickerOpen] = useState(false);
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false);

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [photoReady, setPhotoReady] = useState(false);
  const photoCompressionRef = useRef<Promise<{ dataUrl: string; mimeType: string }> | null>(null);

  const [videoMode, setVideoMode] = useState<'upload' | 'url'>('upload');
  const [storyMediaMode, setStoryMediaMode] = useState<'photo' | 'video' | 'text'>('photo');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState('');
  const [externalVideoUrl, setExternalVideoUrl] = useState('');
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const wasOpenRef = useRef(false);
  const attemptIdRef = useRef(0);

  const clearPhotoState = () => {
    setPhotoPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return '';
    });
    setPhotoFile(null);
    setPhotoReady(false);
    photoCompressionRef.current = null;
  };

  const clearVideoState = () => {
    setVideoPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return '';
    });
    setVideoFile(null);
    setExternalVideoUrl('');
    setUploadProgress(null);
  };

  const resetForm = () => {
    attemptIdRef.current += 1;
    clearPhotoState();
    clearVideoState();
    setCaption('');
    setFeeling('');
    setFeelingPickerOpen(false);
    setEmojiPickerOpen(false);
    setUploadProgress(null);
    setSubmitting(false);
    setError(null);
  };

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      resetForm();
      setKind(initialKind === 'icon' ? 'text' : initialKind);
      setFeelingPickerOpen(initialOpenFeeling);
    } else if (!open && wasOpenRef.current) {
      resetForm();
    }
    wasOpenRef.current = open;
  }, [open, initialKind, initialOpenFeeling]);

  const handleRequestClose = () => {
    resetForm();
    onClose();
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError(null);
    if (!isValidImageFile(file)) {
      setError('Please choose a valid image file (JPG, PNG, WebP, or GIF).');
      return;
    }
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
    setPhotoReady(false);

    // Pre-compress immediately in background so clicking Post is instant
    const task = compressImageFile(file, { maxDim: 860, quality: 0.74 }).then((res) => {
      setPhotoReady(true);
      return res;
    });
    photoCompressionRef.current = task;
    void task.catch((err) => {
      photoCompressionRef.current = null;
      setPhotoReady(false);
      setError(getReadableErrorMessage(err, 'Could not process this image. Please try another photo.'));
    });
  };

  const handleVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError(null);
    if (!isValidVideoFile(file)) {
      setError('Please choose a valid video file (MP4, WebM, MOV, MKV, or OGG).');
      return;
    }
    if (videoPreviewUrl) URL.revokeObjectURL(videoPreviewUrl);
    setVideoFile(file);
    setVideoPreviewUrl(URL.createObjectURL(file));
  };

  const handleInsertEmoji = (emoji: string) => {
    const el = textareaRef.current;
    if (!el) {
      setCaption((prev) => (prev + emoji).slice(0, SCHEMA_LIMITS.captionMax));
      return;
    }
    const start = el.selectionStart ?? caption.length;
    const end = el.selectionEnd ?? caption.length;
    const next = (caption.slice(0, start) + emoji + caption.slice(end)).slice(
      0,
      SCHEMA_LIMITS.captionMax
    );
    setCaption(next);
    window.requestAnimationFrame(() => {
      el.focus();
      const caret = Math.min(next.length, start + emoji.length);
      el.setSelectionRange(caret, caret);
    });
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const myAttempt = ++attemptIdRef.current;
    setError(null);
    setSubmitting(true);

    try {
      if (kind === 'photo') {
        if (!photoFile) {
          throw new Error('Please choose a photo to upload.');
        }
        const compressed = await (photoCompressionRef.current ||
          compressImageFile(photoFile, { maxDim: 860, quality: 0.74 }));
        if (attemptIdRef.current !== myAttempt) return;
        await createCampusPost(student, {
          kind: 'photo',
          caption,
          feeling,
          inlineImageAsset: {
            kind: 'photo',
            dataUrl: compressed.dataUrl,
            mimeType: compressed.mimeType,
          },
          videoSourceType: 'none',
        });
        if (attemptIdRef.current !== myAttempt) return;
        onPublished('Photo posted to your feed.');
      } else if (kind === 'reel') {
        if (videoMode === 'upload') {
          if (!videoFile) {
            throw new Error('Please choose a video file or switch to Video Link.');
          }
          setUploadProgress(2);
          const result = await uploadCampusReelVideo(student.uid, videoFile, (pct) => {
            if (attemptIdRef.current === myAttempt) setUploadProgress(pct);
          });
          if (attemptIdRef.current !== myAttempt) return;
          if (result.mode === 'server') {
            await createCampusPost(student, {
              kind: 'reel',
              caption,
              feeling,
              externalVideoUrl: result.streamUrl,
              videoSourceType: 'link',
            });
          } else {
            await createCampusPost(student, {
              kind: 'reel',
              caption,
              feeling,
              mediaAssetId: result.mediaAssetId,
              videoSourceType: 'upload',
            });
          }
          if (attemptIdRef.current !== myAttempt) return;
          setUploadProgress(null);
        } else {
          const parsed = parseVideoUrl(externalVideoUrl);
          if (parsed.type === 'invalid') {
            throw new Error('Please enter a valid YouTube, Google Drive, or video URL.');
          }
          const sourceType: VideoSourceType = parsed.type === 'youtube' ? 'youtube' : 'link';
          await createCampusPost(student, {
            kind: 'reel',
            caption,
            feeling,
            externalVideoUrl: externalVideoUrl.trim(),
            videoSourceType: sourceType,
          });
        }
        if (attemptIdRef.current !== myAttempt) return;
        onPublished('Reel shared to the feed.');
      } else if (kind === 'story') {
        if (storyMediaMode === 'photo') {
          if (!photoFile) {
            throw new Error('Please choose a photo for your story.');
          }
          const compressed = await (photoCompressionRef.current ||
            compressImageFile(photoFile, { maxDim: 860, quality: 0.74 }));
          if (attemptIdRef.current !== myAttempt) return;
          await createCampusPost(student, {
            kind: 'story',
            caption,
            feeling,
            inlineImageAsset: {
              kind: 'photo',
              dataUrl: compressed.dataUrl,
              mimeType: compressed.mimeType,
            },
            videoSourceType: 'none',
          });
        } else if (storyMediaMode === 'video') {
          if (videoMode === 'upload') {
            if (!videoFile) {
              throw new Error('Please choose a video file or switch to Video Link.');
            }
            setUploadProgress(2);
            const result = await uploadCampusReelVideo(student.uid, videoFile, (pct) => {
              if (attemptIdRef.current === myAttempt) setUploadProgress(pct);
            });
            if (attemptIdRef.current !== myAttempt) return;
            if (result.mode === 'server') {
              await createCampusPost(student, {
                kind: 'story',
                caption,
                feeling,
                externalVideoUrl: result.streamUrl,
                videoSourceType: 'link',
              });
            } else {
              await createCampusPost(student, {
                kind: 'story',
                caption,
                feeling,
                mediaAssetId: result.mediaAssetId,
                videoSourceType: 'upload',
              });
            }
            if (attemptIdRef.current !== myAttempt) return;
            setUploadProgress(null);
          } else {
            const parsed = parseVideoUrl(externalVideoUrl);
            if (parsed.type === 'invalid') {
              throw new Error('Please enter a valid YouTube, Google Drive, or video URL.');
            }
            const sourceType: VideoSourceType = parsed.type === 'youtube' ? 'youtube' : 'link';
            await createCampusPost(student, {
              kind: 'story',
              caption,
              feeling,
              externalVideoUrl: externalVideoUrl.trim(),
              videoSourceType: sourceType,
            });
          }
        } else {
          if (!caption.trim() && !feeling) {
            throw new Error('Please write something for your text story.');
          }
          await createCampusPost(student, {
            kind: 'story',
            caption,
            feeling,
            videoSourceType: 'none',
          });
        }
        if (attemptIdRef.current !== myAttempt) return;
        onPublished('Story shared! Visible in Stories for 24 hours.');
      } else {
        if (!caption.trim() && !feeling) {
          throw new Error('Please write something before posting.');
        }
        await createCampusPost(student, {
          kind: 'text',
          caption,
          feeling,
          videoSourceType: 'none',
        });
        if (attemptIdRef.current !== myAttempt) return;
        onPublished('Post published.');
      }

      resetForm();
      onClose();
    } catch (err) {
      if (attemptIdRef.current !== myAttempt) return;
      setUploadProgress(null);
      setError(getReadableErrorMessage(err, 'Unable to publish right now.'));
    } finally {
      if (attemptIdRef.current === myAttempt) {
        setSubmitting(false);
      }
    }
  };

  const parsedPreview = externalVideoUrl ? parseVideoUrl(externalVideoUrl) : null;
  const firstName = student.fullName.split(' ')[0] || student.fullName;

  const showPhotoSection = kind === 'photo' || (kind === 'story' && storyMediaMode === 'photo');
  const showVideoSection = kind === 'reel' || (kind === 'story' && storyMediaMode === 'video');
  const isPureTextPost = !showPhotoSection && !showVideoSection;

  const canSubmit = (() => {
    if (submitting) return false;
    if (kind === 'photo') return Boolean(photoFile);
    if (kind === 'reel') {
      return videoMode === 'upload'
        ? Boolean(videoFile)
        : Boolean(parsedPreview && parsedPreview.type !== 'invalid');
    }
    if (kind === 'story') {
      if (storyMediaMode === 'photo') return Boolean(photoFile);
      if (storyMediaMode === 'video') {
        return videoMode === 'upload'
          ? Boolean(videoFile)
          : Boolean(parsedPreview && parsedPreview.type !== 'invalid');
      }
      return Boolean(caption.trim() || feeling);
    }
    return Boolean(caption.trim() || feeling);
  })();

  const modalTitle = feelingPickerOpen
    ? 'How are you feeling?'
    : kind === 'story'
      ? 'Create story'
      : kind === 'reel'
        ? 'Create reel'
        : 'Create post';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4"
          onClick={handleRequestClose}
        >
          <motion.div
            initial={{ y: 28, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
            className="w-full sm:max-w-[520px] bg-white rounded-t-3xl sm:rounded-2xl border border-[#CED0D4]/80 shadow-2xl flex flex-col max-h-[92dvh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile Drag Handle */}
            <div className="w-10 h-1 rounded-full bg-[#CED0D4] mx-auto mt-2 sm:hidden shrink-0" />

            {/* Authentic Facebook Centered Header */}
            <div className="relative px-4 py-3.5 border-b border-[#E4E6EB] flex items-center justify-center shrink-0">
              {feelingPickerOpen && (
                <button
                  type="button"
                  onClick={() => setFeelingPickerOpen(false)}
                  aria-label="Back to post composer"
                  className="absolute left-3.5 w-9 h-9 rounded-full bg-[#E4E6EB] hover:bg-[#D8DADF] text-[#050505] flex items-center justify-center transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
              )}
              <h2 className="font-display text-[18px] sm:text-[20px] font-bold text-[#050505]">
                {modalTitle}
              </h2>
              <button
                type="button"
                onClick={handleRequestClose}
                aria-label="Close create composer"
                className="absolute right-3.5 w-9 h-9 rounded-full bg-[#E4E6EB] hover:bg-[#D8DADF] text-[#050505] flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {feelingPickerOpen ? (
              <div className="p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] overflow-y-auto space-y-2">
                {feeling && (
                  <button
                    type="button"
                    onClick={() => {
                      setFeeling('');
                      setFeelingPickerOpen(false);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F0F2F5] hover:bg-[#E4E6EB] text-xs font-semibold text-[#E41E3F] flex items-center justify-between transition-colors"
                  >
                    <span>Clear current feeling</span>
                    <X className="w-4 h-4" />
                  </button>
                )}
                <div className="grid grid-cols-2 gap-2">
                  {FB_FEELING_ITEMS.map((item) => {
                    const selected = feeling === item.value || feeling === item.label;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => {
                          setFeeling(item.value);
                          setFeelingPickerOpen(false);
                        }}
                        className={`min-h-[48px] px-3 py-2 rounded-xl flex items-center gap-2.5 text-left transition-colors ${
                          selected
                            ? 'bg-[#E7F3FF] ring-1 ring-[#1877F2]/40'
                            : 'hover:bg-[#F0F2F5]'
                        }`}
                      >
                        <span className="w-9 h-9 rounded-full bg-[#F0F2F5] flex items-center justify-center shrink-0">
                          <AppleEmoji emoji={item.emoji} sizeClassName="w-5 h-5" eager />
                        </span>
                        <span className="text-[13px] font-semibold text-[#050505] truncate flex-1">
                          {item.label}
                        </span>
                        {selected && <Check className="w-4 h-4 text-[#1877F2] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <form
                onSubmit={handlePublish}
                className="flex flex-col flex-1 min-h-0"
              >
                <div className="px-4 pt-3.5 pb-3 overflow-y-auto space-y-3 flex-1 min-h-0">
                  {/* Author Header Row (Facebook Identity + Audience Box) */}
                  <div className="flex items-center gap-3">
                    <AssetImage
                      src={student.avatarUrl}
                      alt={student.fullName}
                      className="w-10 h-10 rounded-full object-cover border border-[#E4E6EB] bg-[#F0F2F5] shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] leading-snug text-[#050505] flex flex-wrap items-center gap-x-1">
                        <span className="font-semibold">{student.fullName}</span>
                        {student.isVerified && <VerifiedBadge size="xs" />}
                        {feeling && (
                          <span className="font-normal text-[#050505]">
                            is{' '}
                            <button
                              type="button"
                              onClick={() => setFeelingPickerOpen(true)}
                              className="font-semibold hover:underline inline-flex items-center gap-1"
                            >
                              <AppleEmojiText text={feeling} />
                            </button>
                          </span>
                        )}
                      </p>
                      <div className="mt-0.5 flex items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#E4E6EB] px-2 py-0.5 text-[11px] font-semibold text-[#050505]">
                          <Globe className="w-3 h-3" />
                          <span>Campus</span>
                        </span>
                        {kind === 'story' && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#E7F3FF] px-2 py-0.5 text-[11px] font-semibold text-[#1877F2]">
                            <Sparkles className="w-3 h-3" />
                            <span>24h Story</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {error && (
                    <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-[#E41E3F]">
                      {error}
                    </div>
                  )}

                  {/* Story Media Mode Switcher */}
                  {kind === 'story' && (
                    <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F0F2F5]">
                      {(
                        [
                          { id: 'photo', label: 'Photo Story' },
                          { id: 'video', label: 'Video Story' },
                          { id: 'text', label: 'Text Story' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setStoryMediaMode(opt.id);
                            setError(null);
                          }}
                          className={`min-h-[36px] rounded-lg text-xs font-semibold transition-colors ${
                            storyMediaMode === opt.id
                              ? 'bg-white text-[#050505] shadow-2xs'
                              : 'text-[#65676B] hover:text-[#050505]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Borderless Facebook Textarea */}
                  <div className="relative">
                    <textarea
                      ref={textareaRef}
                      id="post-caption"
                      rows={isPureTextPost ? 4 : 2}
                      value={caption}
                      onChange={(e) => setCaption(e.target.value)}
                      maxLength={SCHEMA_LIMITS.captionMax}
                      placeholder={
                        kind === 'story'
                          ? `Add text to your story, ${firstName}...`
                          : kind === 'reel'
                            ? `Describe your reel, ${firstName}...`
                            : `What's on your mind, ${firstName}?`
                      }
                      className={`w-full bg-transparent text-[#050505] placeholder:text-[#65676B] focus:outline-none resize-none leading-relaxed ${
                        isPureTextPost && caption.length < 110
                          ? 'text-[19px] sm:text-[21px]'
                          : 'text-[15px]'
                      }`}
                    />
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] font-mono-tabular text-[#65676B]">
                        {caption.length > 0 ? `${caption.length}/${SCHEMA_LIMITS.captionMax}` : ''}
                      </span>
                      <button
                        type="button"
                        onClick={() => setEmojiPickerOpen((prev) => !prev)}
                        aria-label="Insert Apple emoji"
                        title="Insert iOS emoji"
                        className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                          emojiPickerOpen
                            ? 'bg-[#E7F3FF] text-[#1877F2]'
                            : 'text-[#65676B] hover:bg-[#F0F2F5] hover:text-[#050505]'
                        }`}
                      >
                        <Smile className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {/* Inline Apple iOS Emoji Picker */}
                  <AnimatePresence>
                    {emojiPickerOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.16 }}
                        className="overflow-hidden"
                      >
                        <AppleEmojiPicker
                          onSelect={handleInsertEmoji}
                          onClose={() => setEmojiPickerOpen(false)}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Framed Photo Attachment Box */}
                  {showPhotoSection && (
                    <div className="rounded-xl border border-[#CED0D4] p-2 bg-white relative">
                      {!photoPreview ? (
                        <div className="relative">
                          {kind === 'photo' && (
                            <button
                              type="button"
                              onClick={() => {
                                clearPhotoState();
                                setKind('text');
                              }}
                              aria-label="Close photo box"
                              className="absolute top-2 right-2 z-10 w-8 h-8 rounded-full bg-white border border-[#E4E6EB] text-[#65676B] hover:bg-[#F0F2F5] flex items-center justify-center shadow-2xs"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                          <label className="rounded-lg bg-[#F7F8FA] hover:bg-[#EBEDF0] p-7 flex flex-col items-center justify-center gap-2 text-center cursor-pointer transition-colors">
                            <span className="w-11 h-11 rounded-full bg-[#E4E6EB] text-[#050505] flex items-center justify-center">
                              <ImagePlus className="w-5 h-5" />
                            </span>
                            <span className="text-[15px] font-semibold text-[#050505]">
                              Add Photos
                            </span>
                            <span className="text-xs text-[#65676B]">
                              Tap to pick a photo from your device
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handlePhotoSelect}
                              className="hidden"
                            />
                          </label>
                        </div>
                      ) : (
                        <div className="relative rounded-lg overflow-hidden bg-[#F0F2F5]">
                          <img
                            src={photoPreview}
                            alt="Selected photo preview"
                            className="w-full max-h-64 object-cover"
                          />
                          <div className="absolute top-2 right-2 flex items-center gap-1.5">
                            <label className="px-2.5 py-1.5 rounded-lg bg-white/95 hover:bg-white text-[#050505] text-xs font-semibold shadow-sm cursor-pointer">
                              Replace
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handlePhotoSelect}
                                className="hidden"
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                clearPhotoState();
                                if (kind === 'photo') setKind('text');
                              }}
                              aria-label="Remove photo"
                              className="w-8 h-8 rounded-full bg-white/95 hover:bg-white text-[#050505] flex items-center justify-center shadow-sm"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                          {photoReady && (
                            <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-black/65 text-white text-[11px] font-medium">
                              Ready to post
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Framed Video / Reel Attachment Box */}
                  {showVideoSection && (
                    <div className="rounded-xl border border-[#CED0D4] p-2.5 bg-white space-y-2.5">
                      <div className="flex items-center gap-1.5">
                        <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#F0F2F5] flex-1">
                          <button
                            type="button"
                            onClick={() => setVideoMode('upload')}
                            className={`py-1.5 rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
                              videoMode === 'upload'
                                ? 'bg-white text-[#050505] shadow-2xs'
                                : 'text-[#65676B]'
                            }`}
                          >
                            <Upload className="w-3.5 h-3.5" />
                            Upload Video
                          </button>
                          <button
                            type="button"
                            onClick={() => setVideoMode('url')}
                            className={`py-1.5 rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
                              videoMode === 'url'
                                ? 'bg-white text-[#050505] shadow-2xs'
                                : 'text-[#65676B]'
                            }`}
                          >
                            <LinkIcon className="w-3.5 h-3.5" />
                            Video Link
                          </button>
                        </div>
                        {kind === 'reel' && (
                          <button
                            type="button"
                            onClick={() => {
                              clearVideoState();
                              setKind('text');
                            }}
                            aria-label="Close video box"
                            className="w-8 h-8 rounded-full bg-[#F0F2F5] hover:bg-[#E4E6EB] text-[#65676B] flex items-center justify-center shrink-0"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      {videoMode === 'upload' ? (
                        !videoPreviewUrl ? (
                          <label className="rounded-lg bg-[#F7F8FA] hover:bg-[#EBEDF0] p-6 flex flex-col items-center justify-center gap-2 text-center cursor-pointer transition-colors">
                            <span className="w-11 h-11 rounded-full bg-[#E4E6EB] text-[#050505] flex items-center justify-center">
                              <Clapperboard className="w-5 h-5" />
                            </span>
                            <span className="text-[14px] font-semibold text-[#050505]">
                              Add Video
                            </span>
                            <span className="text-xs text-[#65676B]">
                              MP4, WebM, MOV, or MKV · fast upload
                            </span>
                            <input
                              type="file"
                              accept="video/*"
                              onChange={handleVideoSelect}
                              className="hidden"
                            />
                          </label>
                        ) : (
                          <div className="space-y-2">
                            <div className="relative rounded-lg overflow-hidden bg-slate-950">
                              <video
                                src={videoPreviewUrl}
                                controls
                                className="w-full max-h-56 object-contain"
                              />
                              <button
                                type="button"
                                onClick={clearVideoState}
                                disabled={submitting}
                                aria-label="Remove video"
                                className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white text-[#050505] flex items-center justify-center shadow-sm disabled:opacity-50"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                            {videoFile && (
                              <div className="flex items-center justify-between text-xs text-[#65676B] px-1">
                                <span className="truncate">{videoFile.name}</span>
                                <span className="font-mono-tabular shrink-0 ml-2">
                                  {(videoFile.size / (1024 * 1024)).toFixed(1)} MB
                                </span>
                              </div>
                            )}
                            {uploadProgress !== null && (
                              <div className="space-y-1 px-0.5">
                                <div className="flex items-center justify-between text-xs font-medium text-[#050505]">
                                  <span>
                                    {uploadProgress < 96
                                      ? 'Uploading video...'
                                      : 'Publishing post...'}
                                  </span>
                                  <span className="font-mono-tabular">{uploadProgress}%</span>
                                </div>
                                <div className="w-full h-2 rounded-full bg-[#E4E6EB] overflow-hidden">
                                  <div
                                    className="h-full bg-[#1877F2] transition-all duration-150"
                                    style={{ width: `${uploadProgress}%` }}
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        )
                      ) : (
                        <div className="space-y-2">
                          <input
                            type="url"
                            value={externalVideoUrl}
                            onChange={(e) => setExternalVideoUrl(e.target.value)}
                            maxLength={SCHEMA_LIMITS.externalUrlMax}
                            placeholder="Paste YouTube, Google Drive, or direct video link..."
                            className="w-full h-10 px-3 rounded-lg border border-[#CED0D4] text-sm text-[#050505] focus:outline-none focus:border-[#1877F2]"
                          />
                          {parsedPreview &&
                            (parsedPreview.type === 'youtube' || parsedPreview.type === 'drive') && (
                              <div className="aspect-video rounded-lg overflow-hidden border border-[#E4E6EB] bg-slate-950">
                                <iframe
                                  src={parsedPreview.embedUrl}
                                  title="Video link preview"
                                  className="w-full h-full"
                                  allowFullScreen
                                />
                              </div>
                            )}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Facebook Bottom Dock: "Add to your post" + Full-Width Post CTA */}
                <div className="px-4 pt-2 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:pb-4 border-t border-[#F0F2F5] bg-white space-y-3 shrink-0">
                  <div className="rounded-xl border border-[#CED0D4] px-3.5 py-2 flex items-center justify-between gap-2 shadow-2xs">
                    <span className="text-[13.5px] font-semibold text-[#050505]">
                      Add to your post
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setKind('photo');
                          setError(null);
                        }}
                        title="Photo"
                        aria-label="Add Photo"
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                          kind === 'photo'
                            ? 'bg-emerald-50 ring-1 ring-[#45BD62]/40'
                            : 'hover:bg-[#F0F2F5]'
                        }`}
                      >
                        <ImagePlus className="w-5 h-5 text-[#45BD62]" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setKind('reel');
                          setError(null);
                        }}
                        title="Video / Reel"
                        aria-label="Add Video or Reel"
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                          kind === 'reel'
                            ? 'bg-rose-50 ring-1 ring-[#F3425F]/40'
                            : 'hover:bg-[#F0F2F5]'
                        }`}
                      >
                        <Clapperboard className="w-5 h-5 text-[#F3425F]" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setKind('story');
                          setError(null);
                        }}
                        title="24h Story"
                        aria-label="Create 24h Story"
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                          kind === 'story'
                            ? 'bg-[#E7F3FF] ring-1 ring-[#1877F2]/40'
                            : 'hover:bg-[#F0F2F5]'
                        }`}
                      >
                        <Sparkles className="w-5 h-5 text-[#1877F2]" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setFeelingPickerOpen(true)}
                        title="Feeling / Activity"
                        aria-label="Add Feeling or Activity"
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                          feeling
                            ? 'bg-amber-50 ring-1 ring-[#F7B928]/40'
                            : 'hover:bg-[#F0F2F5]'
                        }`}
                      >
                        <Smile className="w-5 h-5 text-[#F7B928]" />
                      </button>
                    </div>
                  </div>

                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.985 }}
                    disabled={!canSubmit}
                    className="w-full h-11 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] disabled:bg-[#E4E6EB] disabled:text-[#BCC0C4] text-white text-[15px] font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{kind === 'story' ? 'Sharing Story...' : 'Posting...'}</span>
                      </>
                    ) : kind === 'story' ? (
                      'Share to Story'
                    ) : (
                      'Post'
                    )}
                  </motion.button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
