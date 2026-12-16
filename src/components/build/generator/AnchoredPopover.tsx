'use client';

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface Position {
  left: number;
  width: number;
  maxHeight: number;
  top?: number;
  bottom?: number;
  placement: 'top' | 'bottom';
}

/**
 * Shared viewport-bound overlay for Build selectors. Rendering at document.body
 * keeps transformed/overflow-clipped workspace ancestors out of the stacking
 * and clipping path while the anchor remains the positioning source.
 */
export function AnchoredPopover({
  open,
  getAnchor,
  onClose,
  id,
  label,
  className,
  children,
  preferredWidth = 560,
}: {
  open: boolean;
  getAnchor: () => HTMLElement | null;
  onClose: () => void;
  id: string;
  label: string;
  className: string;
  children: ReactNode;
  preferredWidth?: number;
}) {
  const popover = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  const [position, setPosition] = useState<Position | null>(null);
  /**
   * The portal is created only after hydration has finished.
   *
   * `createPortal` cannot run on the server, so the server renders nothing for
   * this component. Creating the portal during the hydration pass appended an
   * unexpected node to `document.body`, which is a child of the `<html>` element
   * React is hydrating, and React failed the whole tree with error #418.
   * `useSyncExternalStore` reports `false` while hydrating and `true` afterwards.
   */
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useLayoutEffect(() => {
    if (!open || !getAnchor()) return;

    const update = () => {
      const anchor = getAnchor();
      if (!anchor) return;
      const rect = anchor.getBoundingClientRect();
      const margin = 12;
      const gap = 10;
      const viewportWidth = document.documentElement.clientWidth;
      const viewportHeight = window.innerHeight;
      const width = Math.min(Math.max(rect.width, preferredWidth), viewportWidth - margin * 2);
      const direction = getComputedStyle(anchor).direction;
      const idealLeft = direction === 'rtl' ? rect.right - width : rect.left;
      const left = Math.max(margin, Math.min(idealLeft, viewportWidth - width - margin));
      const above = Math.max(0, rect.top - margin - gap);
      const below = Math.max(0, viewportHeight - rect.bottom - margin - gap);
      const placement = below >= Math.min(280, viewportHeight * 0.42) || below >= above ? 'bottom' : 'top';
      const room = placement === 'bottom' ? below : above;

      setPosition({
        left,
        width,
        maxHeight: Math.max(96, Math.min(620, Math.floor(room))),
        placement,
        ...(placement === 'bottom'
          ? { top: Math.round(rect.bottom + gap) }
          : { bottom: Math.round(viewportHeight - rect.top + gap) }),
      });
    };

    update();
    window.addEventListener('resize', update);
    document.addEventListener('scroll', update, true);
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    if (popover.current) observer?.observe(popover.current);
    return () => {
      window.removeEventListener('resize', update);
      document.removeEventListener('scroll', update, true);
      observer?.disconnect();
    };
  }, [open, getAnchor, preferredWidth]);

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!popover.current?.contains(target) && !getAnchor()?.contains(target)) closeRef.current();
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      closeRef.current();
      getAnchor()?.focus();
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, [open, getAnchor]);

  if (!mounted || typeof document === 'undefined') return null;

  const style: CSSProperties = {
    left: position?.left ?? 12,
    width: position?.width ?? preferredWidth,
    maxHeight: position?.maxHeight ?? 320,
    top: position?.top,
    bottom: position?.bottom,
  };

  return createPortal(
    <div
      ref={popover}
      id={id}
      role="dialog"
      aria-label={label}
      aria-hidden={!open}
      inert={!open}
      className={className}
      style={style}
      data-state={open && position ? 'open' : 'closed'}
      data-placement={position?.placement ?? 'bottom'}
      data-knoux-overlay="anchored-popover"
    >
      {children}
    </div>,
    document.body,
  );
}
