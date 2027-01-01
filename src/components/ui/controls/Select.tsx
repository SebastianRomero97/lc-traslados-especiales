'use client';

import {
  Children,
  Fragment,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type SelectHTMLAttributes,
} from 'react';
import { FloatingPortal, useFloating, useOutsideClose } from './popover';

type Opt = { value: string; label: string; disabled: boolean };

function textOf(node: ReactNode): string {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (isValidElement(node)) return textOf((node.props as { children?: ReactNode }).children);
  return '';
}

function collectOptions(children: ReactNode, out: Opt[] = []): Opt[] {
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    const el = child as ReactElement<{ value?: unknown; children?: ReactNode; disabled?: boolean }>;
    if (el.type === Fragment || el.type === 'optgroup') {
      collectOptions(el.props.children, out);
      return;
    }
    if (el.type === 'option') {
      const label = textOf(el.props.children);
      const value = el.props.value !== undefined ? String(el.props.value) : label;
      out.push({ value, label, disabled: Boolean(el.props.disabled) });
    }
  });
  return out;
}

type SelectProps = SelectHTMLAttributes<HTMLSelectElement>;

/**
 * Reemplazo del <select> nativo con el estilo del sitio.
 * Misma interfaz: value, onChange(e) con e.target.value, name, disabled, required, id.
 * Debajo queda un <select> real oculto para formularios y validación.
 */
export function Select({
  id,
  name,
  value,
  defaultValue,
  onChange,
  disabled,
  required,
  className,
  children,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  title,
  ...rest
}: SelectProps) {
  const autoId = useId();
  const triggerId = id ?? `sel-${autoId}`;
  const listId = `${triggerId}-list`;
  const options = useMemo(() => collectOptions(children), [children]);
  const [innerValue, setInnerValue] = useState(String(defaultValue ?? ''));
  const current = value !== undefined ? String(value ?? '') : innerValue;
  const selectedIndex = options.findIndex((o) => o.value === current);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : options[0];

  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const nativeRef = useRef<HTMLSelectElement>(null);
  const typeahead = useRef({ text: '', at: 0 });
  const style = useFloating(triggerRef, open, { estHeight: Math.min(options.length * 44 + 12, 320) });

  const close = useCallback(() => setOpen(false), []);
  useOutsideClose([triggerRef, listRef], open, close);

  useEffect(() => {
    if (!open) return;
    listRef.current
      ?.querySelector<HTMLElement>(`[data-i="${active}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  const firstEnabled = (from: number, dir: 1 | -1) => {
    for (let i = from; i >= 0 && i < options.length; i += dir) if (!options[i].disabled) return i;
    return -1;
  };

  const openList = () => {
    if (disabled || options.length === 0) return;
    const start = selectedIndex >= 0 && !options[selectedIndex].disabled ? selectedIndex : firstEnabled(0, 1);
    setActive(Math.max(start, 0));
    setOpen(true);
  };

  const choose = (index: number) => {
    const opt = options[index];
    if (!opt || opt.disabled) return;
    setOpen(false);
    triggerRef.current?.focus();
    if (opt.value === current) return;
    if (value === undefined) setInnerValue(opt.value);
    const el = nativeRef.current;
    if (el && onChange) {
      el.value = opt.value;
      onChange({ target: el, currentTarget: el, type: 'change' } as unknown as ChangeEvent<HTMLSelectElement>);
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        openList();
      }
      return;
    }
    const move = (to: number) => {
      if (to >= 0) setActive(to);
    };
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        move(firstEnabled(active + 1, 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        move(firstEnabled(active - 1, -1));
        break;
      case 'Home':
        e.preventDefault();
        move(firstEnabled(0, 1));
        break;
      case 'End':
        e.preventDefault();
        move(firstEnabled(options.length - 1, -1));
        break;
      case 'PageDown':
        e.preventDefault();
        move(firstEnabled(Math.min(active + 8, options.length - 1), -1));
        break;
      case 'PageUp':
        e.preventDefault();
        move(firstEnabled(Math.max(active - 8, 0), 1));
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        choose(active);
        break;
      case 'Escape':
        e.preventDefault();
        setOpen(false);
        break;
      case 'Tab':
        setOpen(false);
        break;
      default:
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          const now = Date.now();
          const ta = typeahead.current;
          ta.text = now - ta.at > 700 ? e.key.toLowerCase() : ta.text + e.key.toLowerCase();
          ta.at = now;
          const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
          const match = options.findIndex((o) => !o.disabled && norm(o.label).startsWith(norm(ta.text)));
          if (match >= 0) setActive(match);
        }
    }
  };

  return (
    <span className={`ui-select${open ? ' is-open' : ''}${disabled ? ' is-disabled' : ''}${className ? ` ${className}` : ''}`}>
      <select
        ref={nativeRef}
        className="ui-native"
        name={name}
        value={current}
        onChange={() => {}}
        disabled={disabled}
        required={required}
        tabIndex={-1}
        aria-hidden="true"
        {...rest}
      >
        {children}
      </select>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        className={`ui-field ui-select__trigger${
          selected && selected.value === '' && /^(seleccion|eleg|sin definir|—|-|…)/i.test(selected.label.trim())
            ? ' is-placeholder'
            : ''
        }`}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-required={required || undefined}
        title={title}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
      >
        <span className="ui-select__value">{selected?.label ?? ''}</span>
        <svg className="ui-chevron" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3.5 6l4.5 4.5L12.5 6" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>
      {open && (
        <FloatingPortal anchor={triggerRef.current}>
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-labelledby={ariaLabelledBy ?? triggerId}
            className="ui-pop ui-listbox"
            style={style}
            tabIndex={-1}
          >
            {options.map((o, i) => (
              <li
                key={`${o.value}-${i}`}
                id={`${listId}-${i}`}
                data-i={i}
                role="option"
                aria-selected={i === selectedIndex}
                aria-disabled={o.disabled || undefined}
                className={`ui-option${i === active ? ' is-active' : ''}${i === selectedIndex ? ' is-selected' : ''}${o.disabled ? ' is-disabled' : ''}`}
                onPointerEnter={() => !o.disabled && setActive(i)}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => choose(i)}
              >
                <span className="ui-option__label">{o.label || '\u00a0'}</span>
                <svg className="ui-check" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
                </svg>
              </li>
            ))}
          </ul>
        </FloatingPortal>
      )}
    </span>
  );
}
