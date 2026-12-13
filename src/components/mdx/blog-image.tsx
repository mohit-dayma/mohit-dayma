'use client';

import { useCallback, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { AnimatePresence } from 'motion/react';
import { Maximize2 } from 'lucide-react';
import { ImageLightbox } from './image-lightbox';

interface BlogImageProps {
  src: string;
  alt: string;
  width: number | string;
  height: number | string;
  caption?: string;
  zoomable?: boolean;
}

const subscribeNoop = () => () => {};

const useIsClient = () =>
  useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );

export const BlogImage = ({
  src,
  alt,
  width,
  height,
  caption,
  zoomable = true,
}: BlogImageProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const isClient = useIsClient();

  const numericWidth = Number(width);
  const numericHeight = Number(height);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    triggerRef.current?.focus();
  }, []);

  return (
    <figure className="my-8">
      {zoomable ? (
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={`Expand image: ${caption || alt}`}
          className="group relative block w-full cursor-zoom-in overflow-hidden rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
        >
          <Image
            src={src}
            alt={alt}
            width={numericWidth}
            height={numericHeight}
            sizes="(max-width: 768px) 100vw, 768px"
            className="h-auto w-full rounded-lg transition-transform duration-300 ease-out group-hover:scale-[1.005]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-2.5 bottom-2.5 flex items-center gap-1.5 rounded-md border border-line bg-background/85 px-2 py-1 font-mono text-[11px] text-muted opacity-0 backdrop-blur-xs transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
          >
            <Maximize2 className="size-3" />
            <span>Zoom</span>
          </span>
        </button>
      ) : (
        <Image
          src={src}
          alt={alt}
          width={numericWidth}
          height={numericHeight}
          sizes="(max-width: 768px) 100vw, 768px"
          className="h-auto w-full rounded-lg"
        />
      )}

      {caption && (
        <figcaption className="mt-2.5 text-center font-mono text-xs text-faint">
          {caption}
        </figcaption>
      )}

      {zoomable &&
        isClient &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <ImageLightbox
                src={src}
                alt={alt}
                width={numericWidth}
                height={numericHeight}
                caption={caption}
                onClose={handleClose}
              />
            )}
          </AnimatePresence>,
          document.body,
        )}
    </figure>
  );
};
