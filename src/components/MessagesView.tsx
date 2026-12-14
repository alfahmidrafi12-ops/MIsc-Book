import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Check,
  ImagePlus,
  Loader2,
  MessageCircle,
  Search,
  Send,
  Smile,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  ChatMessage,
  ChatThread,
  Friendship,
  SCHEMA_LIMITS,
  StudentProfile,
} from '../types/campus';
import {
  formatRelativeTime,
  getFriendshipPairId,
  getTimestampMillis,
  markChatThreadRead,
  matchesStudentSearch,
  sendDirectMessage,
  subscribeChatMessages,
} from '../lib/campusService';
import { compressImageFile, uploadImageAsset } from '../lib/mediaPipeline';
import {
  getRecentEmojis,
  IOS_EMOJI_CATEGORIES,
  saveRecentEmoji,
} from '../data/iosEmojis';
import { AssetImage } from './AssetImage';
import { MediaRenderer } from './MediaRenderer';
import { VerifiedBadge } from './VerifiedBadge';

interface PendingChatPhoto {
  dataUrl: string;
  mimeType: string;
  fileName: string;
}

interface MessagesViewProps {
  currentStudent: StudentProfile;
  students: StudentProfile[];
  friendships: Friendship[];
  threads: ChatThread[];
  selectedFriendUid: string | null;
  onSelectFriendUid: (uid: string | null) => void;
  onOpenStudentProfile: (student: StudentProfile) => void;
  onOpenFriendsTab: () => void;
  onAcceptRequestAndChat: (friendship: Friendship, requester: StudentProfile) => Promise<void>;
  onDeclineRequest: (pairId: string) => Promise<void>;
  onLightboxImage?: (src: string, title: string) => void;
  onToast: (message: string) => void;
}

export const MessagesView: React.FC<MessagesViewProps> = ({
  currentStudent,
  students,
  friendships,
  threads,
  selectedFriendUid,
  onSelectFriendUid,
  onOpenStudentProfile,
  onOpenFriendsTab,
  onAcceptRequestAndChat,
  onDeclineRequest,
  onLightboxImage,
  onToast,
}) => {
  const [search, setSearch] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [busyRequestPairId, setBusyRequestPairId] = useState<string | null>(null);

  const [pendingPhoto, setPendingPhoto] = useState<PendingChatPhoto | null>(null);
  const [preparingPhoto, setPreparingPhoto] = useState(false);

  const [emojiOpen, setEmojiOpen] = useState(false);
  const [emojiQuery, setEmojiQuery] = useState('');
  const [activeEmojiCatId, setActiveEmojiCatId] = useState<string>(IOS_EMOJI_CATEGORIES[0].id);
  const [recentEmojis, setRecentEmojis] = useState<string[]>(() => getRecentEmojis());

  const scrollAnchorRef = useRef<HTMLDivElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const draftInputRef = useRef<HTMLInputElement>(null);
  const emojiContainerRef = useRef<HTMLDivElement>(null);

  const studentsByUid = useMemo(() => {
    const map: Record<string, StudentProfile> = {};
    students.forEach((s) => {
      map[s.uid] = s;
    });
    return map;
  }, [students]);

  const incomingRequests = useMemo(
    () =>
      friendships.filter(
        (f) => f.status === 'pending' && f.recipientUid === currentStudent.uid
      ),
    [friendships, currentStudent.uid]
  );

  const acceptedFriends = useMemo(() => {
    const friendUids = new Set(
      friendships
        .filter((f) => f.status === 'accepted')
        .map((f) => f.users.find((u) => u !== currentStudent.uid))
        .filter((u): u is string => Boolean(u))
    );
    return students.filter((s) => friendUids.has(s.uid));
  }, [friendships, students, currentStudent.uid]);

  const threadByPartnerUid = useMemo(() => {
    const map: Record<string, ChatThread> = {};
    for (const t of threads) {
      const partnerUid = t.users.find((u) => u !== currentStudent.uid);
      if (partnerUid) map[partnerUid] = t;
    }
    return map;
  }, [threads, currentStudent.uid]);

  const orderedFriends = useMemo(() => {
    const filtered = acceptedFriends.filter((f) => matchesStudentSearch(f, search));
    return [...filtered].sort((a, b) => {
      const ta = threadByPartnerUid[a.uid];
      const tb = threadByPartnerUid[b.uid];
      const msA = ta ? getTimestampMillis(ta.lastMessageAt) : 0;
      const msB = tb ? getTimestampMillis(tb.lastMessageAt) : 0;
      if (msA !== msB) return msB - msA;
      return a.fullName.localeCompare(b.fullName);
    });
  }, [acceptedFriends, search, threadByPartnerUid]);

  const activeFriend = useMemo(() => {
    if (!selectedFriendUid) return null;
    return acceptedFriends.find((f) => f.uid === selectedFriendUid) || null;
  }, [acceptedFriends, selectedFriendUid]);

  const activePairId = activeFriend
    ? getFriendshipPairId(currentStudent.uid, activeFriend.uid)
    : null;
  const activeThread = activeFriend ? threadByPartnerUid[activeFriend.uid] : undefined;

  useEffect(() => {
    setEmojiOpen(false);
    setPendingPhoto(null);
  }, [activeFriend?.uid]);

  useEffect(() => {
    if (!emojiOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        emojiContainerRef.current &&
        !emojiContainerRef.current.contains(e.target as Node)
      ) {
        setEmojiOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEmojiOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [emojiOpen]);

  useEffect(() => {
    if (!activePairId) {
      setMessages([]);
      setChatError(null);
      return;
    }
    setLoadingMessages(true);
    setChatError(null);
    const unsub = subscribeChatMessages(
      activePairId,
      currentStudent.uid,
      (list) => {
        setMessages(list);
        setChatError(null);
        setLoadingMessages(false);
      },
      (err) => {
        setChatError(err.message || 'Unable to load messages.');
        setLoadingMessages(false);
      }
    );
    return unsub;
  }, [activePairId, currentStudent.uid, retryKey]);

  useEffect(() => {
    if (
      activeThread &&
      activeThread.unreadByUid === currentStudent.uid &&
      (activeThread.unreadCount || 0) > 0
    ) {
      void markChatThreadRead(currentStudent.uid, activeThread);
    }
  }, [activeThread, currentStudent.uid, messages.length]);

  useEffect(() => {
    scrollAnchorRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, activeFriend?.uid]);

  const handlePickPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setPreparingPhoto(true);
    try {
      const compressed = await compressImageFile(file, {
        maxDim: 1200,
        quality: 0.82,
      });
      setPendingPhoto({
        dataUrl: compressed.dataUrl,
        mimeType: compressed.mimeType,
        fileName: file.name,
      });
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to prepare selected image.');
    } finally {
      setPreparingPhoto(false);
    }
  };

  const handleInsertEmoji = (char: string) => {
    const input = draftInputRef.current;
    const start = input?.selectionStart ?? draft.length;
    const end = input?.selectionEnd ?? draft.length;
    const nextValue = (draft.slice(0, start) + char + draft.slice(end)).slice(
      0,
      SCHEMA_LIMITS.chatMessageMax
    );
    setDraft(nextValue);
    setRecentEmojis(saveRecentEmoji(char));

    requestAnimationFrame(() => {
      if (!input) return;
      input.focus();
      const caret = Math.min(nextValue.length, start + char.length);
      input.setSelectionRange(caret, caret);
    });
  };

  const handleSendText = async (overrideText?: string) => {
    if (!activeFriend || sending || preparingPhoto) return;
    const content = (overrideText ?? draft).trim();
    const attached = overrideText ? null : pendingPhoto;
    if (!content && !attached) return;

    setSending(true);
    setEmojiOpen(false);
    try {
      let mediaAssetId = '';
      if (attached) {
        mediaAssetId = await uploadImageAsset(currentStudent.uid, 'photo', {
          dataUrl: attached.dataUrl,
          mimeType: attached.mimeType,
        });
      }
      await sendDirectMessage(currentStudent, activeFriend.uid, content, mediaAssetId);
      if (!overrideText) {
        setDraft('');
        setPendingPhoto(null);
      }
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Could not send message.');
    } finally {
      setSending(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void handleSendText();
  };

  const emojiSearchResults = useMemo(() => {
    const q = emojiQuery.trim().toLowerCase();
    if (!q) return null;
    return IOS_EMOJI_CATEGORIES.flatMap((cat) =>
      cat.items.filter((item) => item.name.toLowerCase().includes(q) || item.char === q)
    );
  }, [emojiQuery]);

  const activeEmojiCategory = useMemo(
    () =>
      IOS_EMOJI_CATEGORIES.find((c) => c.id === activeEmojiCatId) ||
      IOS_EMOJI_CATEGORIES[0],
    [activeEmojiCatId]
  );

  const totalUnreadCount = useMemo(
    () =>
      threads.reduce(
        (sum, t) =>
          t.unreadByUid === currentStudent.uid ? sum + (t.unreadCount || 0) : sum,
        0
      ),
    [threads, currentStudent.uid]
  );

  return (
    <div className="max-w-5xl mx-auto">
      <div className="fb-card overflow-hidden grid grid-cols-1 md:grid-cols-12 h-[calc(100dvh-134px-env(safe-area-inset-bottom,0px))] md:h-[calc(100vh-116px)] min-h-[320px]">
        {/* Left Conversation & Friends List */}
        <aside
          className={`md:col-span-5 lg:col-span-4 border-b md:border-b-0 md:border-r border-[#E4E6EB] flex flex-col min-h-0 bg-white ${
            activeFriend ? 'hidden md:flex' : 'flex'
          }`}
        >
          <div className="p-4 border-b border-[#E4E6EB] space-y-3 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h1 className="font-display text-xl font-bold text-[#050505]">Chats</h1>
                {totalUnreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-[#1877F2] text-white text-xs font-bold font-mono-tabular">
                    {totalUnreadCount}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={onOpenFriendsTab}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1877F2] hover:bg-[#E7F3FF] px-2.5 py-1.5 rounded-lg transition-colors"
              >
                <UserPlus className="w-3.5 h-3.5" />
                Find Friends
              </button>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-[#65676B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search friends or @username..."
                className="w-full h-9 pl-9 pr-3.5 rounded-full bg-[#F0F2F5] text-xs sm:text-sm text-[#050505] placeholder:text-[#65676B] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1877F2]/25"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {/* Pending Incoming Requests Banner inside Messenger */}
            {incomingRequests.length > 0 && (
              <div className="mb-2 p-3 rounded-xl bg-[#E7F3FF]/80 border border-[#1877F2]/20 space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-[#1877F2]">
                    Accept to Message ({incomingRequests.length})
                  </p>
                  <button
                    type="button"
                    onClick={onOpenFriendsTab}
                    className="text-[11px] font-semibold text-[#1877F2] hover:underline"
                  >
                    See All
                  </button>
                </div>
                <div className="space-y-2">
                  {incomingRequests.slice(0, 3).map((req) => {
                    const requester = studentsByUid[req.requesterUid];
                    if (!requester) return null;
                    const busy = busyRequestPairId === req.id;
                    return (
                      <div
                        key={req.id}
                        className="bg-white rounded-xl p-2.5 border border-[#E4E6EB] flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <AssetImage
                            src={requester.avatarUrl}
                            alt={requester.fullName}
                            className="w-9 h-9 rounded-full object-cover border border-[#E4E6EB] shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#050505] flex items-center gap-1 min-w-0">
                              <span className="truncate">{requester.fullName}</span>
                              {requester.isVerified && <VerifiedBadge size="xs" />}
                            </p>
                            <p className="text-[11px] text-[#65676B] truncate">
                              {requester.gradeClass}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={async () => {
                              setBusyRequestPairId(req.id);
                              try {
                                await onAcceptRequestAndChat(req, requester);
                              } finally {
                                setBusyRequestPairId(null);
                              }
                            }}
                            className="h-8 px-2.5 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-[11px] font-semibold inline-flex items-center gap-1 disabled:opacity-50"
                          >
                            <Check className="w-3 h-3" />
                            Accept
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={async () => {
                              setBusyRequestPairId(req.id);
                              try {
                                await onDeclineRequest(req.id);
                              } finally {
                                setBusyRequestPairId(null);
                              }
                            }}
                            aria-label="Decline friend request"
                            className="w-8 h-8 rounded-lg bg-[#E4E6EB] hover:bg-[#D8DADF] text-[#050505] inline-flex items-center justify-center disabled:opacity-50"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {acceptedFriends.length === 0 ? (
              <div className="px-4 py-12 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#E7F3FF] text-[#1877F2] flex items-center justify-center mx-auto">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#050505]">No friends to message yet</p>
                  <p className="text-xs text-[#65676B] mt-1 leading-relaxed">
                    Accept a friend request or send one to a classmate so you can chat together.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenFriendsTab}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1877F2] text-white text-xs font-semibold hover:bg-[#166FE5] transition-colors"
                >
                  <Users className="w-3.5 h-3.5" />
                  Open Friends &amp; Requests
                </button>
              </div>
            ) : orderedFriends.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#65676B]">
                No friends match your search.
              </div>
            ) : (
              orderedFriends.map((friend) => {
                const thread = threadByPartnerUid[friend.uid];
                const isSelected = activeFriend?.uid === friend.uid;
                const unread =
                  thread && thread.unreadByUid === currentStudent.uid
                    ? thread.unreadCount || 0
                    : 0;
                const lastPreview = thread
                  ? `${thread.lastMessageSenderUid === currentStudent.uid ? 'You: ' : ''}${
                      thread.lastMessageText
                    }`
                  : `Tap to message ${friend.fullName.split(' ')[0]}`;

                return (
                  <button
                    key={friend.uid}
                    type="button"
                    onClick={() => onSelectFriendUid(friend.uid)}
                    className={`w-full p-2.5 rounded-xl flex items-center gap-3 text-left transition-colors ${
                      isSelected ? 'bg-[#E7F3FF]' : 'hover:bg-[#F0F2F5]'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <AssetImage
                        src={friend.avatarUrl}
                        alt={friend.fullName}
                        className="w-12 h-12 rounded-full object-cover border border-[#E4E6EB]"
                      />
                      <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#31A24C] border-2 border-white" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p
                          className={`text-sm flex items-center gap-1 min-w-0 ${
                            unread > 0 || isSelected
                              ? 'font-bold text-[#050505]'
                              : 'font-semibold text-[#050505]'
                          }`}
                        >
                          <span className="truncate">{friend.fullName}</span>
                          {friend.isVerified && <VerifiedBadge size="xs" />}
                        </p>
                        {thread && (
                          <span className="text-[11px] text-[#65676B] shrink-0">
                            {formatRelativeTime(thread.lastMessageAt)}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-2 mt-0.5">
                        <p
                          className={`text-xs truncate ${
                            unread > 0
                              ? 'font-semibold text-[#1877F2]'
                              : 'text-[#65676B]'
                          }`}
                        >
                          {lastPreview}
                        </p>
                        {unread > 0 && (
                          <span className="min-w-[18px] h-[18px] px-1.5 rounded-full bg-[#1877F2] text-white text-[10px] font-bold font-mono-tabular inline-flex items-center justify-center shrink-0">
                            {unread}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Right Active Conversation */}
        <section
          className={`md:col-span-7 lg:col-span-8 flex flex-col min-h-0 bg-white relative ${
            !activeFriend ? 'hidden md:flex' : 'flex'
          }`}
        >
          {!activeFriend ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3 bg-[#F0F2F5]/40">
              <div className="w-16 h-16 rounded-full bg-[#E7F3FF] text-[#1877F2] flex items-center justify-center">
                <MessageCircle className="w-8 h-8" />
              </div>
              <h2 className="font-display text-lg font-bold text-[#050505]">
                Your Campus Messenger
              </h2>
              <p className="text-sm text-[#65676B] max-w-sm leading-relaxed">
                Select an accepted friend on the left to start chatting in real time.
              </p>
            </div>
          ) : (
            <>
              {/* Conversation Header */}
              <header className="px-3 sm:px-4 py-3 border-b border-[#E4E6EB] flex items-center justify-between gap-3 shrink-0 bg-white">
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => onSelectFriendUid(null)}
                    aria-label="Back to chats"
                    className="md:hidden w-10 h-10 rounded-full hover:bg-[#F0F2F5] flex items-center justify-center text-[#050505] shrink-0"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenStudentProfile(activeFriend)}
                    className="flex items-center gap-2.5 min-w-0 text-left group"
                  >
                    <AssetImage
                      src={activeFriend.avatarUrl}
                      alt={activeFriend.fullName}
                      className="w-10 h-10 rounded-full object-cover border border-[#E4E6EB] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-display text-sm sm:text-base font-bold text-[#050505] flex items-center gap-1 group-hover:text-[#1877F2] transition-colors min-w-0">
                        <span className="truncate">{activeFriend.fullName}</span>
                        {activeFriend.isVerified && <VerifiedBadge size="xs" />}
                      </p>
                      <p className="text-[11px] text-[#65676B] truncate">
                        <span className="font-mono-tabular">{activeFriend.schoolId}</span> ·{' '}
                        {activeFriend.gradeClass}
                      </p>
                    </div>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenStudentProfile(activeFriend)}
                  className="px-3 py-1.5 rounded-lg bg-[#F0F2F5] hover:bg-[#E4E6EB] text-xs font-semibold text-[#050505] shrink-0 transition-colors"
                >
                  View Profile
                </button>
              </header>

              {/* Message Feed */}
              <div className="flex-1 overflow-y-auto px-3 sm:px-5 py-4 space-y-1.5 bg-[#F0F2F5]/35">
                {loadingMessages ? (
                  <div className="h-full flex items-center justify-center gap-2 text-xs text-[#65676B]">
                    <Loader2 className="w-4 h-4 animate-spin text-[#1877F2]" />
                    Loading conversation...
                  </div>
                ) : chatError ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-8 px-4 space-y-3">
                    <p className="text-sm font-semibold text-[#050505]">
                      Could not open this conversation
                    </p>
                    <p className="text-xs text-[#65676B] max-w-xs">{chatError}</p>
                    <button
                      type="button"
                      onClick={() => setRetryKey((k) => k + 1)}
                      className="px-4 py-2 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs font-semibold transition-colors"
                    >
                      Try Again
                    </button>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-8 space-y-3.5">
                    <AssetImage
                      src={activeFriend.avatarUrl}
                      alt={activeFriend.fullName}
                      className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-sm"
                    />
                    <div>
                      <p className="font-display text-base font-bold text-[#050505]">
                        You&apos;re friends with {activeFriend.fullName}
                      </p>
                      <p className="text-xs text-[#65676B] mt-0.5">
                        Say hello, share photos, or send emojis!
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2 max-w-sm">
                      {['👋 Hey!', "How's class going?", "Share today's notes?"].map((starter) => (
                        <button
                          key={starter}
                          type="button"
                          disabled={sending}
                          onClick={() => void handleSendText(starter)}
                          className="px-3.5 py-2 rounded-full bg-white hover:bg-[#E7F3FF] border border-[#E4E6EB] hover:border-[#1877F2]/35 text-[#050505] hover:text-[#1877F2] text-xs font-semibold transition-colors disabled:opacity-50 shadow-2xs"
                        >
                          {starter}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  messages.map((msg, idx) => {
                    const isMine = msg.senderUid === currentStudent.uid;
                    const prevMsg = idx > 0 ? messages[idx - 1] : null;
                    const nextMsg = idx < messages.length - 1 ? messages[idx + 1] : null;
                    const isPrevSameSender = prevMsg?.senderUid === msg.senderUid;
                    const isNextSameSender = nextMsg?.senderUid === msg.senderUid;

                    const mineRadius = `${isPrevSameSender ? 'rounded-tr-md' : 'rounded-tr-2xl'} ${
                      isNextSameSender ? 'rounded-br-md' : 'rounded-br-md'
                    } rounded-l-2xl`;
                    const theirsRadius = `${isPrevSameSender ? 'rounded-tl-md' : 'rounded-tl-2xl'} ${
                      isNextSameSender ? 'rounded-bl-md' : 'rounded-bl-md'
                    } rounded-r-2xl`;

                    const hasPhoto = Boolean(msg.mediaAssetId);
                    const hasText = Boolean(msg.text);

                    return (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.14 }}
                        className={`flex flex-col ${isMine ? 'items-end' : 'items-start'} ${
                          !isPrevSameSender && idx > 0 ? 'pt-2' : ''
                        }`}
                      >
                        <div
                          className={`max-w-[82%] sm:max-w-[70%] overflow-hidden shadow-2xs ${
                            hasPhoto ? 'p-1.5 space-y-1.5' : 'px-3.5 py-2'
                          } text-sm leading-relaxed break-words ${
                            isMine
                              ? `bg-[#1877F2] text-white ${mineRadius}`
                              : `bg-white border border-[#E4E6EB] text-[#050505] ${theirsRadius}`
                          }`}
                        >
                          {hasPhoto && msg.mediaAssetId && (
                            <div className="w-56 sm:w-64 max-w-full rounded-xl overflow-hidden bg-black/5">
                              <MediaRenderer
                                kind="photo"
                                mediaAssetId={msg.mediaAssetId}
                                alt="Chat photo attachment"
                                compact
                                onImageClick={(resolved) =>
                                  onLightboxImage?.(
                                    resolved,
                                    isMine
                                      ? `Photo sent to ${activeFriend.fullName}`
                                      : `Photo from ${activeFriend.fullName}`
                                  )
                                }
                              />
                            </div>
                          )}
                          {hasText && (
                            <p
                              className={`${hasPhoto ? 'px-2 pb-1' : ''} font-['Inter','Apple_Color_Emoji','Segoe_UI_Emoji','Noto_Color_Emoji',sans-serif]`}
                            >
                              {msg.text}
                            </p>
                          )}
                        </div>
                        {!isNextSameSender && (
                          <span className="text-[10px] text-[#65676B] mt-1 px-1">
                            {formatRelativeTime(msg.createdAt)}
                          </span>
                        )}
                      </motion.div>
                    );
                  })
                )}
                <div ref={scrollAnchorRef} />
              </div>

              {/* Composer + Pending Photo Preview + iOS Emoji Tray */}
              <div ref={emojiContainerRef} className="relative shrink-0 bg-white border-t border-[#E4E6EB]">
                <AnimatePresence>
                  {emojiOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 12, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.98 }}
                      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute bottom-full left-2 right-2 sm:left-3 sm:right-auto sm:w-[372px] mb-2 z-30 bg-white border border-[#E4E6EB] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[min(340px,52dvh)]"
                    >
                      {/* Emoji Search & Close */}
                      <div className="p-2.5 border-b border-[#E4E6EB] flex items-center gap-2 bg-[#F7F8FA]">
                        <div className="relative flex-1">
                          <Search className="w-3.5 h-3.5 text-[#65676B] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            type="search"
                            value={emojiQuery}
                            onChange={(e) => setEmojiQuery(e.target.value)}
                            placeholder="Search iOS emojis..."
                            className="w-full h-8 pl-8 pr-2.5 rounded-lg bg-white border border-[#E4E6EB] text-xs text-[#050505] placeholder:text-[#65676B] focus:outline-none focus:border-[#1877F2]"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => setEmojiOpen(false)}
                          aria-label="Close emoji picker"
                          className="w-8 h-8 rounded-lg hover:bg-[#E4E6EB] text-[#65676B] flex items-center justify-center shrink-0"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Category Strip */}
                      {!emojiQuery.trim() && (
                        <div className="px-2 py-1.5 border-b border-[#E4E6EB] flex items-center gap-1 overflow-x-auto no-scrollbar bg-white shrink-0">
                          {IOS_EMOJI_CATEGORIES.map((cat) => {
                            const selected = cat.id === activeEmojiCategory.id;
                            return (
                              <button
                                key={cat.id}
                                type="button"
                                onClick={() => setActiveEmojiCatId(cat.id)}
                                title={cat.label}
                                className={`h-8 px-2 rounded-lg text-base shrink-0 flex items-center justify-center transition-colors font-['Apple_Color_Emoji','Segoe_UI_Emoji','Noto_Color_Emoji',sans-serif] ${
                                  selected
                                    ? 'bg-[#E7F3FF] ring-1 ring-[#1877F2]/30'
                                    : 'hover:bg-[#F0F2F5]'
                                }`}
                              >
                                {cat.icon}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {/* Scrollable iOS Emoji Grid */}
                      <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5">
                        {!emojiQuery.trim() && recentEmojis.length > 0 && (
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-[#65676B] px-1 mb-1">
                              Frequently Used
                            </p>
                            <div className="grid grid-cols-8 gap-0.5">
                              {recentEmojis.slice(0, 16).map((char) => (
                                <button
                                  key={`recent-${char}`}
                                  type="button"
                                  onClick={() => handleInsertEmoji(char)}
                                  className="h-9 rounded-lg hover:bg-[#F0F2F5] active:scale-90 transition-transform text-xl flex items-center justify-center font-['Apple_Color_Emoji','Segoe_UI_Emoji','Noto_Color_Emoji',sans-serif]"
                                >
                                  {char}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {emojiSearchResults ? (
                          emojiSearchResults.length === 0 ? (
                            <p className="py-8 text-center text-xs text-[#65676B]">
                              No matching emojis found.
                            </p>
                          ) : (
                            <div className="grid grid-cols-8 gap-0.5">
                              {emojiSearchResults.map((item, idx) => (
                                <button
                                  key={`search-${item.char}-${idx}`}
                                  type="button"
                                  title={item.name}
                                  onClick={() => handleInsertEmoji(item.char)}
                                  className="h-9 rounded-lg hover:bg-[#F0F2F5] active:scale-90 transition-transform text-xl flex items-center justify-center font-['Apple_Color_Emoji','Segoe_UI_Emoji','Noto_Color_Emoji',sans-serif]"
                                >
                                  {item.char}
                                </button>
                              ))}
                            </div>
                          )
                        ) : (
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-[#65676B] px-1 mb-1">
                              {activeEmojiCategory.label}
                            </p>
                            <div className="grid grid-cols-8 gap-0.5">
                              {activeEmojiCategory.items.map((item, idx) => (
                                <button
                                  key={`${activeEmojiCategory.id}-${item.char}-${idx}`}
                                  type="button"
                                  title={item.name}
                                  onClick={() => handleInsertEmoji(item.char)}
                                  className="h-9 rounded-lg hover:bg-[#F0F2F5] active:scale-90 transition-transform text-xl flex items-center justify-center font-['Apple_Color_Emoji','Segoe_UI_Emoji','Noto_Color_Emoji',sans-serif]"
                                >
                                  {item.char}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Pending Image Strip */}
                <AnimatePresence>
                  {(pendingPhoto || preparingPhoto) && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="px-3 pt-2.5 pb-1 bg-[#F7F8FA] border-b border-[#E4E6EB] overflow-hidden"
                    >
                      {preparingPhoto ? (
                        <div className="flex items-center gap-2 text-xs text-[#65676B] py-2">
                          <Loader2 className="w-4 h-4 animate-spin text-[#1877F2]" />
                          Optimizing photo for chat...
                        </div>
                      ) : (
                        pendingPhoto && (
                          <div className="flex items-center gap-3">
                            <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-[#E4E6EB] bg-white shrink-0">
                              <img
                                src={pendingPhoto.dataUrl}
                                alt="Selected photo preview"
                                className="w-full h-full object-cover"
                              />
                              <button
                                type="button"
                                onClick={() => setPendingPhoto(null)}
                                aria-label="Remove attached photo"
                                className="absolute -top-0.5 -right-0.5 w-6 h-6 rounded-full bg-slate-900/80 text-white flex items-center justify-center hover:bg-slate-900"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-[#050505] truncate">
                                {pendingPhoto.fileName}
                              </p>
                              <p className="text-[11px] text-[#65676B]">
                                Add an optional caption below or tap Send.
                              </p>
                            </div>
                          </div>
                        )
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePickPhoto}
                  className="hidden"
                />

                <form
                  onSubmit={handleFormSubmit}
                  className="p-2 sm:p-3 flex items-center gap-1.5 sm:gap-2"
                >
                  <button
                    type="button"
                    disabled={sending || preparingPhoto}
                    onClick={() => photoInputRef.current?.click()}
                    aria-label="Send photo in chat"
                    title="Send photo"
                    className="w-11 h-11 rounded-full hover:bg-[#F0F2F5] text-[#1877F2] flex items-center justify-center shrink-0 transition-colors disabled:opacity-45"
                  >
                    <ImagePlus className="w-5 h-5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setEmojiOpen((prev) => !prev)}
                    aria-label="Open iOS emojis"
                    title="iOS Emojis"
                    className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      emojiOpen
                        ? 'bg-[#E7F3FF] text-[#1877F2]'
                        : 'hover:bg-[#F0F2F5] text-[#1877F2]'
                    }`}
                  >
                    <Smile className="w-5 h-5" />
                  </button>

                  <input
                    ref={draftInputRef}
                    type="text"
                    value={draft}
                    maxLength={SCHEMA_LIMITS.chatMessageMax}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={
                      pendingPhoto
                        ? 'Add a caption (optional)...'
                        : `Message ${activeFriend.fullName.split(' ')[0]}...`
                    }
                    className="flex-1 min-w-0 h-11 px-4 rounded-full bg-[#F0F2F5] text-sm text-[#050505] placeholder:text-[#65676B] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1877F2]/25 font-['Inter','Apple_Color_Emoji','Segoe_UI_Emoji','Noto_Color_Emoji',sans-serif]"
                  />
                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.94 }}
                    disabled={sending || preparingPhoto || (!draft.trim() && !pendingPhoto)}
                    aria-label="Send message"
                    className="w-11 h-11 rounded-full bg-[#1877F2] hover:bg-[#166FE5] text-white flex items-center justify-center disabled:opacity-45 transition-colors shrink-0"
                  >
                    {sending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </motion.button>
                </form>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
};
