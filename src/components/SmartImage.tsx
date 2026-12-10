import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { resolveMediaUrl } from '../firebase';
import { resolveAssetUrl } from '../types';

interface SmartImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const SmartImage: React.FC<SmartImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel = 'MISS DAILY KAY',
}) => {
  const [resolved, setResolved] = useState<string>(
    src && !src.startsWith('mdk-media:') ? resolveAssetUrl(src) : ''
  );
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    let active = true;
    setErrored(false);
    if (!src) {
      setResolved('');
      return;
    }
    if (src.startsWith('mdk-media:')) {
      resolveMediaUrl(src).then((url) => {
        if (active) setResolved(resolveAssetUrl(url));
      });
    } else {
      setResolved(resolveAssetUrl(src));
    }
    return () => {
      active = false;
    };
  }, [src]);

  if (!resolved || errored) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F4EBDD] via-[#FFF9F0] to-[#EADBC4] text-[#581D32] p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Sparkles className="w-6 h-6 text-[#C9A35C] mb-2" strokeWidth={1.5} />
        <span className="text-xs font-serif tracking-wider uppercase font-semibold">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className={className}
      loading="lazy"
    />
  );
};
