'use client';

import { useRef, type ChangeEvent, type InputHTMLAttributes } from 'react';
import { DateInput } from './DateInput';
import { TimeInput } from './TimeInput';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>;

/**
 * Reemplazo del <input type="datetime-local">. Valor "AAAA-MM-DDTHH:MM", igual que el nativo.
 */
export function DateTimeInput({ id, name, value, onChange, disabled, required, className }: Props) {
  const nativeRef = useRef<HTMLInputElement>(null);
  const raw = String(value ?? '');
  const [datePart = '', timePart = ''] = raw.split('T');
  const hm = timePart.slice(0, 5);

  const emit = (next: string) => {
    const el = nativeRef.current;
    if (!el || !onChange) return;
    el.value = next;
    onChange({ target: el, currentTarget: el, type: 'change' } as unknown as ChangeEvent<HTMLInputElement>);
  };

  return (
    <span className={`ui-datetime${className ? ` ${className}` : ''}`}>
      <input
        ref={nativeRef}
        className="ui-native"
        type="text"
        name={name}
        value={raw}
        onChange={() => {}}
        required={required}
        disabled={disabled}
        tabIndex={-1}
        aria-hidden="true"
      />
      <DateInput
        id={id}
        value={datePart}
        required={required}
        disabled={disabled}
        onChange={(e) => {
          const d = e.target.value;
          emit(d ? `${d}T${hm || '00:00'}` : '');
        }}
      />
      <TimeInput
        aria-label="Hora"
        value={hm}
        required={required}
        disabled={disabled}
        onChange={(e) => {
          const t = e.target.value;
          const d = datePart || new Date().toLocaleDateString('sv-SE');
          emit(`${d}T${t || '00:00'}`);
        }}
      />
    </span>
  );
}
