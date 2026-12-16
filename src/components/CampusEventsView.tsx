import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CalendarDays,
  Check,
  Clock,
  Loader2,
  MapPin,
  Plus,
  Search,
  Star,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { CampusEvent, SCHEMA_LIMITS, StudentProfile } from '../types/campus';
import { getReadableErrorMessage } from '../lib/firebase';
import { AppleEmojiText } from './AppleEmoji';

interface CampusEventsViewProps {
  student: StudentProfile;
  isAdmin?: boolean;
  events: CampusEvent[];
  rsvpsByEvent: Record<string, 'going' | 'interested'>;
  studentsByUid: Record<string, StudentProfile>;
  onCreateEvent: (payload: {
    title: string;
    description: string;
    location: string;
    eventDate: string;
    category: string;
  }) => Promise<string>;
  onRsvpEvent: (
    event: CampusEvent,
    nextStatus: 'going' | 'interested' | null
  ) => Promise<void>;
  onDeleteEvent: (eventId: string) => Promise<void>;
  onOpenAuthor: (uid: string) => void;
  onToast: (msg: string) => void;
}

const EVENT_CATEGORIES = [
  'Academic & Fair',
  'Sports Match',
  'Cultural Fest',
  'Club Meetup',
  'Exam Prep',
  'Campus Assembly',
];

function parseCalendarBadge(rawDate: string): { month: string; day: string } {
  const parsed = new Date(rawDate);
  if (!Number.isNaN(parsed.getTime())) {
    return {
      month: parsed.toLocaleString(undefined, { month: 'short' }).toUpperCase(),
      day: String(parsed.getDate()),
    };
  }
  const match = rawDate.match(/\b([A-Za-z]{3,9})\s+(\d{1,2})\b/);
  if (match) {
    return {
      month: match[1].slice(0, 3).toUpperCase(),
      day: match[2],
    };
  }
  return { month: 'MISC', day: '📅' };
}

function formatReadableEventDate(rawDate: string): string {
  const parsed = new Date(rawDate);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toLocaleString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  }
  return rawDate;
}

export const CampusEventsView: React.FC<CampusEventsViewProps> = ({
  student,
  isAdmin = false,
  events,
  rsvpsByEvent,
  studentsByUid,
  onCreateEvent,
  onRsvpEvent,
  onDeleteEvent,
  onOpenAuthor,
  onToast,
}) => {
  const [subTab, setSubTab] = useState<'upcoming' | 'rsvps'>('upcoming');
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState(EVENT_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const [busyEventId, setBusyEventId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const myRsvpCount = useMemo(
    () => events.filter((e) => Boolean(rsvpsByEvent[e.id])).length,
    [events, rsvpsByEvent]
  );

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((ev) => {
      if (subTab === 'rsvps' && !rsvpsByEvent[ev.id]) return false;
      if (!q) return true;
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.location.toLowerCase().includes(q) ||
        ev.category.toLowerCase().includes(q) ||
        ev.description.toLowerCase().includes(q)
      );
    });
  }, [events, subTab, rsvpsByEvent, search]);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (creating) return;
    setCreateError(null);
    setCreating(true);
    try {
      await onCreateEvent({
        title,
        description,
        location,
        eventDate,
        category,
      });
      setTitle('');
      setEventDate('');
      setLocation('');
      setCategory(EVENT_CATEGORIES[0]);
      setDescription('');
      setCreateOpen(false);
      onToast('Event published to campus!');
    } catch (err) {
      setCreateError(getReadableErrorMessage(err, 'Could not publish event.'));
    } finally {
      setCreating(false);
    }
  };

  const handleToggleRsvp = async (
    event: CampusEvent,
    clicked: 'going' | 'interested'
  ) => {
    if (busyEventId) return;
    const current = rsvpsByEvent[event.id];
    const next = current === clicked ? null : clicked;
    setBusyEventId(event.id);
    try {
      await onRsvpEvent(event, next);
    } catch (err) {
      onToast(getReadableErrorMessage(err, 'Could not update RSVP.'));
    } finally {
      setBusyEventId(null);
    }
  };

  const handleDelete = async (eventId: string) => {
    if (deletingId) return;
    setDeletingId(eventId);
    try {
      await onDeleteEvent(eventId);
      onToast('Event deleted.');
    } catch (err) {
      onToast(getReadableErrorMessage(err, 'Could not delete event.'));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="fb-feed-card p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-xl font-extrabold text-[#050505]">Campus Events</h1>
            <p className="text-xs text-[#65676B] mt-0.5">
              Discover fests, sports fixtures, club meetups, and study sessions
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="h-10 px-4 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            Create Event
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#F0F2F5] w-full sm:w-fit">
            <button
              type="button"
              onClick={() => setSubTab('upcoming')}
              className={`flex-1 sm:flex-initial px-3.5 h-10 sm:h-8 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                subTab === 'upcoming'
                  ? 'bg-white text-[#1877F2] shadow-2xs'
                  : 'text-[#65676B] hover:text-[#050505]'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              Upcoming ({events.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('rsvps')}
              className={`flex-1 sm:flex-initial px-3.5 h-10 sm:h-8 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                subTab === 'rsvps'
                  ? 'bg-white text-[#1877F2] shadow-2xs'
                  : 'text-[#65676B] hover:text-[#050505]'
              }`}
            >
              <Star className="w-3.5 h-3.5" />
              Your RSVPs ({myRsvpCount})
            </button>
          </div>

          <div className="relative flex-1 sm:max-w-xs">
            <Search className="w-4 h-4 text-[#65676B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search campus events..."
              className="w-full h-10 sm:h-9 pl-9 pr-3.5 rounded-full bg-[#F0F2F5] text-base sm:text-sm text-[#050505] placeholder:text-[#65676B] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1877F2]/25"
            />
          </div>
        </div>
      </div>

      {filteredEvents.length === 0 ? (
        <div className="fb-feed-card p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-[#E7F3FF] text-[#1877F2] flex items-center justify-center mx-auto">
            <CalendarDays className="w-6 h-6" />
          </div>
          <h3 className="font-display text-base font-bold text-[#050505]">
            {subTab === 'rsvps' ? 'No saved RSVPs yet' : 'No upcoming campus events yet'}
          </h3>
          <p className="text-xs text-[#65676B] max-w-sm mx-auto">
            Post a campus club gathering, exam workshop, or tournament so students can RSVP.
          </p>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create Event
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredEvents.map((ev) => {
            const badge = parseCalendarBadge(ev.eventDate);
            const myRsvp = rsvpsByEvent[ev.id];
            const canDelete = ev.creatorUid === student.uid || isAdmin;
            const busy = busyEventId === ev.id;
            const organizerName =
              studentsByUid[ev.creatorUid]?.fullName || ev.creatorName;

            return (
              <div
                key={ev.id}
                className="fb-feed-card p-4 sm:p-5 flex flex-col justify-between gap-3.5"
              >
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    {/* Calendar Tile */}
                    <div className="w-14 h-14 rounded-2xl border border-[#E4E6EB] bg-white shadow-2xs overflow-hidden shrink-0 flex flex-col text-center">
                      <span className="bg-[#E41E3F] text-white text-[10px] font-bold tracking-wider py-0.5">
                        {badge.month}
                      </span>
                      <span className="flex-1 flex items-center justify-center font-display text-lg font-extrabold text-[#050505]">
                        {badge.day}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-[#E7F3FF] text-[#1877F2] text-[10px] font-bold">
                          {ev.category}
                        </span>
                        {canDelete && (
                          <button
                            type="button"
                            disabled={deletingId === ev.id}
                            onClick={() => void handleDelete(ev.id)}
                            aria-label="Delete event"
                            className="w-7 h-7 rounded-full hover:bg-rose-50 text-[#65676B] hover:text-[#E41E3F] flex items-center justify-center transition-colors shrink-0"
                          >
                            {deletingId === ev.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}
                      </div>
                      <h2 className="font-display text-base font-bold text-[#050505] leading-snug mt-1">
                        <AppleEmojiText text={ev.title} />
                      </h2>
                      <p className="text-xs text-[#E41E3F] font-semibold mt-0.5 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{formatReadableEventDate(ev.eventDate)}</span>
                      </p>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-[#050505] leading-relaxed">
                    <AppleEmojiText text={ev.description} />
                  </p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#65676B]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#F3425F] shrink-0" />
                      <span className="font-medium text-[#050505]">{ev.location}</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-[#1877F2] shrink-0" />
                      <span>
                        {ev.goingCount} going · {ev.interestedCount} interested
                      </span>
                    </span>
                  </div>

                  <p className="text-[11px] text-[#65676B]">
                    Hosted by{' '}
                    <button
                      type="button"
                      onClick={() => onOpenAuthor(ev.creatorUid)}
                      className="font-semibold text-[#050505] hover:underline"
                    >
                      {organizerName}
                    </button>
                  </p>
                </div>

                {/* Facebook Going / Interested RSVP Buttons */}
                <div className="pt-2 border-t border-[#E4E6EB] grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleToggleRsvp(ev, 'interested')}
                    className={`h-9 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 ${
                      myRsvp === 'interested'
                        ? 'bg-[#E7F3FF] text-[#1877F2]'
                        : 'bg-[#F0F2F5] hover:bg-[#E4E6EB] text-[#050505]'
                    }`}
                  >
                    <Star
                      className={`w-4 h-4 ${
                        myRsvp === 'interested' ? 'fill-[#1877F2] text-[#1877F2]' : ''
                      }`}
                    />
                    {myRsvp === 'interested' ? 'Interested ✓' : 'Interested'}
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleToggleRsvp(ev, 'going')}
                    className={`h-9 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 ${
                      myRsvp === 'going'
                        ? 'bg-[#1877F2] text-white'
                        : 'bg-[#E7F3FF] hover:bg-[#DBEAFE] text-[#1877F2]'
                    }`}
                  >
                    {busy ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Check className="w-4 h-4" />
                    )}
                    {myRsvp === 'going' ? 'Going' : 'Going'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Event Modal */}
      <AnimatePresence>
        {createOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4"
            onClick={() => !creating && setCreateOpen(false)}
          >
            <motion.div
              initial={{ y: 24, opacity: 0, scale: 0.97 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 20, opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-[#E4E6EB] shadow-2xl overflow-hidden max-h-[90dvh] flex flex-col"
            >
              <div className="w-10 h-1 rounded-full bg-[#CED0D4] mx-auto mt-2.5 sm:hidden shrink-0" />
              <div className="px-4 py-3.5 border-b border-[#E4E6EB] flex items-center justify-between shrink-0">
                <h2 className="font-display text-base font-bold text-[#050505]">Create Event</h2>
                <button
                  type="button"
                  disabled={creating}
                  onClick={() => setCreateOpen(false)}
                  aria-label="Close create event modal"
                  className="w-10 h-10 sm:w-9 sm:h-9 rounded-full bg-[#F0F2F5] hover:bg-[#E4E6EB] text-[#65676B] flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateSubmit} className="p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:pb-4 space-y-3 overflow-y-auto overscroll-contain">
                {createError && (
                  <p className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                    {createError}
                  </p>
                )}

                <div>
                  <label className="block text-xs font-bold text-[#050505] mb-1">
                    Event Title
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={SCHEMA_LIMITS.eventTitleMax}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Annual Science & Robotics Expo"
                    className="w-full h-10 px-3.5 rounded-xl bg-[#F0F2F5] text-sm text-[#050505] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1877F2]/30"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-bold text-[#050505] mb-1">
                      Date &amp; Time
                    </label>
                    <input
                      type="datetime-local"
                      required
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-[#F0F2F5] text-xs sm:text-sm text-[#050505] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1877F2]/30"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#050505] mb-1">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-[#F0F2F5] text-xs sm:text-sm text-[#050505] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1877F2]/30"
                    >
                      {EVENT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#050505] mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={SCHEMA_LIMITS.locationMax}
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Main Auditorium"
                    className="w-full h-10 px-3.5 rounded-xl bg-[#F0F2F5] text-sm text-[#050505] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1877F2]/30"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#050505] mb-1">
                    Event Details
                  </label>
                  <textarea
                    required
                    rows={3}
                    maxLength={SCHEMA_LIMITS.eventDescriptionMax}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Tell classmates what to bring, schedule, and highlights..."
                    className="w-full p-3 rounded-xl bg-[#F0F2F5] text-sm text-[#050505] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1877F2]/30 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={
                    creating ||
                    title.trim().length < 2 ||
                    location.trim().length < 2 ||
                    !eventDate ||
                    description.trim().length < 2
                  }
                  className="w-full h-11 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-bold inline-flex items-center justify-center gap-2 disabled:opacity-50 transition-colors"
                >
                  {creating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Publishing Event...
                    </>
                  ) : (
                    <>
                      <CalendarDays className="w-4 h-4" />
                      Publish Event
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
