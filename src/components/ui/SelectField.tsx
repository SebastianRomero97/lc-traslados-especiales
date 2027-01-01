'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

type Option = { value: string; label: string };

type SelectFieldProps = {
  id: string;
  name: string;
  label: string;
  value: string;
  placeholder: string;
  options: Option[];
  onChange: (name: string, value: string) => void;
  invalid?: boolean;
};

/**
 * Desplegable propio de la landing. Reemplaza al <select> nativo, cuya lista
 * abierta no se puede estilizar en todos los navegadores.
 * Patrón de accesibilidad: botón + listbox (WAI-ARIA "select-only combobox").
 */
export function SelectField({
  id,
  name,
  label,
  value,
  placeholder,
  options,
  onChange,
  invalid = false,
}: SelectFieldProps) {
  const listId = useId();
  const labelId = `${id}-label`;
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const typeahead = useRef({ text: '', timer: 0 as number | ReturnType<typeof setTimeout> });

  const selectedIndex = options.findIndex((o) => o.value === value);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(Math.max(selectedIndex, 0));

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const item = listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    item?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  const openList = (index = Math.max(selectedIndex, 0)) => {
    setActive(index);
    setOpen(true);
  };

  const choose = (index: number) => {
    const option = options[index];
    if (!option) return;
    onChange(name, option.value);
    setOpen(false);
    buttonRef.current?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const last = options.length - 1;

    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        openList();
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActive((i) => Math.min(i + 1, last));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActive((i) => Math.max(i - 1, 0));
        break;
      case 'Home':
        e.preventDefault();
        setActive(0);
        break;
      case 'End':
        e.preventDefault();
        setActive(last);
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
        if (e.key.length === 1) {
          const ta = typeahead.current;
          clearTimeout(ta.timer);
          ta.text += e.key.toLowerCase();
          ta.timer = setTimeout(() => (ta.text = ''), 600);
          const match = options.findIndex((o) => o.label.toLowerCase().startsWith(ta.text));
          if (match >= 0) setActive(match);
        }
    }
  };

  const current = options[selectedIndex];

  return (
    <div
      ref={rootRef}
      className={`lp-form-group lp-select${open ? ' is-open' : ''}${invalid ? ' is-invalid' : ''}`}
    >
      <label id={labelId} htmlFor={id}>
        {label}
      </label>
      <input type="hidden" name={name} value={value} />
      <button
        ref={buttonRef}
        id={id}
        type="button"
        className={`lp-select__trigger${current ? '' : ' is-placeholder'}`}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={`${labelId} ${id}`}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        aria-invalid={invalid || undefined}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
      >
        <span className="lp-select__value">{current ? current.label : placeholder}</span>
        <svg className="lp-select__chevron" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3.5 6l4.5 4.5L12.5 6" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>

      <ul
        ref={listRef}
        id={listId}
        role="listbox"
        aria-labelledby={labelId}
        className="lp-select__list"
        tabIndex={-1}
        hidden={!open}
      >
        {options.map((option, index) => {
          const selected = index === selectedIndex;
          return (
            <li
              key={option.value}
              id={`${listId}-${index}`}
              data-index={index}
              role="option"
              aria-selected={selected}
              className={`lp-select__option${index === active ? ' is-active' : ''}${
                selected ? ' is-selected' : ''
              }`}
              onPointerEnter={() => setActive(index)}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => choose(index)}
            >
              <span className="lp-select__index" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span>{option.label}</span>
              <svg className="lp-select__check" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
              </svg>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
