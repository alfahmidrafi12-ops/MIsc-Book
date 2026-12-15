import React, { useMemo, useState } from 'react';
import { getAppleEmojiUrl, tokenizeAppleEmojiText } from '../data/iosEmojis';

interface AppleEmojiProps {
  emoji: string;
  sizeClassName?: string;
  className?: string;
  eager?: boolean;
}

export const AppleEmoji: React.FC<AppleEmojiProps> = ({
  emoji,
  sizeClassName = 'w-[1.2em] h-[1.2em]',
  className = '',
  eager = false,
}) => {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const url = getAppleEmojiUrl(emoji);

  if (!url || failedUrl === url) {
    return (
      <span role="img" aria-label={emoji} className={`inline-block leading-none ${className}`}>
        {emoji}
      </span>
    );
  }

  return (
    <img
      src={url}
      alt={emoji}
      draggable={false}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailedUrl(url)}
      className={`inline-block align-[-0.2em] object-contain select-text pointer-events-none ${sizeClassName} ${className}`}
    />
  );
};

interface AppleEmojiTextProps {
  text: string;
  emojiSizeClassName?: string;
  className?: string;
}

export const AppleEmojiText: React.FC<AppleEmojiTextProps> = ({
  text,
  emojiSizeClassName = 'w-[1.25em] h-[1.25em]',
  className,
}) => {
  const tokens = useMemo(() => tokenizeAppleEmojiText(text), [text]);

  if (!text) return null;

  return (
    <span className={className}>
      {tokens.map((token, idx) =>
        token.type === 'emoji' ? (
          <AppleEmoji
            key={`${idx}-${token.value}`}
            emoji={token.value}
            sizeClassName={`${emojiSizeClassName} mx-[0.04em]`}
          />
        ) : (
          <React.Fragment key={idx}>{token.value}</React.Fragment>
        )
      )}
    </span>
  );
};
