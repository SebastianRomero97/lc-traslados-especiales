'use client';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';

/** Posición fija del panel flotante, debajo (o arriba si no entra) del disparador. */
export function useFloating(
  anchorRef: RefObject<HTMLElement | null>,
  open: boolean,
  opts: { minWidth?: number; matchWidth?: boolean; estHeight?: number } = {},
) {
  const { minWidth = 240, matchWidth = true, estHeight = 320 } = opts;
  const [style, setStyle] = useState<CSSProperties>({ position: 'fixed', top: 0, left: 0, visibility: 'hidden' });

  const update = useCallback(() => {
    const el = anchorRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(Math.max(matchWidth ? r.width : 0, minWidth), vw - 16);
    let left = Math.min(r.left, vw - width - 8);
    left = Math.max(8, left);
    const below = vh - r.bottom;
    const above = r.top;
    const placeAbove = below < Math.min(estHeight, 260) && above > below;
    const maxHeight = Math.max(160, (placeAbove ? above : below) - 16);
    setStyle({
      position: 'fixed',
      left,
      width,
      maxHeight,
      ...(placeAbove ? { bottom: vh - r.top + 6 } : { top: r.bottom + 6 }),
      zIndex: 1300,
    });
  }, [anchorRef, matchWidth, minWidth, estHeight]);

  useLayoutEffect(() => {
    if (!open) return;
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [open, update]);

  return style;
}

/** Cierra al tocar fuera del disparador y del panel. */
export function useOutsideClose(
  refs: RefObject<HTMLElement | null>[],
  open: boolean,
  onClose: () => void,
) {
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node;
      if (refs.some((r) => r.current?.contains(t))) return;
      onClose();
    };
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, [open, onClose, refs]);
}

/**
 * Lleva el panel flotante al contenedor de la página (panel o landing),
 * así hereda sus estilos y no lo recorta una tabla con scroll.
 */
export function FloatingPortal({ anchor, children }: { anchor: HTMLElement | null; children: ReactNode }) {
  if (typeof document === 'undefined') return null;
  const host =
    (anchor?.closest('.panel-page, .auth-page, .lp, .panel-popup') as HTMLElement | null) ?? document.body;
  return createPortal(children, host);
}
