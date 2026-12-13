'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { motion, useReducedMotion } from 'motion/react';
import { RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';

interface ImageLightboxProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
  onClose: () => void;
}

interface Point {
  x: number;
  y: number;
}

const MIN_SCALE = 1;
const MAX_SCALE = 3;
const CLICK_ZOOM_SCALE = 2;
const BUTTON_ZOOM_STEP = 0.5;
const DRAG_THRESHOLD_PX = 6;

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const getDistance = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);

const getMidpoint = (a: Point, b: Point): Point => ({
  x: (a.x + b.x) / 2,
  y: (a.y + b.y) / 2,
});

export const ImageLightbox = ({
  src,
  alt,
  width,
  height,
  caption,
  onClose,
}: ImageLightboxProps) => {
  const prefersReducedMotion = useReducedMotion();
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState<Point>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [animateTransform, setAnimateTransform] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const imageBoxRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const backdropPointerDownRef = useRef(false);

  // Mirror zoom/pan in refs so pointer/wheel handlers always read fresh values.
  const transformRef = useRef({ scale: 1, offset: { x: 0, y: 0 } });
  const pointersRef = useRef<Map<number, Point>>(new Map());
  const dragOriginRef = useRef<{
    pointer: Point;
    offset: Point;
    moved: boolean;
  } | null>(null);
  const pinchStartRef = useRef<{
    distance: number;
    scale: number;
    midpoint: Point;
    offset: Point;
  } | null>(null);

  const clampOffset = useCallback(
    (nextOffset: Point, nextScale: number): Point => {
      if (nextScale <= MIN_SCALE) {
        return { x: 0, y: 0 };
      }

      const box = imageBoxRef.current;
      if (!box) {
        return nextOffset;
      }

      const maxX = ((nextScale - 1) * box.offsetWidth) / 2;
      const maxY = ((nextScale - 1) * box.offsetHeight) / 2;

      return {
        x: clamp(nextOffset.x, -maxX, maxX),
        y: clamp(nextOffset.y, -maxY, maxY),
      };
    },
    [],
  );

  const applyTransform = useCallback(
    (nextScale: number, nextOffset: Point, smooth: boolean) => {
      const clampedScale = clamp(nextScale, MIN_SCALE, MAX_SCALE);
      const snappedScale = clampedScale < 1.02 ? MIN_SCALE : clampedScale;
      const clampedOffset = clampOffset(nextOffset, snappedScale);

      transformRef.current = { scale: snappedScale, offset: clampedOffset };
      setAnimateTransform(smooth && !prefersReducedMotion);
      setScale(snappedScale);
      setOffset(clampedOffset);
    },
    [clampOffset, prefersReducedMotion],
  );

  const zoomAtPoint = useCallback(
    (nextScale: number, clientPoint: Point, smooth: boolean) => {
      const { scale: prevScale, offset: prevOffset } = transformRef.current;
      const clampedScale = clamp(nextScale, MIN_SCALE, MAX_SCALE);

      if (clampedScale <= 1.02) {
        applyTransform(MIN_SCALE, { x: 0, y: 0 }, smooth);
        return;
      }

      const stage = stageRef.current;
      if (!stage) {
        applyTransform(clampedScale, prevOffset, smooth);
        return;
      }

      const rect = stage.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = clientPoint.x - centerX;
      const dy = clientPoint.y - centerY;
      const ratio = clampedScale / prevScale;

      const nextOffset = {
        x: dx - (dx - prevOffset.x) * ratio,
        y: dy - (dy - prevOffset.y) * ratio,
      };

      applyTransform(clampedScale, nextOffset, smooth);
    },
    [applyTransform],
  );

  const zoomBy = useCallback(
    (delta: number) => {
      const { scale: prevScale, offset: prevOffset } = transformRef.current;
      const nextScale = clamp(
        Math.round((prevScale + delta) * 10) / 10,
        MIN_SCALE,
        MAX_SCALE,
      );
      const ratio = nextScale / prevScale;
      applyTransform(
        nextScale,
        { x: prevOffset.x * ratio, y: prevOffset.y * ratio },
        true,
      );
    },
    [applyTransform],
  );

  const resetZoom = useCallback(() => {
    applyTransform(MIN_SCALE, { x: 0, y: 0 }, true);
  }, [applyTransform]);

  // Lock body scroll and focus close button on mount.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  // Keyboard shortcuts: Esc to close, +/- to zoom, 0 to reset.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (event.key === '+' || event.key === '=') {
        event.preventDefault();
        zoomBy(BUTTON_ZOOM_STEP);
      } else if (event.key === '-' || event.key === '_') {
        event.preventDefault();
        zoomBy(-BUTTON_ZOOM_STEP);
      } else if (event.key === '0') {
        event.preventDefault();
        resetZoom();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, resetZoom, zoomBy]);

  // Non-passive wheel listener for smooth cursor-centered zoom without page scroll.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      const delta = clamp(event.deltaY, -120, 120);
      const factor = Math.exp(-delta * 0.004);
      const nextScale = transformRef.current.scale * factor;
      zoomAtPoint(nextScale, { x: event.clientX, y: event.clientY }, false);
    };

    stage.addEventListener('wheel', handleWheel, { passive: false });
    return () => stage.removeEventListener('wheel', handleWheel);
  }, [zoomAtPoint]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;

    event.currentTarget.setPointerCapture(event.pointerId);
    const point = { x: event.clientX, y: event.clientY };
    pointersRef.current.set(event.pointerId, point);

    if (pointersRef.current.size === 1) {
      pinchStartRef.current = null;
      dragOriginRef.current = {
        pointer: point,
        offset: transformRef.current.offset,
        moved: false,
      };
      if (transformRef.current.scale > MIN_SCALE) {
        setIsDragging(true);
      }
    } else if (pointersRef.current.size === 2) {
      const [first, second] = Array.from(pointersRef.current.values());
      dragOriginRef.current = null;
      setIsDragging(false);
      pinchStartRef.current = {
        distance: Math.max(getDistance(first, second), 1),
        scale: transformRef.current.scale,
        midpoint: getMidpoint(first, second),
        offset: transformRef.current.offset,
      };
    }
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(event.pointerId)) return;

    const point = { x: event.clientX, y: event.clientY };
    pointersRef.current.set(event.pointerId, point);

    if (pointersRef.current.size === 2 && pinchStartRef.current) {
      const [first, second] = Array.from(pointersRef.current.values());
      const start = pinchStartRef.current;
      const currentDistance = getDistance(first, second);
      const currentMidpoint = getMidpoint(first, second);
      const nextScale = clamp(
        start.scale * (currentDistance / start.distance),
        MIN_SCALE,
        MAX_SCALE,
      );

      const stage = stageRef.current;
      if (stage) {
        const rect = stage.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const startDx = start.midpoint.x - centerX;
        const startDy = start.midpoint.y - centerY;
        const ratio = nextScale / start.scale;
        const nextOffset = {
          x:
            startDx -
            (startDx - start.offset.x) * ratio +
            (currentMidpoint.x - start.midpoint.x),
          y:
            startDy -
            (startDy - start.offset.y) * ratio +
            (currentMidpoint.y - start.midpoint.y),
        };
        applyTransform(nextScale, nextOffset, false);
      }
      return;
    }

    const drag = dragOriginRef.current;
    if (!drag) return;

    const dx = point.x - drag.pointer.x;
    const dy = point.y - drag.pointer.y;

    if (!drag.moved && Math.hypot(dx, dy) >= DRAG_THRESHOLD_PX) {
      drag.moved = true;
    }

    if (transformRef.current.scale > MIN_SCALE && drag.moved) {
      applyTransform(
        transformRef.current.scale,
        { x: drag.offset.x + dx, y: drag.offset.y + dy },
        false,
      );
    }
  };

  const handlePointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    const wasTracked = pointersRef.current.delete(event.pointerId);
    if (!wasTracked) return;

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    if (pointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }

    const drag = dragOriginRef.current;
    if (pointersRef.current.size === 0) {
      dragOriginRef.current = null;
      setIsDragging(false);

      if (drag && !drag.moved && event.type === 'pointerup') {
        if (transformRef.current.scale <= MIN_SCALE) {
          zoomAtPoint(
            CLICK_ZOOM_SCALE,
            { x: event.clientX, y: event.clientY },
            true,
          );
        } else {
          resetZoom();
        }
      }
    }
  };

  const isZoomed = scale > MIN_SCALE;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={caption || alt || 'Expanded image'}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: prefersReducedMotion ? 0.01 : 0.18 }}
      className="fixed inset-0 z-[100] flex flex-col bg-background/92 backdrop-blur-sm"
    >
      {/* Top control bar */}
      <div className="pointer-events-none relative z-10 flex items-center justify-end p-4">
        <div className="pointer-events-auto flex items-center gap-1 rounded-lg border border-line bg-surface/90 p-1 shadow-lg backdrop-blur-md">
          <button
            type="button"
            onClick={() => zoomBy(-BUTTON_ZOOM_STEP)}
            disabled={scale <= MIN_SCALE}
            aria-label="Zoom out"
            title="Zoom out (-)"
            className="rounded-md p-1.5 text-muted transition-colors hover:bg-surface-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-foreground disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ZoomOut className="size-4" />
          </button>

          <button
            type="button"
            onClick={resetZoom}
            disabled={!isZoomed}
            aria-label="Reset zoom"
            title="Reset zoom (0)"
            className="min-w-12 rounded-md px-1.5 py-1 text-center font-mono text-xs tabular-nums text-muted transition-colors hover:bg-surface-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-foreground disabled:cursor-default disabled:hover:bg-transparent disabled:hover:text-muted"
          >
            {Math.round(scale * 100)}%
          </button>

          <button
            type="button"
            onClick={() => zoomBy(BUTTON_ZOOM_STEP)}
            disabled={scale >= MAX_SCALE}
            aria-label="Zoom in"
            title="Zoom in (+)"
            className="rounded-md p-1.5 text-muted transition-colors hover:bg-surface-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-foreground disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ZoomIn className="size-4" />
          </button>

          {isZoomed && (
            <button
              type="button"
              onClick={resetZoom}
              aria-label="Reset view"
              title="Reset view (0)"
              className="rounded-md p-1.5 text-muted transition-colors hover:bg-surface-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-foreground"
            >
              <RotateCcw className="size-3.5" />
            </button>
          )}

          <div className="mx-1 h-4 w-px bg-line" aria-hidden="true" />

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close image preview"
            title="Close (Esc)"
            className="rounded-md p-1.5 text-muted transition-colors hover:bg-surface-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-foreground"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>

      {/* Interactive image stage */}
      <div
        ref={stageRef}
        onPointerDown={(event) => {
          backdropPointerDownRef.current = event.target === event.currentTarget;
        }}
        onClick={(event) => {
          if (
            event.target === event.currentTarget &&
            backdropPointerDownRef.current
          ) {
            onClose();
          }
          backdropPointerDownRef.current = false;
        }}
        className="relative flex min-h-0 flex-1 touch-none select-none items-center justify-center overflow-hidden px-4 pb-4"
      >
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={
            prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }
          }
          transition={{
            duration: prefersReducedMotion ? 0.01 : 0.2,
            ease: 'easeOut',
          }}
          className="flex max-h-full max-w-full items-center justify-center"
        >
          <div
            ref={imageBoxRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            style={{
              transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
            }}
            className={[
              'origin-center will-change-transform',
              animateTransform
                ? 'transition-transform duration-200 ease-out'
                : '',
              isZoomed
                ? isDragging
                  ? 'cursor-grabbing'
                  : 'cursor-grab'
                : 'cursor-zoom-in',
            ].join(' ')}
          >
            <Image
              src={src}
              alt={alt}
              width={width}
              height={height}
              unoptimized
              draggable={false}
              className="h-auto max-h-[calc(100dvh-9.5rem)] w-auto max-w-[94vw] rounded-lg border border-line-subtle object-contain shadow-2xl"
            />
          </div>
        </motion.div>
      </div>

      {/* Caption & subtle controls hint */}
      <div className="pointer-events-none relative z-10 flex flex-col items-center gap-1 px-4 pb-4 text-center">
        {caption && (
          <p className="max-w-2xl font-mono text-xs text-muted">{caption}</p>
        )}
        <p className="hidden font-mono text-[11px] text-faint sm:block">
          {isZoomed
            ? 'Drag to pan · Click to reset · Scroll to zoom · Esc to close'
            : 'Click or scroll to zoom · Esc to close'}
        </p>
      </div>
    </motion.div>
  );
};
