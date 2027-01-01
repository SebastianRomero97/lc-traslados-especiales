type Props = {
  /** Cubre toda la pantalla (navegación / carga de ruta). */
  overlay?: boolean;
  label?: string;
  /** Versión chica dentro de una tarjeta del panel; muestra el texto. */
  compact?: boolean;
};

/**
 * Loader de marca, el mismo en todo el sitio: escudo + una ruta que avanza.
 * Igual al de la landing, pero en bucle porque no se sabe cuánto tarda la carga.
 */
export function LcPageLoader({ overlay = false, label = 'Cargando…', compact = false }: Props) {
  return (
    <div
      className={`lc-loader ${overlay ? 'lc-loader--overlay' : 'lc-loader--inline'}${compact ? ' lc-loader--compact' : ''}`}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="lc-loader__inner">
        {/* eslint-disable-next-line @next/next/no-img-element -- loading.tsx / overlay sin Image */}
        <img
          src="/logo-lc-escudo.png"
          alt=""
          width={56}
          height={71}
          className="lc-loader__logo"
          decoding="async"
        />
        <span className="lc-loader__road" aria-hidden="true">
          <span className="lc-loader__progress" />
        </span>
        <span className="lc-loader__label">{label}</span>
      </div>
    </div>
  );
}
