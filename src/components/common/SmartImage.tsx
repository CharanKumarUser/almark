"use client";

import { useEffect, useState, type ImgHTMLAttributes } from "react";
import { BUSINESS_IMAGE_FALLBACK_URL } from "../../lib/business-images";

interface SmartImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  fallbackSrc?: string;
}

export function SmartImage({
  src,
  fallbackSrc = BUSINESS_IMAGE_FALLBACK_URL,
  alt,
  onError,
  ...props
}: SmartImageProps) {
  const [currentSrc, setCurrentSrc] = useState(src || fallbackSrc);
  const [hasFallback, setHasFallback] = useState(false);

  useEffect(() => {
    setCurrentSrc(src || fallbackSrc);
    setHasFallback(false);
  }, [fallbackSrc, src]);

  return (
    <img
      {...props}
      src={currentSrc || fallbackSrc}
      alt={alt}
      decoding={props.decoding ?? "async"}
      onError={(event) => {
        onError?.(event);

        if (hasFallback || !fallbackSrc) {
          return;
        }

        setHasFallback(true);
        setCurrentSrc(fallbackSrc);
      }}
    />
  );
}
