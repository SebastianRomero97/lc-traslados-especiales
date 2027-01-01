'use client';

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
} from 'react';
import { FloatingPortal, useFloating, useOutsideClose } from './popover';

const pad = (n: number) => String(n).padStart(2, '0');
const HORAS = Array.from({ length: 24 }, (_, i) => i);
const MINUTOS = Array.from({ length: 60 }, (_, i) => i);

function parseHm(v: string) {
  const m = /^(\d{2}):(\d{2})/.exec(v);
  return m ? { h: Number(m[1]), m: Number(m[2]) } : null;
}

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>;

/**
 * Reemplazo del <input type="time">. Valor "HH:MM" (24 h) o vacío, igual que el nativo.
 */
export function TimeInput({
  id,
  name,
  value,
  onChange,
  disabled,
  required,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
}: Props) {
  const autoId = useId();
  const triggerId = id ?? `time-${autoId}`;
  const popId = `${triggerId}-pop`;
  const current = parseHm(String(value ?? ''));
  const [open, setOpen] = useState(false);
  const [col, setCol] = useState<'h' | 'm'>('h');
  const [draft, setDraft] = useState<{ h: number; m: number }>(current ?? { h: 8, m: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const nativeRef = useRef<HTMLInputElement>(null);
  const style = useFloating(triggerRef, open, { minWidth: 200, matchWidth: false, estHeight: 300 });

  const close = useCallback(() => setOpen(false), []);
  useOutsideClose([triggerRef, popRef], open, close);

  useEffect(() => {
    if (!open) return;
    const sel = popRef.current?.querySelector<HTMLElement>(`[data-col="${col}"] [data-active="true"]`);
    sel?.focus({ preventScroll: true });
    sel?.scrollIntoView({ block: 'nearest' });
  }, [open, col, draft]);

  useEffect(() => {
    if (!open) return;
    popRef.current?.querySelectorAll<HTMLElement>('[data-active="true"]').forEach((el) => el.scrollIntoView({ block: 'center' }));
    // solo al abrir
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const emit = (next: string) => {
    const el = nativeRef.current;
    if (!el || !onChange) return;
    el.value = next;
    onChange({ target: el, currentTarget: el, type: 'change' } as unknown as ChangeEvent<HTMLInputElement>);
  };

  const commit = (d: { h: number; m: number }, finish: boolean) => {
    setDraft(d);
    emit(`${pad(d.h)}:${pad(d.m)}`);
    if (finish) {
      setOpen(false);
      triggerRef.current?.focus();
    }
  };

  const openPop = () => {
    if (disabled) return;
    setDraft(current ?? { h: 8, m: 0 });
    setCol('h');
    setOpen(true);
  };

  const onColKey = (which: 'h' | 'm') => (e: KeyboardEvent<HTMLDivElement>) => {
    const max = which === 'h' ? 23 : 59;
    const cur = draft[which];
    let next = cur;
    if (e.key === 'ArrowDown') next = Math.min(cur + 1, max);
    else if (e.key === 'ArrowUp') next = Math.max(cur - 1, 0);
    else if (e.key === 'PageDown') next = Math.min(cur + (which === 'h' ? 6 : 10), max);
    else if (e.key === 'PageUp') next = Math.max(cur - (which === 'h' ? 6 : 10), 0);
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = max;
    else if (e.key === 'ArrowRight' && which === 'h') {
      e.preventDefault();
      setCol('m');
      return;
    } else if (e.key === 'ArrowLeft' && which === 'm') {
      e.preventDefault();
      setCol('h');
      return;
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (which === 'h') {
        commit(draft, false);
        setCol('m');
      } else commit(draft, true);
      return;
    } else if (e.key === 'Escape') {
      e.preventDefault();
      close();
      triggerRef.current?.focus();
      return;
    } else return;
    e.preventDefault();
    setDraft((d) => ({ ...d, [which]: next }));
  };

  const column = (which: 'h' | 'm', items: number[], label: string) => (
    <div className="ui-time__col" data-col={which}>
      <span className="ui-time__label" aria-hidden="true">
        {label}
      </span>
      <div className="ui-time__list" role="listbox" aria-label={label} onKeyDown={onColKey(which)}>
        {items.map((n) => {
          const isActive = draft[which] === n;
          const isSel = current ? current[which] === n : false;
          return (
            <button
              key={n}
              type="button"
              role="option"
              aria-selected={isSel}
              tabIndex={isActive ? 0 : -1}
              data-active={isActive}
              className={`ui-time__opt${isSel ? ' is-selected' : ''}${isActive ? ' is-active' : ''}`}
              onClick={() => {
                const d = { ...draft, [which]: n };
                if (which === 'h') {
                  commit(d, false);
                  setCol('m');
                } else commit(d, true);
              }}
            >
              {pad(n)}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <span className={`ui-time${open ? ' is-open' : ''}${className ? ` ${className}` : ''}`}>
      <input
        ref={nativeRef}
        className="ui-native"
        type="text"
        name={name}
        value={String(value ?? '')}
        onChange={() => {}}
        required={required}
        disabled={disabled}
        tabIndex={-1}
        aria-hidden="true"
      />
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        className={`ui-field ui-time__trigger${current ? '' : ' is-placeholder'}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? popId : undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-required={required || undefined}
        disabled={disabled}
        onClick={() => (open ? close() : openPop())}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' && !open) {
            e.preventDefault();
            openPop();
          }
        }}
      >
        <span>{current ? `${pad(current.h)}:${pad(current.m)}` : 'hh:mm'}</span>
        <svg className="ui-icon" viewBox="0 0 20 20" aria-hidden="true">
          <circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <path d="M10 6v4.2l2.8 1.8" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </button>
      {open && (
        <FloatingPortal anchor={triggerRef.current}>
          <div ref={popRef} id={popId} role="dialog" aria-label="Elegir hora" className="ui-pop ui-time__pop" style={style}>
            <div className="ui-time__cols">
              {column('h', HORAS, 'Hora')}
              {column('m', MINUTOS, 'Min')}
            </div>
            {!required && (
              <div className="ui-cal__foot">
                <button
                  type="button"
                  className="ui-cal__link"
                  onClick={() => {
                    emit('');
                    close();
                    triggerRef.current?.focus();
                  }}
                >
                  Borrar
                </button>
                <span />
              </div>
            )}
          </div>
        </FloatingPortal>
      )}
    </span>
  );
}
