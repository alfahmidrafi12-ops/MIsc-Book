import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  Ban,
  Check,
  CheckCheck,
  Copy,
  CornerUpLeft,
  ImagePlus,
  Info,
  Loader2,
  MessageCircle,
  MoreHorizontal,
  Palette,
  RotateCcw,
  Search,
  Send,
  Smile,
  ThumbsUp,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  CHAT_THEME_OPTIONS,
  ChatMessage,
  ChatReplyRef,
  ChatThread,
  Friendship,
  SCHEMA_LIMITS,
  StudentProfile,
} from '../types/campus';
import {
  deleteMessageForEveryone,
  deleteMessageForMe,
  formatRelativeTime,
  getFriendshipPairId,
  getTimestampMillis,
  markChatThreadRead,
  matchesStudentSearch,
  sendDirectMessage,
  setChatThreadTheme,
  subscribeChatMessages,
  toggleChatMessageReaction,
} from '../lib/campusService';
import { compressImageFile, generateSafeId, uploadImageAsset } from '../lib/mediaPipeline';
import { getReadableErrorMessage } from '../lib/firebase';
import {
  getPureEmojiCount,
  getRecentEmojis,
  IOS_EMOJI_CATEGORIES,
  saveRecentEmoji,
  tokenizeAppleEmojiText,
} from '../data/iosEmojis';
import { AssetImage } from './AssetImage';
import { MediaRenderer } from './MediaRenderer';
import { VerifiedBadge } from './VerifiedBadge';
import { AppleEmoji, AppleEmojiText } from './AppleEmoji';

interface PendingChatPhoto {
  dataUrl: string;
  mimeType: string;
  fileName: string;
}

interface OptimisticChatMessage {
  id: string;
  chatId: string;
  recipientUid: string;
  text: string;
  photo: PendingChatPhoto | null;
  replyTo: ChatReplyRef | null;
  createdAtMs: number;
  status: 'sending' | 'sent' | 'failed';
  error?: string;
}

interface MessagesViewProps {
  currentStudent: StudentProfile;
  students: StudentProfile[];
  friendships: Friendship[];
  threads: ChatThread[];
  threadsLoaded?: boolean;
  onlineUids?: Set<string>;
  selectedFriendUid: string | null;
  onSelectFriendUid: (uid: string | null) => void;
  onOpenStudentProfile: (student: StudentProfile) => void;
  onOpenFriendsTab: () => void;
  onAcceptRequestAndChat: (friendship: Friendship, requester: StudentProfile) => Promise<void>;
  onDeclineRequest: (pairId: string) => Promise<void>;
  onLightboxImage?: (src: string, title: string) => void;
  onToast: (message: string) => void;
}

const MESSAGE_QUICK_REACTIONS = ['❤️', '😂', '😮', '😢', '😡', '👍'];

export const MessagesView: React.FC<MessagesViewProps> = ({
  currentStudent,
  students,
  friendships,
  threads,
  threadsLoaded = false,
  onlineUids,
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
  const [threadFilter, setThreadFilter] = useState<'all' | 'unread'>('all');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pendingMessages, setPendingMessages] = useState<OptimisticChatMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [draft, setDraft] = useState('');
  const [busyRequestPairId, setBusyRequestPairId] = useState<string | null>(null);

  const [pendingPhoto, setPendingPhoto] = useState<PendingChatPhoto | null>(null);
  const [preparingPhoto, setPreparingPhoto] = useState(false);

  const [emojiOpen, setEmojiOpen] = useState(false);
  const [emojiQuery, setEmojiQuery] = useState('');
  const [activeEmojiCatId, setActiveEmojiCatId] = useState<string>(IOS_EMOJI_CATEGORIES[0].id);
  const [recentEmojis, setRecentEmojis] = useState<string[]>(() => getRecentEmojis());

  const [replyTarget, setReplyTarget] = useState<ChatMessage | null>(null);
  const [actionMessage, setActionMessage] = useState<ChatMessage | null>(null);
  const [reactPickerMsgId, setReactPickerMsgId] = useState<string | null>(null);
  const [infoOpen, setInfoOpen] = useState(false);
  const [updatingTheme, setUpdatingTheme] = useState(false);
  const [deletingAction, setDeletingAction] = useState<'me' | 'everyone' | null>(null);
  const [highlightedMsgId, setHighlightedMsgId] = useState<string | null>(null);

  const scrollAnchorRef = useRef<HTMLDivElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const draftInputRef = useRef<HTMLInputElement>(null);
  const emojiContainerRef = useRef<HTMLDivElement>(null);
  const messageRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const holdTimerRef = useRef<number | null>(null);
  const pointerOriginRef = useRef<{ x: number; y: number } | null>(null);
  const longPressTriggeredRef = useRef(false);
  const threadsRef = useRef<ChatThread[]>(threads);
  const threadsLoadedRef = useRef<boolean>(threadsLoaded);
  const sendQueueByChatRef = useRef<Record<string, Promise<void>>>({});
  const markedSeenIdsRef = useRef<Set<string>>(new Set());
  const clearedThreadKeyRef = useRef<string>('');
  threadsRef.current = threads;
  threadsLoadedRef.current = threadsLoaded;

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
    const filtered = acceptedFriends.filter((f) => {
      if (!matchesStudentSearch(f, search)) return false;
      if (threadFilter === 'unread') {
        const t = threadByPartnerUid[f.uid];
        return Boolean(t && t.unreadByUid === currentStudent.uid && (t.unreadCount || 0) > 0);
      }
      return true;
    });
    return [...filtered].sort((a, b) => {
      const ta = threadByPartnerUid[a.uid];
      const tb = threadByPartnerUid[b.uid];
      const msA = ta ? getTimestampMillis(ta.lastMessageAt) : 0;
      const msB = tb ? getTimestampMillis(tb.lastMessageAt) : 0;
      if (msA !== msB) return msB - msA;
      return a.fullName.localeCompare(b.fullName);
    });
  }, [acceptedFriends, search, threadFilter, threadByPartnerUid, currentStudent.uid]);

  const activeFriend = useMemo(() => {
    if (!selectedFriendUid) return null;
    return acceptedFriends.find((f) => f.uid === selectedFriendUid) || null;
  }, [acceptedFriends, selectedFriendUid]);

  const activePairId = activeFriend
    ? getFriendshipPairId(currentStudent.uid, activeFriend.uid)
    : null;
  const activeThread = activeFriend ? threadByPartnerUid[activeFriend.uid] : undefined;
  const activeTheme = useMemo(
    () =>
      CHAT_THEME_OPTIONS.find((t) => t.id === (activeThread?.themeId || 'classic')) ||
      CHAT_THEME_OPTIONS[0],
    [activeThread?.themeId]
  );

  useEffect(() => {
    setEmojiOpen(false);
    setPendingPhoto(null);
    setReplyTarget(null);
    setActionMessage(null);
    setReactPickerMsgId(null);
    setInfoOpen(false);
    markedSeenIdsRef.current.clear();
    clearedThreadKeyRef.current = '';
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
    if (!actionMessage) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActionMessage(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [actionMessage]);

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

  const unseenIncoming = useMemo(
    () =>
      messages.filter(
        (m) =>
          m.recipientUid === currentStudent.uid &&
          !m.seenAt &&
          !markedSeenIdsRef.current.has(m.id)
      ),
    [messages, currentStudent.uid]
  );

  useEffect(() => {
    if (!activeFriend) return;
    const threadClearKey =
      activeThread &&
      activeThread.unreadByUid === currentStudent.uid &&
      (activeThread.unreadCount || 0) > 0
        ? `${activeThread.id}:${activeThread.lastMessageId}:${activeThread.unreadCount}`
        : '';
    const needsClear = Boolean(threadClearKey) && clearedThreadKeyRef.current !== threadClearKey;

    if (needsClear || unseenIncoming.length > 0) {
      if (threadClearKey) clearedThreadKeyRef.current = threadClearKey;
      unseenIncoming.forEach((m) => markedSeenIdsRef.current.add(m.id));
      void markChatThreadRead(
        currentStudent.uid,
        needsClear ? activeThread : undefined,
        unseenIncoming
      );
    }
  }, [activeFriend, activeThread, currentStudent.uid, unseenIncoming]);

  const visibleMessages = useMemo(
    () =>
      messages.filter(
        (m) => !(m.deletedForUids && m.deletedForUids.includes(currentStudent.uid))
      ),
    [messages, currentStudent.uid]
  );

  // Drop settled optimistic items as soon as Firestore snapshot includes them
  useEffect(() => {
    if (messages.length === 0) return;
    const syncedIds = new Set(messages.map((m) => m.id));
    setPendingMessages((prev) => {
      const next = prev.filter((p) => !syncedIds.has(p.id));
      return next.length === prev.length ? prev : next;
    });
  }, [messages]);

  const activePendingMessages = useMemo(() => {
    if (!activePairId) return [];
    const syncedIds = new Set(messages.map((m) => m.id));
    return pendingMessages.filter(
      (p) => p.chatId === activePairId && !syncedIds.has(p.id)
    );
  }, [pendingMessages, activePairId, messages]);

  const sharedMediaMessages = useMemo(
    () =>
      visibleMessages.filter(
        (m) => !m.deletedForEveryone && Boolean(m.mediaAssetId)
      ),
    [visibleMessages]
  );

  const messageReceiptState = useMemo(() => {
    let lastPartnerMsgMs = 0;
    for (const m of messages) {
      if (activeFriend && m.senderUid === activeFriend.uid) {
        const ms = getTimestampMillis(m.createdAt);
        if (ms > lastPartnerMsgMs) lastPartnerMsgMs = ms;
      }
    }
    const threadMarkedReadByPartner =
      Boolean(activeThread) &&
      Boolean(activeFriend) &&
      activeThread!.lastMessageSenderUid === currentStudent.uid &&
      activeThread!.unreadByUid !== activeFriend!.uid;

    const isSeenByPartner = (m: ChatMessage): boolean => {
      if (m.senderUid !== currentStudent.uid) return false;
      if (m.seenAt) return true;
      const msgMs = getTimestampMillis(m.createdAt);
      if (lastPartnerMsgMs > 0 && msgMs > 0 && msgMs <= lastPartnerMsgMs) return true;
      if (threadMarkedReadByPartner && activeThread?.lastMessageId === m.id) return true;
      return false;
    };

    let lastMineIdx = -1;
    let lastSeenMineIdx = -1;
    let lastUnseenMineIdx = -1;
    visibleMessages.forEach((m, idx) => {
      if (m.senderUid === currentStudent.uid && !m.deletedForEveryone) {
        lastMineIdx = idx;
        if (isSeenByPartner(m)) lastSeenMineIdx = idx;
        else lastUnseenMineIdx = idx;
      }
    });

    return { isSeenByPartner, lastMineIdx, lastSeenMineIdx, lastUnseenMineIdx };
  }, [messages, visibleMessages, activeFriend, activeThread, currentStudent.uid]);

  useEffect(() => {
    scrollAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [visibleMessages.length, activePendingMessages.length, activeFriend?.uid]);

  const handlePickPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setPreparingPhoto(true);
    try {
      const compressed = await compressImageFile(file, {
        maxDim: 880,
        quality: 0.74,
      });
      setPendingPhoto({
        dataUrl: compressed.dataUrl,
        mimeType: compressed.mimeType,
        fileName: file.name,
      });
    } catch (err) {
      onToast(getReadableErrorMessage(err, 'Unable to prepare selected image.'));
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

  const buildReplyRef = (target: ChatMessage | null): ChatReplyRef | null => {
    if (!target || target.deletedForEveryone) return null;
    const senderName =
      target.senderUid === currentStudent.uid
        ? currentStudent.fullName
        : activeFriend?.fullName || 'Classmate';
    return {
      messageId: target.id,
      senderUid: target.senderUid,
      senderName,
      text: (target.text || '').trim().slice(0, 300),
      ...(target.mediaAssetId ? { hasPhoto: true } : {}),
    };
  };

  const dispatchOptimisticMessage = (item: OptimisticChatMessage) => {
    const prevChain = sendQueueByChatRef.current[item.chatId] || Promise.resolve();
    const nextChain = prevChain
      .catch(() => {})
      .then(async () => {
        try {
          let mediaAssetId = '';
          if (item.photo) {
            mediaAssetId = await uploadImageAsset(currentStudent.uid, 'photo', {
              dataUrl: item.photo.dataUrl,
              mimeType: item.photo.mimeType,
            });
          }

          const latestThread = threadsRef.current.find((t) => t.id === item.chatId);
          const threadKnownMissing =
            !latestThread &&
            threadsLoadedRef.current &&
            threadsRef.current.length < 40;

          await sendDirectMessage(
            currentStudent,
            item.recipientUid,
            item.text,
            mediaAssetId,
            item.replyTo,
            latestThread,
            {
              presetMessageId: item.id,
              threadKnownMissing,
            }
          );

          setPendingMessages((prev) =>
            prev.map((p) => (p.id === item.id ? { ...p, status: 'sent', error: undefined } : p))
          );
        } catch (err) {
          const readable = getReadableErrorMessage(err, 'Could not send message.');
          setPendingMessages((prev) =>
            prev.map((p) =>
              p.id === item.id ? { ...p, status: 'failed', error: readable } : p
            )
          );
          onToast(readable);
        }
      });
    sendQueueByChatRef.current[item.chatId] = nextChain;
  };

  const handleSendText = (overrideText?: string) => {
    if (!activeFriend || !activePairId || preparingPhoto) return;
    const content = (overrideText ?? draft).trim();
    const attached = overrideText ? null : pendingPhoto;
    if (!content && !attached) return;

    const replyPayload = overrideText ? null : buildReplyRef(replyTarget);
    const optimisticItem: OptimisticChatMessage = {
      id: generateSafeId('msg'),
      chatId: activePairId,
      recipientUid: activeFriend.uid,
      text: content,
      photo: attached,
      replyTo: replyPayload,
      createdAtMs: Date.now(),
      status: 'sending',
    };

    if (!overrideText) {
      setDraft('');
      setPendingPhoto(null);
      setReplyTarget(null);
    }
    setEmojiOpen(false);
    setPendingMessages((prev) => [...prev, optimisticItem]);
    dispatchOptimisticMessage(optimisticItem);
  };

  const handleRetryPending = (pending: OptimisticChatMessage) => {
    if (pending.status === 'sending') return;
    const retryItem: OptimisticChatMessage = {
      ...pending,
      status: 'sending',
      error: undefined,
    };
    setPendingMessages((prev) =>
      prev.map((p) => (p.id === pending.id ? retryItem : p))
    );
    dispatchOptimisticMessage(retryItem);
  };

  const handleDismissPending = (pendingId: string) => {
    setPendingMessages((prev) => prev.filter((p) => p.id !== pendingId));
  };

  const clearHoldTimer = () => {
    if (holdTimerRef.current) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    pointerOriginRef.current = null;
  };

  const startHoldTimer = (msg: ChatMessage, clientX: number, clientY: number) => {
    clearHoldTimer();
    longPressTriggeredRef.current = false;
    pointerOriginRef.current = { x: clientX, y: clientY };
    holdTimerRef.current = window.setTimeout(() => {
      longPressTriggeredRef.current = true;
      try {
        navigator.vibrate?.(12);
      } catch {
        // Ignore unsupported vibration
      }
      setActionMessage(msg);
    }, 420);
  };

  const handleJumpToReply = (messageId: string) => {
    const el = messageRefs.current[messageId];
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setHighlightedMsgId(messageId);
    window.setTimeout(() => {
      setHighlightedMsgId((cur) => (cur === messageId ? null : cur));
    }, 1500);
  };

  const handleDeleteForMe = async (msg: ChatMessage) => {
    if (!activePairId || deletingAction) return;
    setDeletingAction('me');
    try {
      await deleteMessageForMe(activePairId, msg.id, currentStudent.uid);
      if (replyTarget?.id === msg.id) setReplyTarget(null);
      setActionMessage(null);
      onToast('Message deleted for you.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Could not delete message.');
    } finally {
      setDeletingAction(null);
    }
  };

  const handleDeleteForEveryone = async (msg: ChatMessage) => {
    if (!activePairId || deletingAction) return;
    setDeletingAction('everyone');
    try {
      await deleteMessageForEveryone(activePairId, msg.id, activeThread);
      if (replyTarget?.id === msg.id) setReplyTarget(null);
      setActionMessage(null);
      onToast('Message deleted for everyone.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Could not unsend message.');
    } finally {
      setDeletingAction(null);
    }
  };

  const handleToggleMessageReaction = async (msg: ChatMessage, emoji: string) => {
    if (!activePairId || msg.deletedForEveryone) return;
    setReactPickerMsgId(null);
    try {
      await toggleChatMessageReaction(
        activePairId,
        msg.id,
        msg.reactions,
        currentStudent.uid,
        emoji
      );
    } catch (err) {
      onToast(getReadableErrorMessage(err, 'Could not react to message.'));
    }
  };

  const handleSelectTheme = async (themeId: string) => {
    if (!activePairId || updatingTheme) return;
    if (!activeThread) {
      onToast('Send a first message before customizing the chat theme.');
      return;
    }
    setUpdatingTheme(true);
    try {
      await setChatThreadTheme(activePairId, themeId);
      onToast('Chat theme updated.');
    } catch (err) {
      onToast(getReadableErrorMessage(err, 'Could not change chat theme.'));
    } finally {
      setUpdatingTheme(false);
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
      <div
        className={`bg-white md:border border-[#E4E6EB] rounded-none md:rounded-2xl md:shadow-[0_1px_3px_rgba(15,23,42,0.06)] overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[340px] ${
          activeFriend
            ? 'h-[calc(100dvh-48px-env(safe-area-inset-bottom,0px))] md:h-[calc(100vh-116px)]'
            : 'h-[calc(100dvh-100px-env(safe-area-inset-bottom,0px))] md:h-[calc(100vh-116px)]'
        }`}
      >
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

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setThreadFilter('all')}
                className={`px-3 h-7 rounded-full text-xs font-semibold transition-colors ${
                  threadFilter === 'all'
                    ? 'bg-[#E7F3FF] text-[#1877F2]'
                    : 'bg-[#F0F2F5] text-[#65676B] hover:text-[#050505]'
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setThreadFilter('unread')}
                className={`px-3 h-7 rounded-full text-xs font-semibold inline-flex items-center gap-1 transition-colors ${
                  threadFilter === 'unread'
                    ? 'bg-[#E7F3FF] text-[#1877F2]'
                    : 'bg-[#F0F2F5] text-[#65676B] hover:text-[#050505]'
                }`}
              >
                <span>Unread</span>
                {totalUnreadCount > 0 && (
                  <span className="font-mono-tabular">({totalUnreadCount})</span>
                )}
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto overscroll-contain p-2 space-y-1">
            {/* Messenger Active Online Friends Strip (Strictly real onlineUids) */}
            {onlineUids && acceptedFriends.some((f) => onlineUids.has(f.uid)) && !search.trim() && (
              <div className="px-1.5 pt-1 pb-2.5 flex items-center gap-3 overflow-x-auto no-scrollbar border-b border-[#F0F2F5] mb-1">
                {acceptedFriends
                  .filter((f) => onlineUids.has(f.uid))
                  .map((f) => (
                    <button
                      key={`active-${f.uid}`}
                      type="button"
                      onClick={() => onSelectFriendUid(f.uid)}
                      className="flex flex-col items-center gap-1 w-14 shrink-0 group"
                    >
                      <div className="relative">
                        <AssetImage
                          src={f.avatarUrl}
                          alt={f.fullName}
                          className="w-11 h-11 rounded-full object-cover border border-[#E4E6EB] group-hover:scale-105 transition-transform"
                        />
                        <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#31A24C] border-2 border-white" />
                      </div>
                      <span className="text-[11px] font-medium text-[#050505] truncate w-full text-center">
                        {f.fullName.split(' ')[0]}
                      </span>
                    </button>
                  ))}
              </div>
            )}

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
                      {onlineUids?.has(friend.uid) && (
                        <span
                          title="Online now"
                          className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#31A24C] border-2 border-white"
                        />
                      )}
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
                          className={`text-xs truncate flex items-center gap-1 min-w-0 ${
                            unread > 0
                              ? 'font-semibold text-[#1877F2]'
                              : 'text-[#65676B]'
                          }`}
                        >
                          {thread &&
                            thread.lastMessageSenderUid === currentStudent.uid &&
                            (thread.unreadByUid !== friend.uid ? (
                              <CheckCheck className="w-3.5 h-3.5 text-[#1877F2] shrink-0" />
                            ) : (
                              <Check className="w-3.5 h-3.5 text-[#65676B] shrink-0" />
                            ))}
                          <span className="truncate">
                            <AppleEmojiText text={lastPreview} />
                          </span>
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
              <header className="px-2.5 sm:px-4 py-2.5 sm:py-3 border-b border-[#E4E6EB] flex items-center justify-between gap-2 sm:gap-3 shrink-0 bg-white">
                <div className="flex items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() => onSelectFriendUid(null)}
                    aria-label="Back to chats"
                    className="md:hidden w-11 h-11 rounded-full hover:bg-[#F0F2F5] flex items-center justify-center text-[#050505] shrink-0"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenStudentProfile(activeFriend)}
                    className="flex items-center gap-2.5 min-w-0 text-left group"
                  >
                    <div className="relative shrink-0">
                      <AssetImage
                        src={activeFriend.avatarUrl}
                        alt={activeFriend.fullName}
                        className="w-10 h-10 rounded-full object-cover border border-[#E4E6EB]"
                      />
                      {onlineUids?.has(activeFriend.uid) && (
                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#31A24C] border-2 border-white" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-display text-sm sm:text-base font-bold text-[#050505] flex items-center gap-1 group-hover:text-[#1877F2] transition-colors min-w-0">
                        <span className="truncate">{activeFriend.fullName}</span>
                        {activeFriend.isVerified && <VerifiedBadge size="xs" />}
                      </p>
                      <p className="text-[11px] text-[#65676B] truncate">
                        {onlineUids?.has(activeFriend.uid) ? (
                          <span className="text-[#31A24C] font-semibold">Active now</span>
                        ) : (
                          <>
                            <span className="font-mono-tabular">{activeFriend.schoolId}</span> ·{' '}
                            {activeFriend.gradeClass}
                          </>
                        )}
                      </p>
                    </div>
                  </button>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setInfoOpen((v) => !v)}
                    aria-label="Conversation info and themes"
                    title="Chat theme & shared photos"
                    className={`w-11 h-11 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-colors ${
                      infoOpen
                        ? activeTheme.tintClass
                        : 'bg-[#F0F2F5] hover:bg-[#E4E6EB] text-[#050505]'
                    }`}
                  >
                    <Info className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenStudentProfile(activeFriend)}
                    className="hidden sm:inline-flex px-3 py-1.5 rounded-lg bg-[#F0F2F5] hover:bg-[#E4E6EB] text-xs font-semibold text-[#050505] shrink-0 transition-colors"
                  >
                    View Profile
                  </button>
                </div>
              </header>

              {/* Conversation Info, Theme Swatches & Shared Media Drawer */}
              <AnimatePresence>
                {infoOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.16 }}
                    className="border-b border-[#E4E6EB] bg-[#F7F8FA] overflow-hidden shrink-0"
                  >
                    <div className="p-3.5 sm:px-5 space-y-3.5 max-h-[48dvh] overflow-y-auto overscroll-contain">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <AssetImage
                            src={activeFriend.avatarUrl}
                            alt={activeFriend.fullName}
                            className="w-10 h-10 rounded-full object-cover border border-[#E4E6EB] shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#050505] truncate">
                              {activeFriend.fullName}
                            </p>
                            <p className="text-[11px] text-[#65676B] truncate">
                              {activeFriend.gradeClass} · {activeFriend.schoolId}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenStudentProfile(activeFriend)}
                          className="px-3 py-1.5 rounded-lg bg-white border border-[#E4E6EB] hover:bg-[#F0F2F5] text-xs font-semibold text-[#050505] shrink-0"
                        >
                          Open Profile
                        </button>
                      </div>

                      <div className="space-y-1.5">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#65676B] flex items-center gap-1.5">
                          <Palette className="w-3.5 h-3.5" style={{ color: activeTheme.accentHex }} />
                          Chat Theme
                        </p>
                        <div className="flex items-center gap-2 flex-wrap">
                          {CHAT_THEME_OPTIONS.map((t) => {
                            const selected = activeTheme.id === t.id;
                            return (
                              <button
                                key={t.id}
                                type="button"
                                disabled={updatingTheme}
                                onClick={() => void handleSelectTheme(t.id)}
                                title={t.label}
                                className={`h-8 px-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 border transition-all ${
                                  selected
                                    ? `bg-white border-transparent ring-2 ${t.ringClass} text-[#050505]`
                                    : 'bg-white border-[#E4E6EB] text-[#65676B] hover:border-slate-300'
                                }`}
                              >
                                <span
                                  className="w-3.5 h-3.5 rounded-full shrink-0"
                                  style={{ backgroundColor: t.accentHex }}
                                />
                                <span>{t.label.split(' ')[0]}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#65676B]">
                          Shared Media ({sharedMediaMessages.length})
                        </p>
                        {sharedMediaMessages.length === 0 ? (
                          <p className="text-xs text-[#65676B]">
                            Photos shared in this conversation will appear here.
                          </p>
                        ) : (
                          <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                            {sharedMediaMessages.slice(-12).map((m) => (
                              <div
                                key={`shared-media-${m.id}`}
                                className="aspect-square rounded-lg overflow-hidden bg-white border border-[#E4E6EB]"
                              >
                                <MediaRenderer
                                  kind="photo"
                                  mediaAssetId={m.mediaAssetId!}
                                  alt="Shared media"
                                  compact
                                  onImageClick={(resolved) =>
                                    onLightboxImage?.(
                                      resolved,
                                      `Shared in chat with ${activeFriend.fullName}`
                                    )
                                  }
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Message Feed */}
              <div className="flex-1 overflow-y-auto overscroll-contain px-3 sm:px-5 py-4 space-y-1.5 bg-[#F0F2F5]/35">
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
                ) : visibleMessages.length === 0 && activePendingMessages.length === 0 ? (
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
                        Say hello, share photos, or hold any message to reply or delete.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2 max-w-sm">
                      {['👋 Hey!', "How's class going?", "Share today's notes?"].map((starter) => (
                        <button
                          key={starter}
                          type="button"
                          onClick={() => handleSendText(starter)}
                          className="px-3.5 min-h-[40px] py-2 rounded-full bg-white hover:bg-[#E7F3FF] border border-[#E4E6EB] hover:border-[#1877F2]/35 text-[#050505] hover:text-[#1877F2] text-xs font-semibold transition-colors shadow-2xs inline-flex items-center gap-1"
                        >
                          <AppleEmojiText text={starter} />
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <>
                    {visibleMessages.map((msg, idx) => {
                    const isMine = msg.senderUid === currentStudent.uid;
                    const prevMsg = idx > 0 ? visibleMessages[idx - 1] : null;
                    const nextMsg = idx < visibleMessages.length - 1 ? visibleMessages[idx + 1] : null;
                    const isPrevSameSender = prevMsg?.senderUid === msg.senderUid;
                    const isNextSameSender = nextMsg?.senderUid === msg.senderUid;

                    const mineRadius = `${isPrevSameSender ? 'rounded-tr-md' : 'rounded-tr-2xl'} ${
                      isNextSameSender ? 'rounded-br-md' : 'rounded-br-md'
                    } rounded-l-2xl`;
                    const theirsRadius = `${isPrevSameSender ? 'rounded-tl-md' : 'rounded-tl-2xl'} ${
                      isNextSameSender ? 'rounded-bl-md' : 'rounded-bl-md'
                    } rounded-r-2xl`;

                    const isUnsent = Boolean(msg.deletedForEveryone);
                    const hasPhoto = !isUnsent && Boolean(msg.mediaAssetId);
                    const hasText = !isUnsent && Boolean(msg.text);
                    const pureEmojiCount =
                      hasText && !hasPhoto && !msg.replyTo ? getPureEmojiCount(msg.text) : 0;
                    const isJumboEmoji = pureEmojiCount >= 1 && pureEmojiCount <= 3;
                    const showSeenBadge = idx === messageReceiptState.lastSeenMineIdx;
                    const showSentBadge =
                      idx === messageReceiptState.lastUnseenMineIdx &&
                      idx >= messageReceiptState.lastMineIdx;
                    const isHighlighted = highlightedMsgId === msg.id;

                    const reactionEntries = msg.reactions
                      ? Object.values(msg.reactions).filter(Boolean)
                      : [];
                    const uniqueReactionEmojis = Array.from(new Set(reactionEntries));

                    return (
                      <motion.div
                        key={msg.id}
                        ref={(el) => {
                          messageRefs.current[msg.id] = el;
                        }}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.14 }}
                        className={`group flex flex-col ${isMine ? 'items-end' : 'items-start'} ${
                          !isPrevSameSender && idx > 0 ? 'pt-2' : ''
                        } ${uniqueReactionEmojis.length > 0 ? 'pb-2' : ''}`}
                      >
                        <div
                          className={`relative flex items-end gap-1.5 max-w-full ${
                            isMine ? 'flex-row' : 'flex-row-reverse'
                          }`}
                        >
                          {/* Desktop Quick Actions (React / Reply / Menu) */}
                          <div className="hidden sm:flex items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity pb-1 shrink-0 relative">
                            {!isUnsent && (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setReactPickerMsgId((cur) => (cur === msg.id ? null : msg.id))
                                  }
                                  aria-label="React to message"
                                  title="React"
                                  className="w-7 h-7 rounded-full hover:bg-[#E4E6EB] text-[#65676B] hover:text-[#050505] flex items-center justify-center transition-colors"
                                >
                                  <Smile className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setReplyTarget(msg);
                                    draftInputRef.current?.focus();
                                  }}
                                  aria-label="Reply to message"
                                  title="Reply"
                                  className="w-7 h-7 rounded-full hover:bg-[#E4E6EB] text-[#65676B] hover:text-[#050505] flex items-center justify-center transition-colors"
                                >
                                  <CornerUpLeft className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                            <button
                              type="button"
                              onClick={() => setActionMessage(msg)}
                              aria-label="Message options"
                              title="More options"
                              className="w-7 h-7 rounded-full hover:bg-[#E4E6EB] text-[#65676B] hover:text-[#050505] flex items-center justify-center transition-colors"
                            >
                              <MoreHorizontal className="w-3.5 h-3.5" />
                            </button>

                            {reactPickerMsgId === msg.id && !isUnsent && (
                              <div
                                className={`absolute bottom-full mb-1 ${
                                  isMine ? 'right-0' : 'left-0'
                                } z-30 bg-white border border-[#E4E6EB] rounded-full shadow-xl px-1.5 py-1 flex items-center gap-0.5`}
                              >
                                {MESSAGE_QUICK_REACTIONS.map((emoji) => {
                                  const selected =
                                    msg.reactions?.[currentStudent.uid] === emoji;
                                  return (
                                    <button
                                      key={emoji}
                                      type="button"
                                      onClick={() => void handleToggleMessageReaction(msg, emoji)}
                                      className={`w-8 h-8 rounded-full flex items-center justify-center hover:scale-125 transition-transform ${
                                        selected ? 'bg-[#E7F3FF]' : ''
                                      }`}
                                    >
                                      <AppleEmoji emoji={emoji} sizeClassName="w-5 h-5" eager />
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>

                          {/* Touch/Mouse Holdable Bubble + Emoji Reactions Badge */}
                          <div className="relative max-w-[82%] sm:max-w-[72%]">
                            <div
                              onPointerDown={(e) => {
                                if (e.button !== 0 && e.pointerType === 'mouse') return;
                                startHoldTimer(msg, e.clientX, e.clientY);
                              }}
                              onPointerMove={(e) => {
                                if (!pointerOriginRef.current) return;
                                const dx = Math.abs(e.clientX - pointerOriginRef.current.x);
                                const dy = Math.abs(e.clientY - pointerOriginRef.current.y);
                                if (dx > 10 || dy > 10) clearHoldTimer();
                              }}
                              onPointerUp={clearHoldTimer}
                              onPointerCancel={clearHoldTimer}
                              onContextMenu={(e) => {
                                e.preventDefault();
                                clearHoldTimer();
                                setActionMessage(msg);
                              }}
                              title="Press and hold to react, reply, or delete"
                              className={`overflow-hidden select-none sm:select-text transition-all ${
                                isHighlighted ? 'ring-2 ring-[#1877F2] ring-offset-2' : ''
                              } ${
                                isUnsent
                                  ? `px-3.5 py-2 rounded-2xl border border-dashed text-xs italic flex items-center gap-1.5 shadow-2xs ${
                                      isMine
                                        ? 'border-[#1877F2]/35 bg-[#E7F3FF]/60 text-[#65676B]'
                                        : 'border-[#E4E6EB] bg-white/80 text-[#65676B]'
                                    }`
                                  : isJumboEmoji
                                    ? 'px-1 py-0.5 bg-transparent'
                                    : `${hasPhoto || msg.replyTo ? 'p-1.5 space-y-1.5' : 'px-3.5 py-2'} text-sm leading-relaxed break-words shadow-2xs ${
                                        isMine
                                          ? `${activeTheme.bubbleClass} ${mineRadius}`
                                          : `bg-white border border-[#E4E6EB] text-[#050505] ${theirsRadius}`
                                      }`
                              }`}
                            >
                              {isUnsent ? (
                                <>
                                  <Ban className="w-3.5 h-3.5 shrink-0 opacity-75" />
                                  <span>
                                    {isMine
                                      ? 'You unsent a message'
                                      : `${activeFriend.fullName.split(' ')[0]} unsent a message`}
                                  </span>
                                </>
                              ) : (
                                <>
                                  {msg.replyTo && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        if (!longPressTriggeredRef.current) {
                                          handleJumpToReply(msg.replyTo!.messageId);
                                        }
                                      }}
                                      className={`w-full text-left px-2.5 py-1.5 rounded-xl border-l-[3px] transition-colors ${
                                        isMine
                                          ? 'bg-white/15 border-white/85 text-white/95 hover:bg-white/20'
                                          : 'bg-[#F0F2F5] border-[#1877F2] text-[#050505] hover:bg-[#E4E6EB]/75'
                                      }`}
                                    >
                                      <p
                                        className={`text-[10px] font-bold truncate ${
                                          isMine ? 'text-white/90' : 'text-[#1877F2]'
                                        }`}
                                      >
                                        {msg.replyTo.senderUid === currentStudent.uid
                                          ? 'You'
                                          : msg.replyTo.senderName}
                                      </p>
                                      <p
                                        className={`text-[11px] truncate ${
                                          isMine ? 'text-white/85' : 'text-[#65676B]'
                                        }`}
                                      >
                                        {msg.replyTo.text ? (
                                          <AppleEmojiText text={msg.replyTo.text} />
                                        ) : msg.replyTo.hasPhoto ? (
                                          'Photo'
                                        ) : (
                                          'Message'
                                        )}
                                      </p>
                                    </button>
                                  )}
                                  {hasPhoto && msg.mediaAssetId && (
                                    <div className="w-56 sm:w-64 max-w-full rounded-xl overflow-hidden bg-black/5">
                                      <MediaRenderer
                                        kind="photo"
                                        mediaAssetId={msg.mediaAssetId}
                                        alt="Chat photo attachment"
                                        compact
                                        onImageClick={(resolved) => {
                                          if (longPressTriggeredRef.current) return;
                                          onLightboxImage?.(
                                            resolved,
                                            isMine
                                              ? `Photo sent to ${activeFriend.fullName}`
                                              : `Photo from ${activeFriend.fullName}`
                                          );
                                        }}
                                      />
                                    </div>
                                  )}
                                  {hasText &&
                                    (isJumboEmoji ? (
                                      <div className="flex items-center gap-1 py-0.5">
                                        {tokenizeAppleEmojiText(msg.text.trim())
                                          .filter((t) => t.type === 'emoji')
                                          .map((t, i) => (
                                            <AppleEmoji
                                              key={`${msg.id}-je-${i}`}
                                              emoji={t.value}
                                              sizeClassName={
                                                pureEmojiCount === 1
                                                  ? 'w-12 h-12 sm:w-14 sm:h-14'
                                                  : 'w-9 h-9 sm:w-10 sm:h-10'
                                              }
                                              eager
                                            />
                                          ))}
                                      </div>
                                    ) : (
                                      <p
                                        className={
                                          hasPhoto || msg.replyTo ? 'px-2 pb-1' : ''
                                        }
                                      >
                                        <AppleEmojiText text={msg.text} />
                                      </p>
                                    ))}
                                </>
                              )}
                            </div>

                            {!isUnsent && uniqueReactionEmojis.length > 0 && (
                              <button
                                type="button"
                                onClick={() => setActionMessage(msg)}
                                className={`absolute -bottom-2.5 ${
                                  isMine ? 'right-2' : 'left-2'
                                } px-1.5 py-0.5 rounded-full bg-white border border-[#E4E6EB] shadow-sm inline-flex items-center gap-0.5 text-[10px] font-bold text-[#65676B]`}
                              >
                                {uniqueReactionEmojis.slice(0, 3).map((em) => (
                                  <AppleEmoji key={em} emoji={em} sizeClassName="w-3.5 h-3.5" eager />
                                ))}
                                {reactionEntries.length > 1 && (
                                  <span className="font-mono-tabular pl-0.5">
                                    {reactionEntries.length}
                                  </span>
                                )}
                              </button>
                            )}
                          </div>
                        </div>

                        {(!isNextSameSender || showSeenBadge || showSentBadge) && (
                          <div className="flex items-center gap-1.5 mt-1 px-1 text-[10px] text-[#65676B]">
                            {!isNextSameSender && (
                              <span>{formatRelativeTime(msg.createdAt)}</span>
                            )}
                            {showSeenBadge && (
                              <span className="inline-flex items-center gap-1 font-semibold text-[#1877F2]">
                                {!isNextSameSender && <span aria-hidden="true">·</span>}
                                <AssetImage
                                  src={activeFriend.avatarUrl}
                                  alt=""
                                  className="w-3.5 h-3.5 rounded-full object-cover border border-white shadow-2xs"
                                />
                                <span>Seen</span>
                              </span>
                            )}
                            {showSentBadge && (
                              <span className="inline-flex items-center gap-0.5 font-medium text-[#65676B]">
                                {!isNextSameSender && <span aria-hidden="true">·</span>}
                                <Check className="w-3 h-3" />
                                <span>Sent</span>
                              </span>
                            )}
                          </div>
                        )}
                      </motion.div>
                    );
                  })}

                    {/* Optimistic Outgoing Messages (Instant send feedback + retry on failure) */}
                    {activePendingMessages.map((pending) => {
                      const hasPhoto = Boolean(pending.photo);
                      const hasText = Boolean(pending.text);
                      const pureEmojiCount =
                        hasText && !hasPhoto && !pending.replyTo
                          ? getPureEmojiCount(pending.text)
                          : 0;
                      const isJumboEmoji = pureEmojiCount >= 1 && pureEmojiCount <= 3;
                      const isFailed = pending.status === 'failed';
                      const isSending = pending.status === 'sending';

                      return (
                        <motion.div
                          key={pending.id}
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.14 }}
                          className="flex flex-col items-end pt-1"
                        >
                          <div className="relative max-w-[82%] sm:max-w-[72%]">
                            <div
                              className={`overflow-hidden transition-all ${
                                isFailed ? 'ring-2 ring-[#E41E3F]/75 ring-offset-1' : ''
                              } ${isSending ? 'opacity-80' : ''} ${
                                isJumboEmoji
                                  ? 'px-1 py-0.5 bg-transparent'
                                  : `${hasPhoto || pending.replyTo ? 'p-1.5 space-y-1.5' : 'px-3.5 py-2'} text-sm leading-relaxed break-words shadow-2xs ${activeTheme.bubbleClass} rounded-tr-2xl rounded-br-md rounded-l-2xl`
                              }`}
                            >
                              {pending.replyTo && (
                                <div className="w-full text-left px-2.5 py-1.5 rounded-xl border-l-[3px] bg-white/15 border-white/85 text-white/95">
                                  <p className="text-[10px] font-bold truncate text-white/90">
                                    {pending.replyTo.senderUid === currentStudent.uid
                                      ? 'You'
                                      : pending.replyTo.senderName}
                                  </p>
                                  <p className="text-[11px] truncate text-white/85">
                                    {pending.replyTo.text ? (
                                      <AppleEmojiText text={pending.replyTo.text} />
                                    ) : pending.replyTo.hasPhoto ? (
                                      'Photo'
                                    ) : (
                                      'Message'
                                    )}
                                  </p>
                                </div>
                              )}
                              {pending.photo && (
                                <div className="w-56 sm:w-64 max-w-full rounded-xl overflow-hidden bg-black/5">
                                  <img
                                    src={pending.photo.dataUrl}
                                    alt="Sending photo"
                                    className="w-full max-h-72 object-cover"
                                  />
                                </div>
                              )}
                              {hasText &&
                                (isJumboEmoji ? (
                                  <div className="flex items-center gap-1 py-0.5">
                                    {tokenizeAppleEmojiText(pending.text.trim())
                                      .filter((t) => t.type === 'emoji')
                                      .map((t, i) => (
                                        <AppleEmoji
                                          key={`${pending.id}-je-${i}`}
                                          emoji={t.value}
                                          sizeClassName={
                                            pureEmojiCount === 1
                                              ? 'w-12 h-12 sm:w-14 sm:h-14'
                                              : 'w-9 h-9 sm:w-10 sm:h-10'
                                          }
                                          eager
                                        />
                                      ))}
                                  </div>
                                ) : (
                                  <p className={hasPhoto || pending.replyTo ? 'px-2 pb-1' : ''}>
                                    <AppleEmojiText text={pending.text} />
                                  </p>
                                ))}
                            </div>
                          </div>

                          {isFailed ? (
                            <div className="flex items-center flex-wrap justify-end gap-2 mt-1 px-1 text-[11px] text-[#E41E3F]">
                              <span className="inline-flex items-center gap-1 font-medium">
                                <AlertCircle className="w-3 h-3 shrink-0" />
                                <span>Not sent</span>
                              </span>
                              <button
                                type="button"
                                onClick={() => handleRetryPending(pending)}
                                className="inline-flex items-center gap-1 font-bold text-[#1877F2] hover:underline"
                              >
                                <RotateCcw className="w-3 h-3" />
                                Retry
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDismissPending(pending.id)}
                                className="font-medium text-[#65676B] hover:text-[#050505]"
                              >
                                Remove
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1 mt-1 px-1 text-[10px] text-[#65676B]">
                              {isSending ? (
                                <>
                                  <Loader2 className="w-3 h-3 animate-spin text-[#1877F2]" />
                                  <span>Sending...</span>
                                </>
                              ) : (
                                <>
                                  <Check className="w-3 h-3" />
                                  <span>Sent</span>
                                </>
                              )}
                            </div>
                          )}
                        </motion.div>
                      );
                    })}
                  </>
                )}
                <div ref={scrollAnchorRef} />
              </div>

              {/* Composer + Reply Preview + Pending Photo Preview + Docked Mobile / Popover Desktop iOS Emoji Keyboard */}
              <div ref={emojiContainerRef} className="relative shrink-0 bg-white border-t border-[#E4E6EB]">
                {/* Active Reply Banner */}
                <AnimatePresence>
                  {replyTarget && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="px-3 sm:px-4 pt-2 pb-1.5 bg-[#F7F8FA] border-b border-[#E4E6EB] overflow-hidden"
                    >
                      <div className="flex items-center justify-between gap-2 pl-2.5 border-l-[3px] border-[#1877F2]">
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] font-bold text-[#1877F2] truncate">
                            Replying to{' '}
                            {replyTarget.senderUid === currentStudent.uid
                              ? 'yourself'
                              : activeFriend.fullName}
                          </p>
                          <p className="text-xs text-[#65676B] truncate">
                            {replyTarget.text ? (
                              <AppleEmojiText text={replyTarget.text} />
                            ) : replyTarget.mediaAssetId ? (
                              'Photo'
                            ) : (
                              'Message'
                            )}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setReplyTarget(null)}
                          aria-label="Cancel reply"
                          className="w-8 h-8 rounded-full hover:bg-[#E4E6EB] text-[#65676B] flex items-center justify-center shrink-0"
                        >
                          <X className="w-4 h-4" />
                        </button>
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
                  className="p-2 pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))] md:p-3 flex items-center gap-1 sm:gap-2"
                >
                  <button
                    type="button"
                    disabled={preparingPhoto}
                    onClick={() => photoInputRef.current?.click()}
                    aria-label="Send photo in chat"
                    title="Send photo"
                    className="w-11 h-11 rounded-full hover:bg-[#F0F2F5] text-[#1877F2] flex items-center justify-center shrink-0 transition-colors disabled:opacity-45"
                  >
                    <ImagePlus className="w-5 h-5" />
                  </button>

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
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
                    onFocus={() => {
                      if (typeof window !== 'undefined' && window.innerWidth < 768) {
                        setEmojiOpen(false);
                      }
                    }}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={
                      replyTarget
                        ? `Reply to ${
                            replyTarget.senderUid === currentStudent.uid
                              ? 'yourself'
                              : activeFriend.fullName.split(' ')[0]
                          }...`
                        : pendingPhoto
                          ? 'Add a caption (optional)...'
                          : `Message ${activeFriend.fullName.split(' ')[0]}...`
                    }
                    className="flex-1 min-w-0 h-11 px-4 rounded-full bg-[#F0F2F5] text-sm text-[#050505] placeholder:text-[#65676B] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1877F2]/25"
                  />
                  {draft.trim() || pendingPhoto ? (
                    <motion.button
                      type="submit"
                      onMouseDown={(e) => e.preventDefault()}
                      whileTap={{ scale: 0.94 }}
                      disabled={preparingPhoto}
                      aria-label="Send message"
                      style={{ backgroundColor: activeTheme.accentHex }}
                      className="w-11 h-11 rounded-full text-white flex items-center justify-center disabled:opacity-45 transition-opacity hover:opacity-95 shrink-0"
                    >
                      <Send className="w-4 h-4" />
                    </motion.button>
                  ) : (
                    <motion.button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      whileTap={{ scale: 0.9 }}
                      disabled={preparingPhoto}
                      onClick={() => handleSendText('👍')}
                      aria-label="Send quick thumbs up"
                      title="Send Like"
                      style={{ color: activeTheme.accentHex }}
                      className="w-11 h-11 rounded-full hover:bg-[#F0F2F5] flex items-center justify-center disabled:opacity-45 transition-colors shrink-0"
                    >
                      <ThumbsUp className="w-5 h-5 fill-current" />
                    </motion.button>
                  )}
                </form>

                {/* Authentic Apple iOS Emoji Keyboard — Docked natively on Mobile, Floating Popover on Desktop */}
                <AnimatePresence>
                  {emojiOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                      className="md:absolute md:bottom-full md:left-3 md:mb-2 md:w-[392px] z-30 bg-[#F2F3F7] md:bg-white border-t md:border border-[#E4E6EB] md:rounded-2xl md:shadow-2xl overflow-hidden flex flex-col h-[min(320px,44dvh)] md:h-[360px]"
                    >
                      {/* Emoji Search & Close */}
                      <div className="px-2.5 py-2 border-b border-[#E4E6EB] flex items-center gap-2 bg-[#F7F8FA] shrink-0">
                        <div className="relative flex-1">
                          <Search className="w-3.5 h-3.5 text-[#65676B] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            type="search"
                            value={emojiQuery}
                            onChange={(e) => setEmojiQuery(e.target.value)}
                            placeholder="Search all iOS emojis..."
                            className="w-full h-9 md:h-8 pl-8 pr-2.5 rounded-xl bg-white border border-[#E4E6EB] text-xs text-[#050505] placeholder:text-[#65676B] focus:outline-none focus:border-[#1877F2]"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => setEmojiOpen(false)}
                          aria-label="Close emoji picker"
                          className="w-9 h-9 md:w-8 md:h-8 rounded-xl hover:bg-[#E4E6EB] text-[#65676B] flex items-center justify-center shrink-0"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Scrollable Authentic iOS Emoji Grid */}
                      <div className="flex-1 overflow-y-auto px-2 py-2.5 space-y-3">
                        {!emojiQuery.trim() && recentEmojis.length > 0 && (
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-[#65676B] px-1.5 mb-1">
                              Frequently Used
                            </p>
                            <div className="grid grid-cols-7 sm:grid-cols-8 gap-0.5">
                              {recentEmojis.slice(0, 16).map((char) => (
                                <button
                                  key={`recent-${char}`}
                                  type="button"
                                  onClick={() => handleInsertEmoji(char)}
                                  className="h-11 md:h-10 rounded-xl hover:bg-white active:scale-90 transition-transform flex items-center justify-center"
                                  aria-label={char}
                                >
                                  <AppleEmoji emoji={char} sizeClassName="w-7 h-7" eager />
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {emojiSearchResults ? (
                          emojiSearchResults.length === 0 ? (
                            <p className="py-10 text-center text-xs text-[#65676B]">
                              No matching emojis found.
                            </p>
                          ) : (
                            <div className="grid grid-cols-7 sm:grid-cols-8 gap-0.5">
                              {emojiSearchResults.map((item, idx) => (
                                <button
                                  key={`search-${item.char}-${idx}`}
                                  type="button"
                                  title={item.name}
                                  onClick={() => handleInsertEmoji(item.char)}
                                  className="h-11 md:h-10 rounded-xl hover:bg-white active:scale-90 transition-transform flex items-center justify-center"
                                  aria-label={item.name || item.char}
                                >
                                  <AppleEmoji emoji={item.char} sizeClassName="w-7 h-7" />
                                </button>
                              ))}
                            </div>
                          )
                        ) : (
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-[#65676B] px-1.5 mb-1">
                              {activeEmojiCategory.label}
                            </p>
                            <div className="grid grid-cols-7 sm:grid-cols-8 gap-0.5">
                              {activeEmojiCategory.items.map((item, idx) => (
                                <button
                                  key={`${activeEmojiCategory.id}-${item.char}-${idx}`}
                                  type="button"
                                  title={item.name}
                                  onClick={() => handleInsertEmoji(item.char)}
                                  className="h-11 md:h-10 rounded-xl hover:bg-white active:scale-90 transition-transform flex items-center justify-center"
                                  aria-label={item.name || item.char}
                                >
                                  <AppleEmoji emoji={item.char} sizeClassName="w-7 h-7" />
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Authentic iOS Bottom Category Bar */}
                      {!emojiQuery.trim() && (
                        <div className="px-1.5 py-1.5 border-t border-[#E4E6EB] flex items-center justify-between gap-0.5 overflow-x-auto no-scrollbar bg-white shrink-0">
                          {IOS_EMOJI_CATEGORIES.map((cat) => {
                            const selected = cat.id === activeEmojiCategory.id;
                            return (
                              <button
                                key={cat.id}
                                type="button"
                                onClick={() => setActiveEmojiCatId(cat.id)}
                                title={cat.label}
                                aria-label={cat.label}
                                className={`min-w-[38px] h-9 px-1.5 rounded-xl shrink-0 flex items-center justify-center transition-colors ${
                                  selected
                                    ? 'bg-[#E7F3FF] ring-1 ring-[#1877F2]/30'
                                    : 'opacity-70 hover:opacity-100 hover:bg-[#F0F2F5]'
                                }`}
                              >
                                <AppleEmoji emoji={cat.icon} sizeClassName="w-5 h-5" eager />
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          )}
        </section>
      </div>

      {/* Long-Press / Context Action Sheet for Reply, Delete for Me, Delete for Everyone */}
      <AnimatePresence>
        {actionMessage && activeFriend && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4"
            onClick={() => !deletingAction && setActionMessage(null)}
          >
            <motion.div
              initial={{ y: 28, opacity: 0, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 20, opacity: 0, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-sm bg-white rounded-t-3xl sm:rounded-2xl border border-[#E4E6EB] shadow-2xl overflow-hidden pb-safe"
            >
              <div className="w-10 h-1 rounded-full bg-slate-300 mx-auto mt-2.5 sm:hidden" />
              <div className="px-4 py-3 border-b border-[#E4E6EB] flex items-center justify-between gap-2 bg-[#F7F8FA]">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#050505] truncate">
                    {actionMessage.senderUid === currentStudent.uid
                      ? 'Your message'
                      : activeFriend.fullName}
                    {actionMessage.senderUid === currentStudent.uid && (
                      <span className="ml-1.5 font-semibold text-[#1877F2]">
                        ·{' '}
                        {messageReceiptState.isSeenByPartner(actionMessage) ? 'Seen' : 'Sent'}
                      </span>
                    )}
                  </p>
                  <p className="text-[11px] text-[#65676B] truncate mt-0.5">
                    {actionMessage.deletedForEveryone ? (
                      'Unsent message'
                    ) : actionMessage.text ? (
                      <AppleEmojiText text={actionMessage.text} />
                    ) : actionMessage.mediaAssetId ? (
                      'Photo'
                    ) : (
                      'Message'
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={Boolean(deletingAction)}
                  onClick={() => setActionMessage(null)}
                  aria-label="Close message options"
                  className="w-8 h-8 rounded-full hover:bg-[#E4E6EB] text-[#65676B] flex items-center justify-center shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {!actionMessage.deletedForEveryone && (
                <div className="px-4 pt-3 pb-1 flex items-center justify-between gap-1 bg-white">
                  {MESSAGE_QUICK_REACTIONS.map((emoji) => {
                    const selected =
                      actionMessage.reactions?.[currentStudent.uid] === emoji;
                    return (
                      <button
                        key={`sheet-react-${emoji}`}
                        type="button"
                        onClick={() => {
                          void handleToggleMessageReaction(actionMessage, emoji);
                          setActionMessage(null);
                        }}
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-transform hover:scale-110 active:scale-95 ${
                          selected ? 'bg-[#E7F3FF] ring-1 ring-[#1877F2]/30' : 'hover:bg-[#F0F2F5]'
                        }`}
                      >
                        <AppleEmoji emoji={emoji} sizeClassName="w-6 h-6" eager />
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="p-2.5 space-y-1">
                {!actionMessage.deletedForEveryone && (
                  <button
                    type="button"
                    disabled={Boolean(deletingAction)}
                    onClick={() => {
                      setReplyTarget(actionMessage);
                      setActionMessage(null);
                      requestAnimationFrame(() => draftInputRef.current?.focus());
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl hover:bg-[#E7F3FF] text-left flex items-center gap-3 text-sm font-semibold text-[#050505] hover:text-[#1877F2] transition-colors"
                  >
                    <CornerUpLeft className="w-4 h-4 text-[#1877F2] shrink-0" />
                    <span>Reply</span>
                  </button>
                )}

                {!actionMessage.deletedForEveryone && actionMessage.text && (
                  <button
                    type="button"
                    disabled={Boolean(deletingAction)}
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(actionMessage.text);
                        onToast('Message copied.');
                      } catch {
                        onToast('Unable to copy text.');
                      }
                      setActionMessage(null);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl hover:bg-[#F0F2F5] text-left flex items-center gap-3 text-sm font-semibold text-[#050505] transition-colors"
                  >
                    <Copy className="w-4 h-4 text-[#65676B] shrink-0" />
                    <span>Copy Text</span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={Boolean(deletingAction)}
                  onClick={() => void handleDeleteForMe(actionMessage)}
                  className="w-full px-3.5 py-2.5 rounded-xl hover:bg-[#F0F2F5] text-left flex items-center gap-3 text-sm font-semibold text-[#050505] transition-colors disabled:opacity-50"
                >
                  {deletingAction === 'me' ? (
                    <Loader2 className="w-4 h-4 animate-spin text-[#65676B] shrink-0" />
                  ) : (
                    <Trash2 className="w-4 h-4 text-[#65676B] shrink-0" />
                  )}
                  <div className="min-w-0">
                    <span className="block">Delete for Me</span>
                    <span className="block text-[11px] font-normal text-[#65676B]">
                      Removes this message only from your chat
                    </span>
                  </div>
                </button>

                {actionMessage.senderUid === currentStudent.uid &&
                  !actionMessage.deletedForEveryone && (
                    <button
                      type="button"
                      disabled={Boolean(deletingAction)}
                      onClick={() => void handleDeleteForEveryone(actionMessage)}
                      className="w-full px-3.5 py-2.5 rounded-xl hover:bg-rose-50 text-left flex items-center gap-3 text-sm font-semibold text-[#E41E3F] transition-colors disabled:opacity-50"
                    >
                      {deletingAction === 'everyone' ? (
                        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                      ) : (
                        <Ban className="w-4 h-4 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <span className="block">Delete for Everyone</span>
                        <span className="block text-[11px] font-normal text-rose-500">
                          Unsends this message for both of you
                        </span>
                      </div>
                    </button>
                  )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
