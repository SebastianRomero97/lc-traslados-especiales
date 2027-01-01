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

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS = ['lu', 'ma', 'mi', 'ju', 'vi', 'sá', 'do'];
const DIAS_LARGO = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];

type YMD = { y: number; m: number; d: number };

export function parseYmd(v: string | undefined | null): YMD | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v ?? '');
  if (!m) return null;
  return { y: Number(m[1]), m: Number(m[2]) - 1, d: Number(m[3]) };
}
export function toYmd(p: YMD): string {
  return `${String(p.y).padStart(4, '0')}-${String(p.m + 1).padStart(2, '0')}-${String(p.d).padStart(2, '0')}`;
}
function daysIn(y: number, m: number) {
  return new Date(y, m + 1, 0).getDate();
}
function addDays(p: YMD, n: number): YMD {
  const dt = new Date(p.y, p.m, p.d + n);
  return { y: dt.getFullYear(), m: dt.getMonth(), d: dt.getDate() };
}
function addMonths(p: YMD, n: number): YMD {
  const total = p.y * 12 + p.m + n;
  const y = Math.floor(total / 12);
  const m = total - y * 12;
  return { y, m, d: Math.min(p.d, daysIn(y, m)) };
}
function today(): YMD {
  const t = new Date();
  return { y: t.getFullYear(), m: t.getMonth(), d: t.getDate() };
}
function weekdayMon0(p: YMD) {
  return (new Date(p.y, p.m, p.d).getDay() + 6) % 7;
}
export function formatDmy(p: YMD | null) {
  if (!p) return '';
  return `${String(p.d).padStart(2, '0')}/${String(p.m + 1).padStart(2, '0')}/${p.y}`;
}

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  /** Texto cuando está vacío. */
  placeholder?: string;
};

/**
 * Reemplazo del <input type="date"> con calendario propio en español.
 * Mismo valor que el nativo: "AAAA-MM-DD" (o vacío). onChange recibe e.target.value.
 */
export function DateInput({
  id,
  name,
  value,
  onChange,
  disabled,
  required,
  min,
  max,
  className,
  placeholder = 'dd/mm/aaaa',
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
}: Props) {
  const autoId = useId();
  const triggerId = id ?? `date-${autoId}`;
  const dialogId = `${triggerId}-cal`;
  const selected = parseYmd(String(value ?? ''));
  const minP = parseYmd(typeof min === 'string' ? min : undefined);
  const maxP = parseYmd(typeof max === 'string' ? max : undefined);

  const [open, setOpen] = useState(false);
  const [view, setView] = useState<'days' | 'years'>('days');
  const [focus, setFocus] = useState<YMD>(selected ?? today());
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const nativeRef = useRef<HTMLInputElement>(null);
  const style = useFloating(triggerRef, open, { minWidth: 296, matchWidth: false, estHeight: 380 });

  const close = useCallback(() => {
    setOpen(false);
    setView('days');
  }, []);
  useOutsideClose([triggerRef, popRef], open, close);

  useEffect(() => {
    if (open && view === 'days') {
      gridRef.current?.querySelector<HTMLElement>('[data-focus="true"]')?.focus({ preventScroll: true });
    }
  }, [open, view, focus]);

  const outOfRange = (p: YMD) => {
    const s = toYmd(p);
    return (minP && s < toYmd(minP)) || (maxP && s > toYmd(maxP));
  };

  const emit = (next: string) => {
    const el = nativeRef.current;
    if (!el || !onChange) return;
    el.value = next;
    onChange({ target: el, currentTarget: el, type: 'change' } as unknown as ChangeEvent<HTMLInputElement>);
  };

  const pick = (p: YMD) => {
    if (outOfRange(p)) return;
    emit(toYmd(p));
    close();
    triggerRef.current?.focus();
  };

  const openCal = () => {
    if (disabled) return;
    setFocus(selected ?? today());
    setView('days');
    setOpen(true);
  };

  const onGridKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const map: Record<string, () => YMD> = {
      ArrowLeft: () => addDays(focus, -1),
      ArrowRight: () => addDays(focus, 1),
      ArrowUp: () => addDays(focus, -7),
      ArrowDown: () => addDays(focus, 7),
      Home: () => addDays(focus, -weekdayMon0(focus)),
      End: () => addDays(focus, 6 - weekdayMon0(focus)),
      PageUp: () => addMonths(focus, e.shiftKey ? -12 : -1),
      PageDown: () => addMonths(focus, e.shiftKey ? 12 : 1),
    };
    if (map[e.key]) {
      e.preventDefault();
      setFocus(map[e.key]());
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      pick(focus);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      close();
      triggerRef.current?.focus();
    }
  };

  // Celdas del mes visible (semana empieza el lunes)
  const first: YMD = { y: focus.y, m: focus.m, d: 1 };
  const lead = weekdayMon0(first);
  const cells: YMD[] = Array.from({ length: 42 }, (_, i) => addDays(first, i - lead));
  const t = today();
  const same = (a: YMD | null, b: YMD | null) => !!a && !!b && a.y === b.y && a.m === b.m && a.d === b.d;
  const decadeStart = Math.floor(focus.y / 12) * 12;

  return (
    <span className={`ui-date${open ? ' is-open' : ''}${className ? ` ${className}` : ''}`}>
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
        className={`ui-field ui-date__trigger${selected ? '' : ' is-placeholder'}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? dialogId : undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-required={required || undefined}
        disabled={disabled}
        onClick={() => (open ? close() : openCal())}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' && !open) {
            e.preventDefault();
            openCal();
          }
        }}
      >
        <span className="ui-date__value">
          {selected ? formatDmy(selected) : placeholder}
          {selected && (
            <span className="ui-sr">
              {`, ${DIAS_LARGO[weekdayMon0(selected)]} ${selected.d} de ${MESES[selected.m]} de ${selected.y}`}
            </span>
          )}
        </span>
        <svg className="ui-icon" viewBox="0 0 20 20" aria-hidden="true">
          <rect x="3" y="4.5" width="14" height="12" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <path d="M3 8h14M7 3v3M13 3v3" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </button>

      {open && (
        <FloatingPortal anchor={triggerRef.current}>
          <div
            ref={popRef}
            id={dialogId}
            role="dialog"
            aria-modal="false"
            aria-label="Elegir fecha"
            className="ui-pop ui-cal"
            style={style}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                close();
                triggerRef.current?.focus();
              }
            }}
          >
            <div className="ui-cal__head">
              <button
                type="button"
                className="ui-cal__title"
                aria-label={view === 'days' ? `Elegir año. ${MESES[focus.m]} de ${focus.y}` : 'Volver a los días'}
                onClick={() => setView((v) => (v === 'days' ? 'years' : 'days'))}
              >
                {view === 'days' ? (
                  <>
                    <span className="ui-cal__month">{MESES[focus.m]}</span> {focus.y}
                  </>
                ) : (
                  `${decadeStart} – ${decadeStart + 11}`
                )}
                <svg className="ui-chevron" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3.5 6l4.5 4.5L12.5 6" fill="none" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </button>
              <div className="ui-cal__nav">
                <button
                  type="button"
                  className="ui-cal__arrow"
                  aria-label={view === 'days' ? 'Mes anterior' : 'Años anteriores'}
                  onClick={() => setFocus((f) => addMonths(f, view === 'days' ? -1 : -144))}
                >
                  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5L5.5 8l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
                </button>
                <button
                  type="button"
                  className="ui-cal__arrow"
                  aria-label={view === 'days' ? 'Mes siguiente' : 'Años siguientes'}
                  onClick={() => setFocus((f) => addMonths(f, view === 'days' ? 1 : 144))}
                >
                  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5L10.5 8 6 12.5" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
                </button>
              </div>
            </div>

            {view === 'days' ? (
              <div ref={gridRef} role="grid" aria-label={`${MESES[focus.m]} de ${focus.y}`} onKeyDown={onGridKey}>
                <div role="row" className="ui-cal__week ui-cal__dows">
                  {DIAS.map((d, i) => (
                    <span key={d} role="columnheader" aria-label={DIAS_LARGO[i]}>
                      {d}
                    </span>
                  ))}
                </div>
                {Array.from({ length: 6 }, (_, w) => (
                  <div role="row" className="ui-cal__week" key={w}>
                    {cells.slice(w * 7, w * 7 + 7).map((c) => {
                      const other = c.m !== focus.m;
                      const isSel = same(c, selected);
                      const isFocus = same(c, focus);
                      const dis = Boolean(outOfRange(c));
                      return (
                        <button
                          key={toYmd(c)}
                          type="button"
                          role="gridcell"
                          tabIndex={isFocus ? 0 : -1}
                          data-focus={isFocus}
                          aria-selected={isSel}
                          aria-disabled={dis || undefined}
                          aria-current={same(c, t) ? 'date' : undefined}
                          aria-label={`${DIAS_LARGO[weekdayMon0(c)]} ${c.d} de ${MESES[c.m]} de ${c.y}`}
                          className={`ui-cal__day${other ? ' is-other' : ''}${isSel ? ' is-selected' : ''}${same(c, t) ? ' is-today' : ''}${dis ? ' is-disabled' : ''}`}
                          onClick={() => pick(c)}
                        >
                          {c.d}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            ) : (
              <div className="ui-cal__years" role="listbox" aria-label="Años">
                {Array.from({ length: 12 }, (_, i) => decadeStart + i).map((y) => (
                  <button
                    key={y}
                    type="button"
                    role="option"
                    aria-selected={y === focus.y}
                    className={`ui-cal__year${y === focus.y ? ' is-selected' : ''}${y === t.y ? ' is-today' : ''}`}
                    onClick={() => {
                      setFocus((f) => ({ y, m: f.m, d: Math.min(f.d, daysIn(y, f.m)) }));
                      setView('days');
                    }}
                  >
                    {y}
                  </button>
                ))}
              </div>
            )}

            <div className="ui-cal__foot">
              {!required ? (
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
              ) : (
                <span />
              )}
              <button type="button" className="ui-cal__link" disabled={Boolean(outOfRange(t))} onClick={() => pick(t)}>
                Hoy
              </button>
            </div>
          </div>
        </FloatingPortal>
      )}
    </span>
  );
}
