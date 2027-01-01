/**
 * Pantalla de carga de la landing: escudo + una ruta que se completa.
 * Es solo CSS (dura menos de un segundo y se va sola aunque falle el JS).
 * Con "reducir movimiento" no se muestra.
 */
export function IntroLoader() {
  return (
    <div className="lp-intro" aria-hidden="true">
      <div className="lp-intro__inner">
        {/* eslint-disable-next-line @next/next/no-img-element -- debe pintarse antes de hidratar */}
        <img src="/logo-lc-escudo.png" alt="" width={56} height={71} className="lp-intro__logo" />
        <span className="lp-intro__road">
          <span className="lp-intro__progress" />
        </span>
      </div>
    </div>
  );
}
