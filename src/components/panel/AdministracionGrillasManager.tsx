'use client';

import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { readApiError } from '@/lib/api-errors';
import {
  buildGrillaTitulo,
  colorForAreaId,
  daysInMonth,
  fechaGrillaKey,
  formatAccionFila,
  formatFechaGrilla,
  labelDiaCorto,
  labelMesAnio,
  labelTipoItinerario,
  mondayOfWeek,
  monthStartKey,
  shiftWeekMonday,
  todayFechaInput,
  weekdaysMonFri,
  type AccionParada,
} from '@/lib/grilla.utils';
import {
  buildGrillaWhatsAppShareText,
  downloadGrillaItinerarioPdf,
  openGrillaPrintWindow,
  type GrillaItinerarioPrintInput,
  type GrillaPrintInput,
} from '@/lib/grilla-print';
import { siteConfig } from '@/config/site.config';
import {
  grillaBloqueadaOperativa,
  normalizeEstadoGrilla,
  puedeEditarGrillaAdministracion,
} from '@/lib/grilla-estado';
import { GrillaEstadoChip } from '@/components/panel/GrillaEstadoChip';
import { GrillaPrintPanel } from '@/components/panel/GrillaPrintPanel';
import { usePanelPopup } from '@/components/panel/PanelPopup';
import {
  GrillaTablero,
  type GrillaTableroInitial,
} from '@/components/panel/GrillaTablero';
import { Select } from '@/components/ui/controls';
import { LcPageLoader } from '@/components/ui/LcPageLoader';

type AreaOption = { id: string; nombre: string };

type GrillaListItem = GrillaTableroInitial & {
  area: { id: string; nombre: string };
};

type PeriodoVista = 'hoy' | 'semana' | 'mes';

const GRILLA_BASE_STORAGE_KEY = 'lc-administracion-grilla-base';

export function AdministracionGrillasManager({
  modo = 'principal',
  canDelete = false,
  puedeAprobar = false,
}: {
  modo?: 'principal' | 'historial';
  /** Solo Admin elimina grillas. */
  canDelete?: boolean;
  /** Admin o Administración con flag puedeAprobar. */
  puedeAprobar?: boolean;
}) {
  const popup = usePanelPopup();
  const esHistorial = modo === 'historial';

  const [areas, setAreas] = useState<AreaOption[]>([]);
  /** Filtro solo para Historial: '' = todas. */
  const [filtroAreaId, setFiltroAreaId] = useState('');
  const [grillas, setGrillas] = useState<GrillaListItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [boardMode, setBoardMode] = useState<'cerrado' | 'nueva' | 'editar'>('cerrado');
  const [boardInitial, setBoardInitial] = useState<GrillaTableroInitial | null>(null);
  const [boardKey, setBoardKey] = useState(0);
  const [createFecha, setCreateFecha] = useState(todayFechaInput());

  const [observarDraft, setObservarDraft] = useState<Record<string, string>>({});
  const [historialDetalle, setHistorialDetalle] = useState<GrillaPrintInput | null>(null);
  const [historialDetalleLoading, setHistorialDetalleLoading] = useState(false);
  const [periodo, setPeriodo] = useState<PeriodoVista>('hoy');
  const [weekMonday, setWeekMonday] = useState(() => mondayOfWeek(todayFechaInput()));
  const now = new Date();
  const [monthYear, setMonthYear] = useState(now.getFullYear());
  const [monthIndex, setMonthIndex] = useState(now.getMonth());
  const [mesDiaSeleccionado, setMesDiaSeleccionado] = useState<string | null>(null);

  const hoy = todayFechaInput();

  const rangeForLoad = useMemo(() => {
    if (esHistorial) return { from: undefined as string | undefined, to: undefined as string | undefined };
    if (periodo === 'hoy') return { from: hoy, to: hoy };
    if (periodo === 'semana') {
      const days = weekdaysMonFri(weekMonday);
      return { from: days[0], to: days[4] };
    }
    const from = monthStartKey(monthYear, monthIndex);
    const last = daysInMonth(monthYear, monthIndex);
    const to = `${monthYear}-${String(monthIndex + 1).padStart(2, '0')}-${String(last).padStart(2, '0')}`;
    return { from, to };
  }, [esHistorial, periodo, hoy, weekMonday, monthYear, monthIndex]);

  const loadAreas = useCallback(async () => {
    const response = await fetch('/api/administracion/areas');
    const body = await response.json();
    if (!response.ok) return;
    const list = (body.data as { id: string; nombre: string }[]).map((a) => ({
      id: a.id,
      nombre: a.nombre,
    }));
    setAreas(list);
  }, []);

  const loadGrillas = useCallback(
    async () => {
      const params = new URLSearchParams();
      if (esHistorial && filtroAreaId) params.set('areaId', filtroAreaId);
      params.set('vista', esHistorial ? 'historial' : 'activas');
      if (!esHistorial) {
        if (rangeForLoad.from) params.set('from', rangeForLoad.from);
        if (rangeForLoad.to) params.set('to', rangeForLoad.to);
      }
      const qs = params.toString();
      const response = await fetch(`/api/administracion/grillas${qs ? `?${qs}` : ''}`);
      const body = await response.json();
      if (!response.ok) {
        popup.error(body.message ?? 'No se pudieron cargar las grillas.');
        return;
      }
      setGrillas(body.data as GrillaListItem[]);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- popup estable
    [esHistorial, filtroAreaId, rangeForLoad.from, rangeForLoad.to],
  );

  useEffect(() => {
    void loadAreas();
  }, [loadAreas]);

  useEffect(() => {
    void loadGrillas();
  }, [loadGrillas]);

  const areaColor = useCallback(
    (areaId: string) => colorForAreaId(areaId, areas),
    [areas],
  );

  const grillasVisibles = useMemo(() => {
    if (esHistorial) return grillas;
    return grillas;
  }, [esHistorial, grillas]);

  const selected = useMemo(
    () => grillasVisibles.find((g) => g.id === selectedId) ?? null,
    [grillasVisibles, selectedId],
  );

  const monthCells = useMemo(() => {
    const first = monthStartKey(monthYear, monthIndex);
    const total = daysInMonth(monthYear, monthIndex);
    const firstDow = new Date(`${first}T12:00:00.000Z`).getUTCDay();
    const lead = firstDow === 0 ? 6 : firstDow - 1;
    const cells: ({ key: string; day: number } | null)[] = [];
    for (let i = 0; i < lead; i++) cells.push(null);
    for (let d = 1; d <= total; d++) {
      const key = `${monthYear}-${String(monthIndex + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ key, day: d });
    }
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [monthYear, monthIndex]);

  const openNueva = (fecha: string) => {
    setCreateFecha(fecha);
    setBoardInitial(null);
    setBoardMode('nueva');
    setBoardKey((k) => k + 1);
  };

  const openEditar = async (grilla: GrillaListItem) => {
    const estado = normalizeEstadoGrilla(grilla.estado);

    if (grillaBloqueadaOperativa(estado)) {
      popup.error('Esta grilla está en curso o finalizada y no se puede editar.');
      return;
    }

    if (!puedeEditarGrillaAdministracion(estado)) {
      const ok = await popup.confirm({
        message:
          'Al editar, la grilla vuelve a borrador y deja de verse para chofer/celadora hasta que el Admin la apruebe de nuevo. ¿Continuar?',
        confirmLabel: 'Editar',
      });
      if (!ok) return;
      const response = await fetch(`/api/administracion/grillas/${grilla.id}/estado`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'volver_borrador' }),
      });
      if (!response.ok) {
        popup.error(await readApiError(response, 'No se pudo pasar a borrador.'));
        return;
      }
      await loadGrillas();
      grilla = { ...grilla, estado: 'BORRADOR' };
    }

    setBoardInitial(grilla);
    setBoardMode('editar');
    setBoardKey((k) => k + 1);
    setSelectedId(grilla.id);
  };

  const enviarRevision = async (grilla: GrillaListItem) => {
    const response = await fetch(`/api/administracion/grillas/${grilla.id}/estado`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'enviar_revision' }),
    });
    if (!response.ok) {
      popup.error(await readApiError(response, 'No se pudo enviar a revisión.'));
      return;
    }
    const body = (await response.json()) as { message?: string };
    popup.success(body.message ?? 'Enviada a revisión.');
    await loadGrillas();
  };

  const closeBoard = () => {
    setBoardMode('cerrado');
    setBoardInitial(null);
  };

  const afterSaved = async () => {
    closeBoard();
    await loadGrillas();
  };

  const afterDeleted = async () => {
    closeBoard();
    setSelectedId(null);
    await loadGrillas();
  };

  const applyGrillaBase = (grilla: GrillaListItem) => {
    if (esHistorial) {
      try {
        sessionStorage.setItem(GRILLA_BASE_STORAGE_KEY, JSON.stringify(grilla));
        popup.success(
          `Base lista desde ${formatFechaGrilla(grilla.fecha)}. Abrí la pestaña Grillas para usarla.`,
        );
      } catch {
        popup.error('No se pudo guardar la base.');
      }
      return;
    }
    setCreateFecha(hoy);
    setBoardInitial({
      id: '',
      nombre: grilla.nombre ? `${grilla.nombre} (copia)` : '',
      tipoItinerario: grilla.tipoItinerario,
      fecha: hoy,
      nota: grilla.nota,
      conCeladora: grilla.conCeladora,
      celadoraHaceTrasbordo: Boolean(grilla.celadoraHaceTrasbordo),
      salidaDeBase: Boolean(grilla.salidaDeBase),
      retornoABase: Boolean(grilla.retornoABase),
      area: grilla.area,
      transporte: grilla.transporte,
      chofer: grilla.chofer,
      celadora: grilla.celadora,
      puntoEncuentro: grilla.puntoEncuentro ?? null,
      filas: grilla.filas,
    });
    setBoardMode('nueva');
    setBoardKey((k) => k + 1);
  };

  useEffect(() => {
    if (esHistorial || boardMode !== 'cerrado') return;
    try {
      const raw = sessionStorage.getItem(GRILLA_BASE_STORAGE_KEY);
      if (!raw) return;
      sessionStorage.removeItem(GRILLA_BASE_STORAGE_KEY);
      const grilla = JSON.parse(raw) as GrillaListItem;
      setCreateFecha(hoy);
      setBoardInitial({
        id: '',
        nombre: grilla.nombre ? `${grilla.nombre} (copia)` : '',
        tipoItinerario: grilla.tipoItinerario,
        fecha: hoy,
        nota: grilla.nota,
        conCeladora: grilla.conCeladora,
        celadoraHaceTrasbordo: Boolean(grilla.celadoraHaceTrasbordo),
        salidaDeBase: Boolean(grilla.salidaDeBase),
        retornoABase: Boolean(grilla.retornoABase),
        area: grilla.area,
        transporte: grilla.transporte,
        chofer: grilla.chofer,
        celadora: grilla.celadora,
        puntoEncuentro: grilla.puntoEncuentro ?? null,
        filas: grilla.filas,
      });
      setBoardMode('nueva');
      setBoardKey((k) => k + 1);
      popup.success('Base cargada desde Historial. Revisá y guardá.');
    } catch {
      /* ignore */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al montar / modo
  }, [esHistorial]);

  const postEstado = async (id: string, action: string, notaRevision?: string) => {
    const response = await fetch(`/api/administracion/grillas/${id}/estado`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, notaRevision }),
    });
    if (!response.ok) {
      popup.error(await readApiError(response, 'No se pudo actualizar el estado.'));
      return;
    }
    const body = (await response.json()) as { message?: string };
    popup.success(body.message ?? 'Estado actualizado.');
    await loadGrillas();
  };

  const handleDelete = async (id: string, nombre?: string) => {
    const ok = await popup.confirm({
      message: `¿Eliminar la grilla "${nombre || 'sin nombre'}"?`,
      confirmLabel: 'Eliminar',
    });
    if (!ok) return;
    const response = await fetch(`/api/administracion/grillas/${id}`, { method: 'DELETE' });
    if (!response.ok) {
      popup.error(await readApiError(response, 'No se pudo eliminar la grilla.'));
      return;
    }
    popup.success('Grilla eliminada.');
    if (selectedId === id) setSelectedId(null);
    await loadGrillas();
  };

  const toPrintInput = (grilla: {
    nombre: string;
    fecha: string;
    tipoItinerario: string;
    area: { nombre: string };
    transporte: { nombre: string };
    chofer: { username: string };
    celadora: { username: string } | null;
    conCeladora: boolean;
    filas: { pasajeroNombre: string; pasajeroId?: string | null }[];
    asistencias?: {
      pasajeroNombre: string;
      estado: string;
      motivoCancelacion?: string | null;
    }[];
    cierreTipo?: string | null;
    cierreNota?: string | null;
    cerradoAt?: string | null;
    cerradoPor?: { username: string } | null;
  }): GrillaPrintInput => ({
    nombre: grilla.nombre,
    fecha: grilla.fecha,
    tipoItinerario: grilla.tipoItinerario,
    areaNombre: grilla.area.nombre,
    transporteNombre: grilla.transporte.nombre,
    choferNombre: grilla.chofer.username,
    celadoraNombre: grilla.celadora?.username ?? null,
    conCeladora: grilla.conCeladora,
    filas: grilla.filas,
    asistencias: grilla.asistencias,
    cierreTipo: grilla.cierreTipo,
    cierreNota: grilla.cierreNota,
    cerradoAt: grilla.cerradoAt,
    cerradoPorNombre: grilla.cerradoPor?.username ?? null,
  });

  const loadGrillaExport = async (id: string) => {
    const response = await fetch(`/api/administracion/grillas/${id}`);
    const body = await response.json();
    if (!response.ok) {
      throw new Error(body.message ?? 'No se pudo cargar la grilla.');
    }
    return body.data as {
      nombre: string;
      fecha: string;
      tipoItinerario: string;
      area: { nombre: string };
      transporte: { nombre: string };
      chofer: { username: string };
      celadora: { username: string } | null;
      conCeladora: boolean;
      filas: {
        orden?: number;
        hora?: string | null;
        direccion?: string;
        pasajeroNombre: string;
        pasajeroId?: string | null;
        accion?: string;
        trasbordoHacia?: string | null;
        trasbordoSujeto?: string | null;
        trasbordoMovimiento?: string | null;
        destino?: { color?: string | null } | null;
      }[];
      asistencias?: {
        pasajeroNombre: string;
        estado: string;
        motivoCancelacion?: string | null;
      }[];
      cierreTipo?: string | null;
      cierreNota?: string | null;
      cerradoAt?: string | null;
      cerradoPor?: { username: string } | null;
    };
  };

  const toItinerarioPrintInput = (
    grilla: Awaited<ReturnType<typeof loadGrillaExport>>,
  ): GrillaItinerarioPrintInput => ({
    nombre: grilla.nombre,
    fecha: grilla.fecha,
    tipoItinerario: grilla.tipoItinerario,
    areaNombre: grilla.area.nombre,
    transporteNombre: grilla.transporte.nombre,
    choferNombre: grilla.chofer.username,
    celadoraNombre: grilla.celadora?.username ?? null,
    conCeladora: grilla.conCeladora,
    logoUrl: siteConfig.logoSrc,
    filas: grilla.filas.map((f, i) => ({
      orden: f.orden ?? i + 1,
      hora: f.hora,
      direccion: f.direccion ?? '',
      pasajeroNombre: f.pasajeroNombre,
      accion: f.accion ?? 'SUBE',
      trasbordoHacia: f.trasbordoHacia,
      trasbordoSujeto: f.trasbordoSujeto,
      trasbordoMovimiento: f.trasbordoMovimiento,
      destinoColor: f.destino?.color ?? null,
    })),
  });

  const shareWhatsApp = async (grilla: GrillaListItem) => {
    try {
      const full = await loadGrillaExport(grilla.id);
      const itinerario = toItinerarioPrintInput(full);
      await downloadGrillaItinerarioPdf(itinerario);
      const text = buildGrillaWhatsAppShareText(toPrintInput(full));
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
      popup.success('PDF del itinerario descargado. Adjuntarlo en el chat de WhatsApp.');
    } catch (error) {
      popup.error(
        error instanceof Error ? error.message : 'No se pudo preparar el PDF para WhatsApp.',
      );
    }
  };

  const printGrilla = async (grilla: GrillaListItem) => {
    try {
      const full = await loadGrillaExport(grilla.id);
      const ok = openGrillaPrintWindow(toPrintInput(full));
      if (!ok) {
        popup.error('Permití ventanas emergentes para imprimir o guardar PDF.');
      }
    } catch (error) {
      popup.error(
        error instanceof Error ? error.message : 'No se pudo preparar la impresión.',
      );
    }
  };

  useEffect(() => {
    if (!esHistorial || !selectedId) {
      setHistorialDetalle(null);
      setHistorialDetalleLoading(false);
      return;
    }
    let cancelled = false;
    setHistorialDetalleLoading(true);
    setHistorialDetalle(null);
    void (async () => {
      try {
        const full = await loadGrillaExport(selectedId);
        if (cancelled) return;
        setHistorialDetalle(toPrintInput(full));
      } catch (error) {
        if (cancelled) return;
        setHistorialDetalle(null);
        popup.error(
          error instanceof Error ? error.message : 'No se pudo cargar el detalle del historial.',
        );
      } finally {
        if (!cancelled) setHistorialDetalleLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fetch helpers del mismo render
  }, [esHistorial, selectedId]);

  const renderAcciones = (g: GrillaListItem, compact = false) => {
    const estado = normalizeEstadoGrilla(g.estado);
    const puedeEnviar = puedeEditarGrillaAdministracion(estado);
    const bloqueada = grillaBloqueadaOperativa(estado);

    return (
      <div className="admin-actions">
        {!compact && (
          <button
            type="button"
            className="btn btn--outline btn--sm"
            onClick={() => setSelectedId((current) => (current === g.id ? null : g.id))}
          >
            {selectedId === g.id ? 'Ocultar' : 'Ver'}
          </button>
        )}
        {!esHistorial && !bloqueada && (
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={() => void openEditar(g)}
          >
            Editar
          </button>
        )}
        {puedeEnviar && (
          <button
            type="button"
            className="btn btn--outline btn--sm"
            onClick={() => void enviarRevision(g)}
          >
            Enviar a revisión
          </button>
        )}
        {puedeAprobar && (estado === 'EN_REVISION' || estado === 'OBSERVADA') && (
          <>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={() => void postEstado(g.id, 'aprobar')}
            >
              Aprobar
            </button>
            <div className="adm-grillas__observar">
              <input
                type="text"
                placeholder="Nota para observar…"
                value={observarDraft[g.id] ?? ''}
                onChange={(e) =>
                  setObservarDraft((prev) => ({ ...prev, [g.id]: e.target.value }))
                }
                aria-label="Nota de observación"
              />
              <button
                type="button"
                className="btn btn--outline btn--sm"
                onClick={() =>
                  void postEstado(g.id, 'observar', observarDraft[g.id] ?? g.notaRevision ?? '')
                }
              >
                Observar
              </button>
            </div>
          </>
        )}
        <button type="button" className="btn btn--outline btn--sm" onClick={() => applyGrillaBase(g)}>
          Usar como base
        </button>
        <button
          type="button"
          className="btn btn--outline btn--sm"
          onClick={() => void shareWhatsApp(g)}
        >
          WhatsApp
        </button>
        <button
          type="button"
          className="btn btn--outline btn--sm"
          onClick={() => void printGrilla(g)}
        >
          Imprimir
        </button>
        {canDelete && !bloqueada && (
          <button
            type="button"
            className="btn btn--danger btn--sm"
            onClick={() => void handleDelete(g.id, g.nombre)}
          >
            Eliminar
          </button>
        )}
      </div>
    );
  };

  const renderListaDetalle = (list: GrillaListItem[], emptyMsg: string) => (
    <>
      {list.length === 0 ? (
        <p className="panel-card__desc">{emptyMsg}</p>
      ) : (
        <div className="admin-users__table-wrap">
          <table className="admin-users__table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Zona</th>
                <th>Estado</th>
                <th>Fecha</th>
                <th>Itinerario</th>
                <th>Transporte</th>
                <th>Responsables</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {list.map((g) => (
                <tr key={g.id} className={selectedId === g.id ? 'is-selected' : ''}>
                  <td>
                    <strong>{g.nombre || 'Sin nombre'}</strong>
                    {g.notaRevision && g.estado === 'OBSERVADA' ? (
                      <p className="panel-card__desc" style={{ margin: '0.25rem 0 0' }}>
                        Corregir: {g.notaRevision}
                      </p>
                    ) : null}
                  </td>
                  <td>
                    <span
                      className="grillas-zona-badge"
                      style={{ '--zona-color': areaColor(g.area.id) } as CSSProperties}
                    >
                      {g.area.nombre}
                    </span>
                  </td>
                  <td>
                    <GrillaEstadoChip estado={g.estado} />
                  </td>
                  <td>{formatFechaGrilla(g.fecha)}</td>
                  <td>{labelTipoItinerario(g.tipoItinerario)}</td>
                  <td>
                    {g.transporte.nombre}
                    <br />
                    <small>{g.transporte.tipo}</small>
                  </td>
                  <td>
                    {g.chofer.username}
                    {g.conCeladora ? ` + ${g.celadora?.username ?? '—'}` : ' (sin celadora)'}
                  </td>
                  <td>{renderAcciones(g)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );

  const renderPreview = () =>
    selected ? (
      <section className="panel-card grilla-preview">
        <h2>
          {selected.nombre ? `${selected.nombre} — ` : ''}
          {buildGrillaTitulo({
            tipoItinerario: selected.tipoItinerario,
            transporteNombre: selected.transporte.nombre,
            fecha: selected.fecha,
          })}{' '}
          <GrillaEstadoChip estado={selected.estado} />
        </h2>
        {esHistorial ? (
          <>
            <p className="panel-card__desc">
              Vista de historial (mismo contenido que Imprimir). Solo lectura.
            </p>
            <div style={{ marginBottom: '0.75rem' }}>{renderAcciones(selected, true)}</div>
            {historialDetalleLoading ? (
              <LcPageLoader compact label="Cargando asistencias…" />
            ) : historialDetalle ? (
              <GrillaPrintPanel grilla={historialDetalle} />
            ) : (
              <p className="panel-card__desc">No se pudo cargar el detalle.</p>
            )}
          </>
        ) : (
          <>
            <p className="panel-card__desc">
              Responsables:{' '}
              {selected.conCeladora
                ? `${selected.chofer.username} + ${selected.celadora?.username ?? '—'}`
                : `${selected.chofer.username} (sin celadora)`}{' '}
              · Tipo: {selected.transporte.tipo}
            </p>
            {selected.notaRevision && selected.estado === 'OBSERVADA' ? (
              <p className="grilla-preview__nota">Corregir: {selected.notaRevision}</p>
            ) : null}
            {selected.nota && <p className="grilla-preview__nota">{selected.nota}</p>}
            <div style={{ marginBottom: '0.75rem' }}>{renderAcciones(selected, true)}</div>
            <div className="admin-users__table-wrap">
              <table className="admin-users__table grilla-preview__table">
                <thead>
                  <tr>
                    <th>Hora</th>
                    <th>Parada / dirección</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {selected.filas.map((f) => (
                    <tr key={f.id}>
                      <td>{f.hora ?? '—'}</td>
                      <td>{f.direccion}</td>
                      <td>
                        {formatAccionFila({
                          accion: f.accion as AccionParada,
                          pasajeroNombre: f.pasajeroNombre,
                          trasbordoHacia: f.trasbordoHacia,
                          trasbordoSujeto: f.trasbordoSujeto,
                          trasbordoMovimiento: f.trasbordoMovimiento,
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    ) : null;

  if (!esHistorial && boardMode !== 'cerrado') {
    const boardAreaId =
      boardMode === 'editar' && boardInitial && 'area' in boardInitial && boardInitial.area
        ? boardInitial.area.id
        : boardInitial?.area?.id || areas[0]?.id || '';
    return (
      <div className="adm-grillas">
        {popup.popupNode}
        <GrillaTablero
          key={boardKey}
          areas={areas}
          initialAreaId={boardAreaId}
          defaultFecha={createFecha}
          defaultTipoItinerario="INGRESO"
          initial={
            boardMode === 'editar' && boardInitial?.id
              ? boardInitial
              : boardMode === 'nueva' && boardInitial
                ? { ...boardInitial, id: '' }
                : null
          }
          onSaved={() => void afterSaved()}
          onDeleted={canDelete ? () => void afterDeleted() : undefined}
          allowDelete={canDelete}
          onCancel={closeBoard}
        />
      </div>
    );
  }

  /* ——— Historial (sin rediseño) ——— */
  if (esHistorial) {
    return (
      <div className="adm-grillas">
        {popup.popupNode}
        <section className="panel-card">
          <div className="grilla-list-head">
            <div>
              <h2>Historial de grillas</h2>
              <p className="panel-card__desc">
                Solo grillas finalizadas (recorrido cerrado). Al Ver, ves el mismo contenido que
                Imprimir. Podés usar una como base para armar otra.
              </p>
            </div>
          </div>
          <div className="form-group" style={{ maxWidth: 320 }}>
            <label htmlFor="g-area-hist">Zona</label>
            <Select
              id="g-area-hist"
              value={filtroAreaId}
              onChange={(e) => {
                setSelectedId(null);
                setFiltroAreaId(e.target.value);
              }}
            >
              <option value="">Todas</option>
              {areas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nombre}
                </option>
              ))}
            </Select>
          </div>
          {renderListaDetalle(grillasVisibles, 'Todavía no hay grillas finalizadas.')}
        </section>
        {renderPreview()}
      </div>
    );
  }

  const weekDays = weekdaysMonFri(weekMonday);
  const grillasHoy = grillasVisibles.filter((g) => fechaGrillaKey(g.fecha) === hoy);
  const grillasPorDia = (fechaKey: string) =>
    grillasVisibles.filter((g) => fechaGrillaKey(g.fecha) === fechaKey);

  const shiftMonth = (delta: number) => {
    let y = monthYear;
    let m = monthIndex + delta;
    if (m < 0) {
      m = 11;
      y -= 1;
    } else if (m > 11) {
      m = 0;
      y += 1;
    }
    setMonthYear(y);
    setMonthIndex(m);
    setMesDiaSeleccionado(null);
  };

  return (
    <div className="adm-grillas">
      {popup.popupNode}

      <section className="panel-card grillas-periodo">
        <div className="grillas-periodo__toolbar">
          <div className="grillas-periodo__toolbar-left">
            <nav className="panel-segment" aria-label="Periodo">
              {(
                [
                  ['hoy', 'Hoy'],
                  ['semana', 'Semana'],
                  ['mes', 'Mes'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={`panel-segment__item${periodo === id ? ' is-active' : ''}`}
                  onClick={() => {
                    setPeriodo(id);
                    setSelectedId(null);
                    setMesDiaSeleccionado(null);
                  }}
                >
                  {label}
                </button>
              ))}
            </nav>
            <button
              type="button"
              className="btn btn--primary"
              disabled={areas.length === 0}
              onClick={() =>
                openNueva(
                  periodo === 'mes' && mesDiaSeleccionado ? mesDiaSeleccionado : hoy,
                )
              }
            >
              Crear Grilla
            </button>
          </div>
        </div>

        {periodo === 'hoy' && (
          <div className="grillas-periodo__body">
            <div className="grilla-list-head">
              <div>
                <h2>Hoy — {formatFechaGrilla(hoy)}</h2>
                <p className="panel-card__desc">
                  Grillas activas del día actual.
                </p>
              </div>
            </div>
            {renderListaDetalle(grillasHoy, 'No hay grillas para hoy.')}
          </div>
        )}

        {periodo === 'semana' && (
          <div className="grillas-periodo__body">
            <div className="grillas-semana__nav">
              <button
                type="button"
                className="btn btn--outline btn--sm"
                onClick={() => setWeekMonday((m) => shiftWeekMonday(m, -1))}
                aria-label="Semana anterior"
              >
                ←
              </button>
              <strong>
                {formatFechaGrilla(weekDays[0])} — {formatFechaGrilla(weekDays[4])}
              </strong>
              <button
                type="button"
                className="btn btn--outline btn--sm"
                onClick={() => setWeekMonday((m) => shiftWeekMonday(m, 1))}
                aria-label="Semana siguiente"
              >
                →
              </button>
            </div>
            <div className="grillas-semana__row">
              {weekDays.map((dayKey) => {
                const list = grillasPorDia(dayKey);
                return (
                  <div key={dayKey} className="grillas-semana__day">
                    <header>
                      <span>{labelDiaCorto(dayKey)}</span>
                      <strong>{formatFechaGrilla(dayKey)}</strong>
                    </header>
                    <button
                      type="button"
                      className="btn btn--primary btn--sm"
                      disabled={areas.length === 0}
                      onClick={() => openNueva(dayKey)}
                    >
                      Crear Grilla
                    </button>
                    <ul className="grillas-semana__list">
                      {list.length === 0 ? (
                        <li className="grillas-semana__empty">Sin grillas</li>
                      ) : (
                        list.map((g) => (
                          <li key={g.id}>
                            <button
                              type="button"
                              className={`grillas-semana__name${selectedId === g.id ? ' is-active' : ''}`}
                              style={
                                {
                                  borderLeftColor: areaColor(g.area.id),
                                } as CSSProperties
                              }
                              onClick={() =>
                                setSelectedId((cur) => (cur === g.id ? null : g.id))
                              }
                            >
                              <span
                                className="grillas-zona-dot"
                                style={{ background: areaColor(g.area.id) }}
                                title={g.area.nombre}
                              />
                              {g.nombre || 'Sin nombre'}
                            </button>
                            <div style={{ marginTop: '0.25rem' }}>
                              <GrillaEstadoChip estado={g.estado} />
                            </div>
                          </li>
                        ))
                      )}
                    </ul>
                  </div>
                );
              })}
            </div>
            {selected &&
              fechaGrillaKey(selected.fecha) >= weekDays[0]! &&
              fechaGrillaKey(selected.fecha) <= weekDays[4]! && (
              <div className="grillas-semana__detail">{renderPreview()}</div>
            )}
          </div>
        )}

        {periodo === 'mes' && (
          <div className="grillas-periodo__body">
            {mesDiaSeleccionado ? (
              <>
                <div className="grilla-list-head">
                  <div>
                    <button
                      type="button"
                      className="btn btn--outline btn--sm"
                      onClick={() => {
                        setMesDiaSeleccionado(null);
                        setSelectedId(null);
                      }}
                    >
                      ← Volver al mes
                    </button>
                    <h2 style={{ marginTop: '0.75rem' }}>
                      {formatFechaGrilla(mesDiaSeleccionado)}
                    </h2>
                  </div>
                </div>
                {renderListaDetalle(
                  grillasPorDia(mesDiaSeleccionado),
                  'No hay grillas para este día.',
                )}
              </>
            ) : (
              <>
                <div className="grillas-mes__nav">
                  <button
                    type="button"
                    className="btn btn--outline btn--sm"
                    onClick={() => shiftMonth(-1)}
                    aria-label="Mes anterior"
                  >
                    ←
                  </button>
                  <strong>{labelMesAnio(monthYear, monthIndex)}</strong>
                  <button
                    type="button"
                    className="btn btn--outline btn--sm"
                    onClick={() => shiftMonth(1)}
                    aria-label="Mes siguiente"
                  >
                    →
                  </button>
                </div>
                {areas.length > 0 && (
                  <div className="grillas-zona-legend" aria-label="Leyenda de zonas">
                    {areas.map((a) => (
                      <span key={a.id} className="grillas-zona-legend__item">
                        <span
                          className="grillas-zona-dot"
                          style={{ background: areaColor(a.id) }}
                        />
                        {a.nombre}
                      </span>
                    ))}
                  </div>
                )}
                <div className="grillas-mes__weekdays" aria-hidden="true">
                  {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((d) => (
                    <span key={d}>{d}</span>
                  ))}
                </div>
                <div className="grillas-mes__grid">
                  {monthCells.map((cell, idx) =>
                    cell ? (
                      <button
                        key={cell.key}
                        type="button"
                        className={`grillas-mes__cell${cell.key === hoy ? ' is-today' : ''}`}
                        onClick={() => {
                          setMesDiaSeleccionado(cell.key);
                          setSelectedId(null);
                        }}
                      >
                        <span className="grillas-mes__date">{cell.day}</span>
                        <span className="grillas-mes__count">
                          Grillas {grillasPorDia(cell.key).length}
                        </span>
                        <span className="grillas-mes__zona-dots">
                          {[
                            ...new Set(grillasPorDia(cell.key).map((g) => g.area.id)),
                          ].map((zid) => (
                            <span
                              key={zid}
                              className="grillas-zona-dot"
                              style={{ background: areaColor(zid) }}
                            />
                          ))}
                        </span>
                      </button>
                    ) : (
                      <div key={`empty-${idx}`} className="grillas-mes__cell is-empty" />
                    ),
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </section>

      {periodo === 'hoy' && renderPreview()}
      {periodo === 'mes' && mesDiaSeleccionado && renderPreview()}
    </div>
  );
}
