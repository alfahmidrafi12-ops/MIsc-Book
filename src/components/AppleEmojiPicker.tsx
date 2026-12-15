import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import {
  getRecentEmojis,
  IOS_EMOJI_CATEGORIES,
  saveRecentEmoji,
} from '../data/iosEmojis';
import { AppleEmoji } from './AppleEmoji';

interface AppleEmojiPickerProps {
  onSelect: (emoji: string) => void;
  onClose: () => void;
  maxHeightClassName?: string;
}

export const AppleEmojiPicker: React.FC<AppleEmojiPickerProps> = ({
  onSelect,
  onClose,
  maxHeightClassName = 'h-[230px]',
}) => {
  const [query, setQuery] = useState('');
  const [activeCatId, setActiveCatId] = useState<string>(IOS_EMOJI_CATEGORIES[0].id);
  const [recentEmojis, setRecentEmojis] = useState<string[]>(() => getRecentEmojis());

  const activeCategory = useMemo(
    () => IOS_EMOJI_CATEGORIES.find((c) => c.id === activeCatId) || IOS_EMOJI_CATEGORIES[0],
    [activeCatId]
  );

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const results: string[] = [];
    for (const cat of IOS_EMOJI_CATEGORIES) {
      for (const item of cat.items) {
        if (item.name.toLowerCase().includes(q) || item.char === q) {
          results.push(item.char);
          if (results.length >= 64) return results;
        }
      }
    }
    return results;
  }, [query]);

  const handlePick = (emoji: string) => {
    saveRecentEmoji(emoji);
    setRecentEmojis(getRecentEmojis());
    onSelect(emoji);
  };

  return (
    <div
      className={`rounded-xl border border-[#CED0D4] bg-white shadow-lg overflow-hidden flex flex-col ${maxHeightClassName}`}
    >
      <div className="px-2.5 py-2 border-b border-[#E4E6EB] bg-[#F7F8FA] flex items-center gap-2 shrink-0">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-[#65676B] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search iOS emojis..."
            className="w-full h-8 pl-8 pr-2.5 rounded-lg bg-white border border-[#E4E6EB] text-xs text-[#050505] placeholder:text-[#65676B] focus:outline-none focus:border-[#1877F2]"
          />
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close emoji picker"
          className="w-8 h-8 rounded-lg hover:bg-[#E4E6EB] text-[#65676B] flex items-center justify-center shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-2 space-y-2.5">
        {query.trim() ? (
          searchResults.length > 0 ? (
            <div className="grid grid-cols-8 gap-0.5">
              {searchResults.map((char) => (
                <button
                  key={`search-${char}`}
                  type="button"
                  onClick={() => handlePick(char)}
                  className="h-9 rounded-lg hover:bg-[#F0F2F5] active:scale-90 transition-transform flex items-center justify-center"
                  aria-label={char}
                >
                  <AppleEmoji emoji={char} sizeClassName="w-6 h-6" eager />
                </button>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#65676B] text-center py-6">No emojis found.</p>
          )
        ) : (
          <>
            {recentEmojis.length > 0 && (
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#65676B] px-1 mb-1">
                  Recently Used
                </p>
                <div className="grid grid-cols-8 gap-0.5">
                  {recentEmojis.slice(0, 16).map((char) => (
                    <button
                      key={`rec-${char}`}
                      type="button"
                      onClick={() => handlePick(char)}
                      className="h-9 rounded-lg hover:bg-[#F0F2F5] active:scale-90 transition-transform flex items-center justify-center"
                      aria-label={char}
                    >
                      <AppleEmoji emoji={char} sizeClassName="w-6 h-6" eager />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#65676B] px-1 mb-1">
                {activeCategory.label}
              </p>
              <div className="grid grid-cols-8 gap-0.5">
                {activeCategory.items.slice(0, 120).map((item) => (
                  <button
                    key={`${activeCategory.id}-${item.char}`}
                    type="button"
                    onClick={() => handlePick(item.char)}
                    className="h-9 rounded-lg hover:bg-[#F0F2F5] active:scale-90 transition-transform flex items-center justify-center"
                    aria-label={item.name}
                  >
                    <AppleEmoji emoji={item.char} sizeClassName="w-6 h-6" />
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {!query.trim() && (
        <div className="px-1.5 py-1 border-t border-[#E4E6EB] bg-[#F7F8FA] flex items-center justify-between gap-0.5 overflow-x-auto no-scrollbar shrink-0">
          {IOS_EMOJI_CATEGORIES.map((cat) => {
            const active = cat.id === activeCatId;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCatId(cat.id)}
                title={cat.label}
                aria-label={cat.label}
                className={`min-w-[34px] h-8 rounded-lg flex items-center justify-center transition-colors shrink-0 ${
                  active ? 'bg-[#E7F3FF] ring-1 ring-[#1877F2]/30' : 'hover:bg-[#E4E6EB]/70'
                }`}
              >
                <AppleEmoji emoji={cat.icon} sizeClassName="w-4 h-4" eager />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
