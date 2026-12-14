import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Camera,
  Clapperboard,
  FileText,
  Link as LinkIcon,
  Loader2,
  Smile,
  Upload,
  X,
} from 'lucide-react';
import {
  FEELING_OPTIONS,
  PostKind,
  SCHEMA_LIMITS,
  StudentProfile,
  VideoSourceType,
} from '../types/campus';
import {
  compressImageFile,
  isValidVideoFile,
  parseVideoUrl,
  uploadCampusReelVideo,
  uploadImageAsset,
} from '../lib/mediaPipeline';
import { createCampusPost } from '../lib/campusService';

interface CreatePostModalProps {
  open: boolean;
  initialKind?: PostKind;
  student: StudentProfile;
  onClose: () => void;
  onPublished: (message: string) => void;
}

export const CreatePostModal: React.FC<CreatePostModalProps> = ({
  open,
  initialKind = 'photo',
  student,
  onClose,
  onPublished,
}) => {
  const [kind, setKind] = useState<PostKind>(initialKind === 'icon' ? 'text' : initialKind);
  const [caption, setCaption] = useState('');
  const [feeling, setFeeling] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [videoMode, setVideoMode] = useState<'upload' | 'url'>('upload');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState('');
  const [externalVideoUrl, setExternalVideoUrl] = useState('');
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setKind(initialKind === 'icon' ? 'text' : initialKind);
      setError(null);
    }
  }, [open, initialKind]);

  const resetForm = () => {
    setCaption('');
    setFeeling('');
    setPhotoFile(null);
    setPhotoPreview('');
    setVideoFile(null);
    setVideoPreviewUrl('');
    setExternalVideoUrl('');
    setUploadProgress(null);
    setError(null);
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
    e.target.value = '';
  };

  const handleVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    if (!isValidVideoFile(file)) {
      setError('Please choose a valid video file (MP4, WebM, MOV, MKV, or OGG).');
      e.target.value = '';
      return;
    }
    if (videoPreviewUrl) URL.revokeObjectURL(videoPreviewUrl);
    setVideoFile(file);
    setVideoPreviewUrl(URL.createObjectURL(file));
    e.target.value = '';
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      if (kind === 'photo') {
        if (!photoFile) {
          throw new Error('Please choose a photo to upload.');
        }
        const compressed = await compressImageFile(photoFile, {
          maxDim: 1080,
          quality: 0.78,
        });
        const assetId = await uploadImageAsset(student.uid, 'photo', compressed);
        await createCampusPost(student, {
          kind: 'photo',
          caption,
          feeling,
          mediaAssetId: assetId,
          videoSourceType: 'none',
        });
        onPublished('Photo posted to your feed.');
      } else if (kind === 'reel') {
        if (videoMode === 'upload') {
          if (!videoFile) {
            throw new Error('Please choose a video file or switch to Video Link.');
          }
          setUploadProgress(1);
          const result = await uploadCampusReelVideo(student.uid, videoFile, (pct) => {
            setUploadProgress(pct);
          });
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
        onPublished('Reel shared to the feed.');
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
        onPublished('Post published.');
      }

      resetForm();
      onClose();
    } catch (err) {
      setUploadProgress(null);
      setError(err instanceof Error ? err.message : 'Unable to publish right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const tabOptions: { id: PostKind; label: string; icon: React.ReactNode }[] = [
    { id: 'photo', label: 'Photo', icon: <Camera className="w-4 h-4" /> },
    { id: 'reel', label: 'Reel / Video', icon: <Clapperboard className="w-4 h-4" /> },
    { id: 'text', label: 'Status', icon: <FileText className="w-4 h-4" /> },
  ];

  const parsedPreview = externalVideoUrl ? parseVideoUrl(externalVideoUrl) : null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 32, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 24, opacity: 0, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className="w-full sm:max-w-xl bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200/90 shadow-2xl flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-slate-300 mx-auto mt-2.5 sm:hidden shrink-0" />
            <div className="px-5 py-3.5 sm:py-4 border-b border-slate-200/80 flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-slate-900">Create Post</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close create composer"
                className="min-h-[38px] min-w-[38px] rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-5 pt-4">
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100">
                {tabOptions.map((tab) => {
                  const active = kind === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setKind(tab.id);
                        setError(null);
                      }}
                      className={`relative min-h-[40px] rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        active ? 'text-slate-900' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="composer-kind-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-white shadow-xs"
                        />
                      )}
                      <span className="relative z-10 inline-flex items-center gap-1.5">
                        {tab.icon}
                        <span>{tab.label}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <form onSubmit={handlePublish} className="p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:pb-5 space-y-4 overflow-y-auto">
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-[#E41E3F]">
                  {error}
                </div>
              )}

              {kind === 'photo' && (
                <div className="space-y-3">
                  {!photoPreview ? (
                    <label className="border-2 border-dashed border-[#E4E6EB] hover:border-[#1877F2] hover:bg-[#E7F3FF]/45 rounded-2xl p-8 flex flex-col items-center justify-center gap-2 text-center cursor-pointer bg-[#F0F2F5]/60 transition-all duration-200 group">
                      <Upload className="w-6 h-6 text-[#1877F2] group-hover:-translate-y-0.5 transition-transform" />
                      <span className="text-sm font-semibold text-[#050505]">Add a Photo</span>
                      <span className="text-xs text-slate-500">JPG, PNG, or WebP</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoSelect}
                        className="hidden"
                      />
                    </label>
                  ) : (
                    <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
                      <img
                        src={photoPreview}
                        alt="Selected photo preview"
                        className="w-full max-h-64 object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setPhotoFile(null);
                          setPhotoPreview('');
                        }}
                        className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-slate-900/80 text-white text-xs font-medium"
                      >
                        Change
                      </button>
                    </div>
                  )}
                </div>
              )}

              {kind === 'reel' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100">
                    <button
                      type="button"
                      onClick={() => setVideoMode('upload')}
                      className={`py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
                        videoMode === 'upload'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600'
                      }`}
                    >
                      <Upload className="w-3.5 h-3.5" />
                      Upload Video
                    </button>
                    <button
                      type="button"
                      onClick={() => setVideoMode('url')}
                      className={`py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
                        videoMode === 'url' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                      }`}
                    >
                      <LinkIcon className="w-3.5 h-3.5" />
                      Video Link
                    </button>
                  </div>

                  {videoMode === 'upload' ? (
                    !videoPreviewUrl ? (
                      <label className="border-2 border-dashed border-[#E4E6EB] hover:border-[#1877F2] hover:bg-[#E7F3FF]/45 rounded-2xl p-7 flex flex-col items-center justify-center gap-2 text-center cursor-pointer bg-[#F0F2F5]/60 transition-all duration-200 group">
                        <Clapperboard className="w-6 h-6 text-[#1877F2] group-hover:-translate-y-0.5 transition-transform" />
                        <span className="text-sm font-semibold text-[#050505]">
                          Choose a video from your device
                        </span>
                        <span className="text-xs text-[#65676B]">
                          Supports MP4, WebM, MOV, or MKV of any length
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
                        <div className="relative rounded-2xl overflow-hidden border border-[#E4E6EB] bg-slate-950">
                          <video
                            src={videoPreviewUrl}
                            controls
                            className="w-full max-h-60 object-contain"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setVideoFile(null);
                              setVideoPreviewUrl('');
                              setUploadProgress(null);
                            }}
                            disabled={submitting}
                            className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-white text-[#050505] text-xs font-semibold disabled:opacity-50"
                          >
                            Replace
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
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-xs font-medium text-[#050505]">
                              <span>Uploading video...</span>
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
                    <div className="space-y-2.5">
                      <input
                        type="url"
                        value={externalVideoUrl}
                        onChange={(e) => setExternalVideoUrl(e.target.value)}
                        maxLength={SCHEMA_LIMITS.externalUrlMax}
                        placeholder="Paste YouTube, Google Drive, or direct video link..."
                        className="w-full h-11 px-3.5 rounded-xl border border-[#E4E6EB] text-sm text-[#050505] focus:outline-none focus:border-[#1877F2]"
                      />
                      {parsedPreview &&
                        (parsedPreview.type === 'youtube' || parsedPreview.type === 'drive') && (
                          <div className="aspect-video rounded-xl overflow-hidden border border-slate-200 bg-slate-950">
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

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="post-caption" className="text-xs font-semibold text-slate-700">
                    {kind === 'text'
                      ? `What's on your mind, ${student.fullName.split(' ')[0]}?`
                      : 'Caption'}
                  </label>
                  <span className="text-xs font-mono-tabular text-slate-400">
                    {caption.length}/{SCHEMA_LIMITS.captionMax}
                  </span>
                </div>
                <textarea
                  id="post-caption"
                  rows={3}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  maxLength={SCHEMA_LIMITS.captionMax}
                  placeholder={
                    kind === 'reel'
                      ? 'Describe your video reel...'
                      : 'Write a message for your classmates...'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E6EB] text-sm text-[#050505] focus:outline-none focus:border-[#1877F2] focus:ring-2 focus:ring-[#1877F2]/15 transition-all resize-none"
                />
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-[#050505] mb-1.5">
                  <Smile className="w-3.5 h-3.5 text-[#F7B928]" />
                  <span>Feeling / Activity (Optional)</span>
                </label>
                <select
                  value={feeling}
                  onChange={(e) => setFeeling(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-[#E4E6EB] bg-white text-sm text-[#050505] focus:outline-none focus:border-[#1877F2]"
                >
                  <option value="">None</option>
                  {FEELING_OPTIONS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl border border-[#E4E6EB] text-sm font-medium text-[#050505] hover:bg-[#F0F2F5]"
                >
                  Cancel
                </button>
                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.96 }}
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1877F2] text-white text-sm font-semibold hover:bg-[#166FE5] disabled:opacity-60 shadow-xs transition-colors"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Posting...
                    </>
                  ) : (
                    'Post'
                  )}
                </motion.button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
