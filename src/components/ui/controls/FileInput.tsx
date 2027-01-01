'use client';

import { forwardRef, type InputHTMLAttributes } from 'react';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  /** Nombre del archivo elegido, para mostrarlo al lado del botón. */
  fileName?: string | null;
  buttonLabel?: string;
  emptyLabel?: string;
};

/**
 * Adjuntar archivo con el estilo del sitio y en español.
 * El input real sigue ahí (oculto a la vista pero accesible), así que el
 * formulario, el ref y el onChange funcionan igual que antes.
 */
export const FileInput = forwardRef<HTMLInputElement, Props>(function FileInput(
  { fileName, buttonLabel = 'Elegir imagen', emptyLabel = 'Ningún archivo elegido', className, id, ...rest },
  ref,
) {
  return (
    <span className={`ui-file${className ? ` ${className}` : ''}`}>
      <input ref={ref} id={id} type="file" className="ui-file__input" {...rest} />
      <span className="ui-file__btn" aria-hidden="true">
        <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14.5 9.5 9.6 14.4a3.2 3.2 0 0 1-4.5-4.5l5.6-5.6a2.1 2.1 0 0 1 3 3l-5.5 5.5a1 1 0 0 1-1.5-1.4L11.6 6.5" />
        </svg>
        {buttonLabel}
      </span>
      <span className={`ui-file__name${fileName ? ' is-set' : ''}`} aria-hidden="true">
        {fileName || emptyLabel}
      </span>
    </span>
  );
});
