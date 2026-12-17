import React, { memo, useEffect, useState } from 'react';
import { CAMPUS_LOGO_PATH } from '../types/campus';
import { getCachedMedia, loadMediaAssetUrl } from '../lib/mediaPipeline';

interface AssetImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackSrc?: string;
  eager?: boolean;
}

export const AssetImage: React.FC<AssetImageProps> = memo(
  ({
    src = '',
    alt,
    className = '',
    fallbackSrc = CAMPUS_LOGO_PATH,
    eager = false,
  }) => {
    const isAsset = src.startsWith('asset:');
    const assetId = isAsset ? src.slice(6) : '';
    const [resolved, setResolved] = useState<string>(() =>
      isAsset ? getCachedMedia(assetId) || '' : src
    );

    useEffect(() => {
      let active = true;
      if (!isAsset) {
        setResolved(src);
        return;
      }
      const cached = getCachedMedia(assetId);
      if (cached) {
        setResolved(cached);
        return;
      }
      setResolved('');
      loadMediaAssetUrl(assetId)
        .then((dataUrl) => {
          if (active && dataUrl) setResolved(dataUrl);
        })
        .catch(() => {});
      return () => {
        active = false;
      };
    }, [src, isAsset, assetId]);

    return (
      <img
        src={resolved || fallbackSrc}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        referrerPolicy="no-referrer"
        onError={(e) => {
          const target = e.currentTarget;
          if (target.src !== window.location.origin + fallbackSrc && fallbackSrc) {
            target.src = fallbackSrc;
          }
        }}
        className={className}
      />
    );
  }
);

AssetImage.displayName = 'AssetImage';
