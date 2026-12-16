import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  BarChart3,
  Check,
  Clapperboard,
  Globe,
  ImagePlus,
  Link as LinkIcon,
  Loader2,
  MapPin,
  Plus,
  Search,
  Smile,
  Sparkles,
  Upload,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  POST_BG_PRESETS,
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
  allStudents?: StudentProfile[];
  groupContext?: { id: string; name: string } | null;
  onClose: () => void;
  onPublished: (message: string) => void;
}

type ComposerSubView = 'main' | 'feeling' | 'tag' | 'location';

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

const CAMPUS_LOCATIONS: string[] = [
  'Main Campus',
  'Central Library',
  'Computer Lab',
  'Science Lab',
  'Auditorium',
  'Sports Ground',
  'Student Canteen',
  'Robotics Club Room',
];

export const CreatePostModal: React.FC<CreatePostModalProps> = ({
  open,
  initialKind = 'photo',
  initialOpenFeeling = false,
  student,
  allStudents = [],
  groupContext = null,
  onClose,
  onPublished,
}) => {
  const [kind, setKind] = useState<PostKind>(initialKind === 'icon' ? 'text' : initialKind);
  const [subView, setSubView] = useState<ComposerSubView>('main');
  const [caption, setCaption] = useState('');
  const [feeling, setFeeling] = useState('');
  const [bgStyle, setBgStyle] = useState('');
  const [location, setLocation] = useState('');
  const [customLocation, setCustomLocation] = useState('');
  const [taggedUids, setTaggedUids] = useState<string[]>([]);
  const [tagSearch, setTagSearch] = useState('');
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false);

  // Poll builder state
  const [pollEnabled, setPollEnabled] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState<string[]>(['', '']);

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
    setSubView('main');
    setCaption('');
    setFeeling('');
    setBgStyle('');
    setLocation('');
    setCustomLocation('');
    setTaggedUids([]);
    setTagSearch('');
    setPollEnabled(false);
    setPollQuestion('');
    setPollOptions(['', '']);
    setEmojiPickerOpen(false);
    setUploadProgress(null);
    setSubmitting(false);
    setError(null);
  };

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      resetForm();
      setKind(initialKind === 'icon' ? 'text' : initialKind);
      setSubView(initialOpenFeeling ? 'feeling' : 'main');
    } else if (!open && wasOpenRef.current) {
      resetForm();
    }
    wasOpenRef.current = open;
  }, [open, initialKind, initialOpenFeeling]);

  const handleRequestClose = () => {
    resetForm();
    onClose();
  };

  const classmates = useMemo(() => {
    const q = tagSearch.trim().toLowerCase();
    return allStudents
      .filter((s) => s.uid !== student.uid)
      .filter(
        (s) =>
          !q ||
          s.fullName.toLowerCase().includes(q) ||
          s.gradeClass.toLowerCase().includes(q) ||
          s.schoolId.toLowerCase().includes(q)
      );
  }, [allStudents, student.uid, tagSearch]);

  const taggedStudents = useMemo(
    () =>
      taggedUids
        .map((uid) => allStudents.find((s) => s.uid === uid))
        .filter((s): s is StudentProfile => Boolean(s)),
    [taggedUids, allStudents]
  );

  const toggleTagUid = (uid: string) => {
    setTaggedUids((prev) =>
      prev.includes(uid)
        ? prev.filter((id) => id !== uid)
        : prev.length < 10
          ? [...prev, uid]
          : prev
    );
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
    setBgStyle('');
    setPollEnabled(false);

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
    setBgStyle('');
    setPollEnabled(false);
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

  const validPollOptions = pollOptions
    .map((o) => o.trim().slice(0, SCHEMA_LIMITS.pollOptionMax))
    .filter(Boolean);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const myAttempt = ++attemptIdRef.current;
    setError(null);
    setSubmitting(true);

    const commonMeta = {
      feeling,
      location,
      taggedUids: taggedStudents.map((s) => s.uid),
      taggedNames: taggedStudents.map((s) => s.fullName),
      ...(groupContext ? { groupId: groupContext.id, groupName: groupContext.name } : {}),
    };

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
          ...commonMeta,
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
              ...commonMeta,
              externalVideoUrl: result.streamUrl,
              videoSourceType: 'link',
            });
          } else {
            await createCampusPost(student, {
              kind: 'reel',
              caption,
              ...commonMeta,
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
            ...commonMeta,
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
            ...commonMeta,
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
                ...commonMeta,
                externalVideoUrl: result.streamUrl,
                videoSourceType: 'link',
              });
            } else {
              await createCampusPost(student, {
                kind: 'story',
                caption,
                ...commonMeta,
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
              ...commonMeta,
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
            bgStyle,
            ...commonMeta,
            videoSourceType: 'none',
          });
        }
        if (attemptIdRef.current !== myAttempt) return;
        onPublished('Story shared! Visible in Stories for 24 hours.');
      } else {
        if (pollEnabled) {
          if (validPollOptions.length < 2) {
            throw new Error('Please add at least 2 poll options.');
          }
          await createCampusPost(student, {
            kind: 'text',
            caption,
            ...commonMeta,
            pollQuestion: pollQuestion.trim() || caption.trim() || 'Campus Poll',
            pollOptions: validPollOptions,
            videoSourceType: 'none',
          });
          if (attemptIdRef.current !== myAttempt) return;
          onPublished('Poll published to your feed.');
        } else {
          if (!caption.trim() && !feeling) {
            throw new Error('Please write something before posting.');
          }
          await createCampusPost(student, {
            kind: 'text',
            caption,
            bgStyle: caption.trim().length <= 180 ? bgStyle : '',
            ...commonMeta,
            videoSourceType: 'none',
          });
          if (attemptIdRef.current !== myAttempt) return;
          onPublished('Post published.');
        }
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
  const isPureTextPost = !showPhotoSection && !showVideoSection && !pollEnabled;
  const activeBgPreset = POST_BG_PRESETS.find((b) => b.id === bgStyle) || POST_BG_PRESETS[0];
  const hasColoredBg = Boolean(isPureTextPost && bgStyle && caption.length <= 180);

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
    if (pollEnabled) {
      return validPollOptions.length >= 2 && Boolean(pollQuestion.trim() || caption.trim());
    }
    return Boolean(caption.trim() || feeling);
  })();

  const modalTitle =
    subView === 'feeling'
      ? 'How are you feeling?'
      : subView === 'tag'
        ? 'Tag classmates'
        : subView === 'location'
          ? 'Check in'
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
            className="w-full sm:max-w-[530px] bg-white rounded-t-3xl sm:rounded-2xl border border-[#CED0D4]/80 shadow-2xl flex flex-col max-h-[92dvh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile Drag Handle */}
            <div className="w-10 h-1 rounded-full bg-[#CED0D4] mx-auto mt-2 sm:hidden shrink-0" />

            {/* Authentic Facebook Centered Header */}
            <div className="relative px-4 py-3.5 border-b border-[#E4E6EB] flex items-center justify-center shrink-0">
              {subView !== 'main' && (
                <button
                  type="button"
                  onClick={() => setSubView('main')}
                  aria-label="Back to post composer"
                  className="absolute left-3 w-10 h-10 sm:w-9 sm:h-9 rounded-full bg-[#E4E6EB] hover:bg-[#D8DADF] text-[#050505] flex items-center justify-center transition-colors"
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
                className="absolute right-3 w-10 h-10 sm:w-9 sm:h-9 rounded-full bg-[#E4E6EB] hover:bg-[#D8DADF] text-[#050505] flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {subView === 'feeling' ? (
              <div className="p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] overflow-y-auto overscroll-contain space-y-2">
                {feeling && (
                  <button
                    type="button"
                    onClick={() => {
                      setFeeling('');
                      setSubView('main');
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
                          setSubView('main');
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
            ) : subView === 'tag' ? (
              <div className="p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] overflow-y-auto overscroll-contain space-y-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#65676B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={tagSearch}
                    onChange={(e) => setTagSearch(e.target.value)}
                    placeholder="Search classmates to tag..."
                    className="w-full h-10 pl-9 pr-4 rounded-full bg-[#F0F2F5] text-sm text-[#050505] placeholder:text-[#65676B] focus:outline-none focus:ring-2 focus:ring-[#1877F2]/30"
                  />
                </div>
                {taggedStudents.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {taggedStudents.map((t) => (
                      <button
                        key={t.uid}
                        type="button"
                        onClick={() => toggleTagUid(t.uid)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E7F3FF] text-[#1877F2] text-xs font-semibold"
                      >
                        <span>{t.fullName}</span>
                        <X className="w-3.5 h-3.5" />
                      </button>
                    ))}
                  </div>
                )}
                <div className="space-y-1 max-h-72 overflow-y-auto">
                  {classmates.map((person) => {
                    const checked = taggedUids.includes(person.uid);
                    return (
                      <button
                        key={person.uid}
                        type="button"
                        onClick={() => toggleTagUid(person.uid)}
                        className={`w-full min-h-[48px] px-2.5 py-2 rounded-xl flex items-center gap-3 text-left transition-colors ${
                          checked ? 'bg-[#E7F3FF]' : 'hover:bg-[#F0F2F5]'
                        }`}
                      >
                        <AssetImage
                          src={person.avatarUrl}
                          alt={person.fullName}
                          className="w-9 h-9 rounded-full object-cover border border-[#E4E6EB]"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-[#050505] truncate">
                            {person.fullName}
                          </p>
                          <p className="text-xs text-[#65676B] truncate">{person.gradeClass}</p>
                        </div>
                        <span
                          className={`w-5 h-5 rounded-md border flex items-center justify-center ${
                            checked
                              ? 'bg-[#1877F2] border-[#1877F2] text-white'
                              : 'border-[#CED0D4] bg-white'
                          }`}
                        >
                          {checked && <Check className="w-3.5 h-3.5" />}
                        </span>
                      </button>
                    );
                  })}
                  {classmates.length === 0 && (
                    <p className="text-center text-xs text-[#65676B] py-6">
                      No classmates match that search.
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setSubView('main')}
                  className="w-full h-10 rounded-lg bg-[#1877F2] text-white text-sm font-semibold hover:bg-[#166FE5]"
                >
                  Done ({taggedStudents.length} tagged)
                </button>
              </div>
            ) : subView === 'location' ? (
              <div className="p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] overflow-y-auto overscroll-contain space-y-3">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (customLocation.trim()) {
                      setLocation(customLocation.trim().slice(0, SCHEMA_LIMITS.locationMax));
                      setSubView('main');
                    }
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={customLocation}
                    onChange={(e) => setCustomLocation(e.target.value)}
                    maxLength={SCHEMA_LIMITS.locationMax}
                    placeholder="Type a campus spot or city..."
                    className="flex-1 h-10 px-3.5 rounded-xl bg-[#F0F2F5] text-sm text-[#050505] focus:outline-none focus:ring-2 focus:ring-[#1877F2]/30"
                  />
                  <button
                    type="submit"
                    disabled={!customLocation.trim()}
                    className="h-10 px-4 rounded-xl bg-[#1877F2] text-white text-xs font-semibold disabled:opacity-50"
                  >
                    Set
                  </button>
                </form>
                {location && (
                  <button
                    type="button"
                    onClick={() => {
                      setLocation('');
                      setSubView('main');
                    }}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#F0F2F5] hover:bg-[#E4E6EB] text-xs font-semibold text-[#E41E3F] flex items-center justify-between"
                  >
                    <span>Remove check-in ({location})</span>
                    <X className="w-4 h-4" />
                  </button>
                )}
                <div className="space-y-1">
                  {CAMPUS_LOCATIONS.map((spot) => (
                    <button
                      key={spot}
                      type="button"
                      onClick={() => {
                        setLocation(spot);
                        setSubView('main');
                      }}
                      className={`w-full min-h-[44px] px-3 py-2 rounded-xl flex items-center gap-3 text-left transition-colors ${
                        location === spot ? 'bg-[#E7F3FF]' : 'hover:bg-[#F0F2F5]'
                      }`}
                    >
                      <span className="w-8 h-8 rounded-full bg-rose-50 text-[#F5533D] flex items-center justify-center shrink-0">
                        <MapPin className="w-4 h-4" />
                      </span>
                      <span className="text-sm font-semibold text-[#050505] flex-1">{spot}</span>
                      {location === spot && <Check className="w-4 h-4 text-[#1877F2]" />}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <form
                onSubmit={handlePublish}
                className="flex flex-col flex-1 min-h-0"
              >
                <div className="px-4 pt-3.5 pb-3 overflow-y-auto overscroll-contain space-y-3 flex-1 min-h-0">
                  {/* Author Header Row (Facebook Identity + Context + Audience) */}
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
                              onClick={() => setSubView('feeling')}
                              className="font-semibold hover:underline inline-flex items-center gap-1"
                            >
                              <AppleEmojiText text={feeling} />
                            </button>
                          </span>
                        )}
                        {taggedStudents.length > 0 && (
                          <span className="font-normal text-[#050505]">
                            with{' '}
                            <button
                              type="button"
                              onClick={() => setSubView('tag')}
                              className="font-semibold hover:underline"
                            >
                              {taggedStudents.length === 1
                                ? taggedStudents[0].fullName
                                : `${taggedStudents[0].fullName} and ${taggedStudents.length - 1} ${
                                    taggedStudents.length - 1 === 1 ? 'other' : 'others'
                                  }`}
                            </button>
                          </span>
                        )}
                        {location && (
                          <span className="font-normal text-[#050505]">
                            at{' '}
                            <button
                              type="button"
                              onClick={() => setSubView('location')}
                              className="font-semibold hover:underline"
                            >
                              {location}
                            </button>
                          </span>
                        )}
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#E4E6EB] px-2 py-0.5 text-[11px] font-semibold text-[#050505]">
                          {groupContext ? (
                            <>
                              <Users className="w-3 h-3" />
                              <span className="truncate max-w-[160px]">{groupContext.name}</span>
                            </>
                          ) : (
                            <>
                              <Globe className="w-3 h-3" />
                              <span>Campus</span>
                            </>
                          )}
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

                  {/* Borderless or Colored-Background Facebook Composer Box */}
                  <div className="relative">
                    {hasColoredBg ? (
                      <div
                        className={`rounded-2xl ${activeBgPreset.className} min-h-[210px] px-6 py-8 flex items-center justify-center shadow-inner transition-colors`}
                      >
                        <textarea
                          ref={textareaRef}
                          id="post-caption"
                          rows={4}
                          value={caption}
                          onChange={(e) => setCaption(e.target.value)}
                          maxLength={SCHEMA_LIMITS.captionMax}
                          placeholder={`What's on your mind, ${firstName}?`}
                          className={`w-full bg-transparent text-center font-bold text-[22px] sm:text-[24px] leading-snug focus:outline-none resize-none ${activeBgPreset.textClass} placeholder:opacity-75`}
                        />
                      </div>
                    ) : (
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
                              : pollEnabled
                                ? `Add a note about this poll (optional)...`
                                : `What's on your mind, ${firstName}?`
                        }
                        className={`w-full bg-transparent text-[#050505] placeholder:text-[#65676B] focus:outline-none resize-none leading-relaxed ${
                          isPureTextPost && caption.length < 110
                            ? 'text-[19px] sm:text-[21px]'
                            : 'text-[15px]'
                        }`}
                      />
                    )}

                    {/* Aa Background Color Palette + Emoji Trigger */}
                    <div className="flex items-center justify-between gap-2 pt-1.5">
                      {isPureTextPost && caption.length <= 180 ? (
                        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                          <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#F7B125] via-[#F33E58] to-[#1877F2] text-white text-[11px] font-bold flex items-center justify-center shrink-0 shadow-2xs">
                            Aa
                          </span>
                          {POST_BG_PRESETS.map((preset) => (
                            <button
                              key={preset.id || 'plain'}
                              type="button"
                              onClick={() => setBgStyle(preset.id)}
                              title={preset.label}
                              aria-label={preset.label}
                              className={`w-6 h-6 rounded-lg shrink-0 transition-transform ${
                                preset.swatchClass
                              } ${
                                bgStyle === preset.id
                                  ? 'ring-2 ring-offset-1 ring-[#1877F2] scale-110'
                                  : 'hover:scale-105'
                              }`}
                            />
                          ))}
                        </div>
                      ) : (
                        <span className="text-[11px] font-mono-tabular text-[#65676B]">
                          {caption.length > 0 ? `${caption.length}/${SCHEMA_LIMITS.captionMax}` : ''}
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => setEmojiPickerOpen((prev) => !prev)}
                        aria-label="Insert Apple emoji"
                        title="Insert iOS emoji"
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors ${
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

                  {/* Facebook Poll Builder */}
                  {pollEnabled && kind === 'text' && (
                    <div className="rounded-xl border border-[#CED0D4] p-3 bg-[#F7F8FA] space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#050505] inline-flex items-center gap-1.5">
                          <BarChart3 className="w-4 h-4 text-[#1877F2]" />
                          Campus Poll
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setPollEnabled(false);
                            setPollQuestion('');
                            setPollOptions(['', '']);
                          }}
                          className="text-xs font-semibold text-[#65676B] hover:text-[#E41E3F]"
                        >
                          Remove Poll
                        </button>
                      </div>
                      <input
                        type="text"
                        value={pollQuestion}
                        onChange={(e) => setPollQuestion(e.target.value)}
                        maxLength={SCHEMA_LIMITS.pollQuestionMax}
                        placeholder="Ask a question..."
                        className="w-full h-10 px-3 rounded-lg bg-white border border-[#CED0D4] text-sm font-medium text-[#050505] focus:outline-none focus:border-[#1877F2]"
                      />
                      <div className="space-y-1.5">
                        {pollOptions.map((opt, idx) => (
                          <div key={idx} className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={opt}
                              onChange={(e) => {
                                const next = [...pollOptions];
                                next[idx] = e.target.value;
                                setPollOptions(next);
                              }}
                              maxLength={SCHEMA_LIMITS.pollOptionMax}
                              placeholder={`Option ${idx + 1}`}
                              className="flex-1 h-9 px-3 rounded-lg bg-white border border-[#CED0D4] text-sm text-[#050505] focus:outline-none focus:border-[#1877F2]"
                            />
                            {pollOptions.length > 2 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setPollOptions((prev) => prev.filter((_, i) => i !== idx))
                                }
                                aria-label="Remove option"
                                className="w-9 h-9 rounded-lg hover:bg-[#E4E6EB] text-[#65676B] flex items-center justify-center"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        ))}
                        {pollOptions.length < 4 && (
                          <button
                            type="button"
                            onClick={() => setPollOptions((prev) => [...prev, ''])}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1877F2] hover:underline px-1 pt-0.5"
                          >
                            <Plus className="w-3.5 h-3.5" /> Add option
                          </button>
                        )}
                      </div>
                    </div>
                  )}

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
                  <div className="rounded-xl border border-[#CED0D4] px-3 py-1.5 flex items-center justify-between gap-2 shadow-2xs">
                    <span className="text-[13px] font-semibold text-[#050505] shrink-0">
                      Add to your post
                    </span>
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setKind('photo');
                          setPollEnabled(false);
                          setBgStyle('');
                          setError(null);
                        }}
                        title="Photo"
                        aria-label="Add Photo"
                        className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                          kind === 'photo'
                            ? 'bg-emerald-50 ring-1 ring-[#45BD62]/40'
                            : 'hover:bg-[#F0F2F5]'
                        }`}
                      >
                        <ImagePlus className="w-[18px] h-[18px] text-[#45BD62]" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setKind('reel');
                          setPollEnabled(false);
                          setBgStyle('');
                          setError(null);
                        }}
                        title="Video / Reel"
                        aria-label="Add Video or Reel"
                        className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                          kind === 'reel'
                            ? 'bg-rose-50 ring-1 ring-[#F3425F]/40'
                            : 'hover:bg-[#F0F2F5]'
                        }`}
                      >
                        <Clapperboard className="w-[18px] h-[18px] text-[#F3425F]" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setSubView('tag')}
                        title="Tag Classmates"
                        aria-label="Tag Classmates"
                        className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                          taggedUids.length > 0
                            ? 'bg-[#E7F3FF] ring-1 ring-[#1877F2]/40'
                            : 'hover:bg-[#F0F2F5]'
                        }`}
                      >
                        <UserPlus className="w-[18px] h-[18px] text-[#1877F2]" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setSubView('feeling')}
                        title="Feeling / Activity"
                        aria-label="Add Feeling or Activity"
                        className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                          feeling
                            ? 'bg-amber-50 ring-1 ring-[#F7B928]/40'
                            : 'hover:bg-[#F0F2F5]'
                        }`}
                      >
                        <Smile className="w-[18px] h-[18px] text-[#F7B928]" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setSubView('location')}
                        title="Check in"
                        aria-label="Check in location"
                        className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                          location
                            ? 'bg-rose-50 ring-1 ring-[#F5533D]/40'
                            : 'hover:bg-[#F0F2F5]'
                        }`}
                      >
                        <MapPin className="w-[18px] h-[18px] text-[#F5533D]" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          clearPhotoState();
                          clearVideoState();
                          setKind('text');
                          setBgStyle('');
                          setPollEnabled((prev) => !prev);
                          setError(null);
                        }}
                        title="Poll"
                        aria-label="Create Poll"
                        className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                          pollEnabled
                            ? 'bg-teal-50 ring-1 ring-teal-500/40'
                            : 'hover:bg-[#F0F2F5]'
                        }`}
                      >
                        <BarChart3 className="w-[18px] h-[18px] text-teal-600" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setKind('story');
                          setPollEnabled(false);
                          setError(null);
                        }}
                        title="24h Story"
                        aria-label="Create 24h Story"
                        className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                          kind === 'story'
                            ? 'bg-[#E7F3FF] ring-1 ring-[#1877F2]/40'
                            : 'hover:bg-[#F0F2F5]'
                        }`}
                      >
                        <Sparkles className="w-[18px] h-[18px] text-[#1877F2]" />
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
