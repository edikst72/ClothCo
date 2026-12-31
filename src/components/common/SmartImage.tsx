import React, { useState } from 'react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  cssFilter?: string;
  objectPosition?: string;
  scale?: number;
  loading?: 'lazy' | 'eager';
}

export const SmartImage: React.FC<SmartImageProps> = ({
  src,
  alt,
  className = '',
  cssFilter,
  objectPosition = '50% 50%',
  scale = 1,
  loading = 'lazy',
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#ECECEB] text-[#5A5A56] p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          className="w-10 h-10 mb-2 opacity-50"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        >
          <path d="M6.5 4L3 7.5 6 10l2-1.5V20h8V8.5L18 10l3-2.5L17.5 4h-3c0 1.38-1.12 2.5-2.5 2.5S9.5 5.38 9.5 4h-3z" />
        </svg>
        <span className="text-xs font-medium tracking-tight line-clamp-2 max-w-[160px]">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      style={{
        filter: cssFilter && cssFilter !== 'none' ? cssFilter : undefined,
        objectPosition,
        transform: scale !== 1 ? `scale(${scale})` : undefined,
      }}
    />
  );
};
