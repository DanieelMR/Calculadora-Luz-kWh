import { useEffect, useMemo, useState } from 'react';
import {
  CalendarRange,
  ChevronRight,
  Gauge,
  Receipt,
  RotateCcw,
} from 'lucide-react';
import { TARIFAS, TarifaId, obtenerTarifa } from '../lib/tarifas';
import { ResultadoCalculo, calcular } from '../lib/calculations';
import {
  EntradaHistorial,
  guardarEnHistorial,
  guardarPreferencias,
  nuevoId,
} from '../lib/storage';
import { TariffSelector } from './TariffSelector';
import { Results } from './Results';

type Props = {
  tarifaId: TarifaId;
  onTarifaChange: (id: TarifaId) => void;
  onHistorialActualizado: () => void;
  precarga?: {
    lecturaAnterior: number;
    lecturaActual: number;
  } | null;
  onPrecargaConsumida?: () => void;
};

export function Calculator({
  tarifaId,
  onTarifaChange,
  onHistorialActualizado,
  precarga,
  onPrecargaConsumida,
}: Props) {
  const [lecturaAnterior, setLecturaAnterior] = useState<string>('');
  const [lecturaActual, setLecturaActual] = useState<string>('');
  const [resultado, setResultado] = useState<ResultadoCalculo | null>(null);
  const [guardado, setGuardado] = useState(false);
  const [selectorAbierto, setSelectorAbierto] = useState(false);

  // Proyección
  const [diasProyeccion, setDiasProyeccion] = useState<string>('60');
  const [resultadoProyeccion, setResultadoProyeccion] =
    useState<ResultadoCalculo | null>(null);

  useEffect(() => {
    if (!precarga) return;
    setLecturaAnterior(String(precarga.lecturaAnterior));
    setLecturaActual(String(precarga.lecturaActual));
    setResultado(null);
    setResultadoProyeccion(null);
    setGuardado(false);
    onPrecargaConsumida?.();
  }, [precarga, onPrecargaConsumida]);

  const tarifa = useMemo(() => obtenerTarifa(tarifaId), [tarifaId]);
  const tarifaSeleccionada = useMemo(
    () => TARIFAS.find((t) => t.id === tarifaId),
    [tarifaId]
  );

  const consumo = useMemo(() => {
    const a = parseFloat(lecturaAnterior);
    const b = parseFloat(lecturaActual);
    if (isNaN(a) || isNaN(b)) return null;
    return Math.max(b - a, 0);
  }, [lecturaAnterior, lecturaActual]);

  const errorLecturas = useMemo(() => {
    const a = parseFloat(lecturaAnterior);
    const b = parseFloat(lecturaActual);
    if (lecturaAnterior !== '' && lecturaActual !== '' && b < a) {
      return 'La lectura actual debe ser mayor o igual que la anterior.';
    }
    return null;
  }, [lecturaAnterior, lecturaActual]);

  const formularioValido =
    consumo !== null && consumo >= 0 && !errorLecturas;

  const handleCalcular = () => {
    if (!formularioValido || consumo === null) return;
    const r = calcular({ consumoKwh: consumo, tarifa });
    setResultado(r);
    setResultadoProyeccion(null);
    setGuardado(false);
    guardarPreferencias({ tarifaId });
    requestAnimationFrame(() => {
      document
        .getElementById('resultado-anchor')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const dias = parseFloat(diasProyeccion);
  const proyeccionValida = !isNaN(dias) && dias > 0 && consumo !== null;

  const handleProyectar = () => {
    if (!proyeccionValida || consumo === null) return;
    const consumoProyectado = consumo * dias;
    const r = calcular({ consumoKwh: consumoProyectado, tarifa });
    setResultadoProyeccion(r);
    requestAnimationFrame(() => {
      document
        .getElementById('proyeccion-anchor')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleGuardar = () => {
    if (!resultado || guardado) return;
    const entrada: EntradaHistorial = {
      id: nuevoId(),
      fecha: new Date().toISOString(),
      lecturaAnterior: parseFloat(lecturaAnterior),
      lecturaActual: parseFloat(lecturaActual),
      tarifaId,
      resultado,
    };
    guardarEnHistorial(entrada);
    setGuardado(true);
    onHistorialActualizado();
  };

  const handleLimpiar = () => {
    setLecturaAnterior('');
    setLecturaActual('');
    setResultado(null);
    setResultadoProyeccion(null);
    setGuardado(false);
  };

  return (
    <div className="space-y-3 animate-fade-in">
      {/* Tarifa */}
      <button
        type="button"
        onClick={() => setSelectorAbierto(true)}
        className="card flex w-full items-center gap-3 p-4 text-left transition active:scale-[0.99]"
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-100 text-base font-bold text-brand-700 dark:bg-brand-900/40 dark:text-brand-200">
          {tarifa.id}
        </div>
        <div className="min-w-0 flex-1">
          <p className="label-soft">Tarifa</p>
          <p className="truncate text-sm font-semibold">
            {tarifaSeleccionada?.nombre}
          </p>
          <p className="truncate text-[11px] text-ink-500 dark:text-ink-300">
            {tarifaSeleccionada?.descripcion}
          </p>
        </div>
        <ChevronRight className="h-5 w-5 text-ink-300 dark:text-ink-500" />
      </button>

      {/* Lecturas */}
      <div className="card p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Gauge className="h-4 w-4 text-ink-400 dark:text-ink-300" />
            <h2 className="text-sm font-semibold tracking-tight">
              Lecturas del medidor
            </h2>
          </div>
          {(lecturaAnterior || lecturaActual) && (
            <button
              type="button"
              onClick={handleLimpiar}
              className="btn-ghost !px-2 !py-1 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Limpiar
            </button>
          )}
        </div>

        <div className="space-y-2.5">
          <Field
            label="Lectura del último recibo"
            placeholder="0"
            unit="kWh"
            value={lecturaAnterior}
            onChange={setLecturaAnterior}
          />
          <Field
            label="Lectura actual del medidor"
            placeholder="0"
            unit="kWh"
            value={lecturaActual}
            onChange={setLecturaActual}
          />
          {errorLecturas && (
            <p className="text-xs text-red-600 dark:text-red-400">
              {errorLecturas}
            </p>
          )}
        </div>

        {/* Vista previa del consumo */}
        {consumo !== null && !errorLecturas && (
          <div className="mt-4 flex items-baseline justify-between rounded-xl bg-brand-50 px-4 py-3 dark:bg-brand-900/20">
            <span className="text-xs text-brand-700 dark:text-brand-200">
              Consumo
            </span>
            <span className="text-2xl font-bold tabular-nums text-brand-700 dark:text-brand-100">
              {consumo.toLocaleString('es-MX', { maximumFractionDigits: 2 })} kWh
            </span>
          </div>
        )}
      </div>

      {/* Botón Calcular */}
      <button
        type="button"
        onClick={handleCalcular}
        disabled={!formularioValido}
        className="btn-primary"
      >
        <Receipt className="h-5 w-5" />
        Calcular
      </button>

      {/* Resultados directos */}
      <div id="resultado-anchor" />
      {resultado && (
        <Results
          titulo="Costo de tu consumo"
          resultado={resultado}
          guardado={guardado}
          onGuardar={handleGuardar}
        />
      )}

      {/* Apartado proyección — al final, solo si ya hay un cálculo base */}
      {resultado && consumo !== null && (
        <>
          <div className="card p-5">
            <div className="mb-3 flex items-center gap-2">
              <CalendarRange className="h-4 w-4 text-ink-400 dark:text-ink-300" />
              <h2 className="text-sm font-semibold tracking-tight">
                Proyectar a varios días
              </h2>
            </div>

            <p className="mb-3 text-[11px] text-ink-500 dark:text-ink-300">
              Multiplica tu consumo de <strong>{consumo} kWh</strong> por el
              número de días que indiques y calcula el costo total.
            </p>

            <Field
              label="Número de días"
              placeholder="60"
              unit="días"
              value={diasProyeccion}
              onChange={setDiasProyeccion}
              compact
            />

            <div className="mt-3 flex flex-wrap gap-1.5">
              {[7, 30, 60, 90].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setDiasProyeccion(String(n))}
                  className={[
                    'rounded-full px-3 py-1 text-xs font-medium transition',
                    parseFloat(diasProyeccion) === n
                      ? 'bg-brand-400 text-ink-900'
                      : 'bg-ink-100 text-ink-600 hover:bg-ink-200 dark:bg-ink-700 dark:text-ink-200 dark:hover:bg-ink-600',
                  ].join(' ')}
                >
                  {n} días
                </button>
              ))}
            </div>

            {proyeccionValida && (
              <div className="mt-4 flex items-baseline justify-between rounded-xl bg-ink-50 px-4 py-3 dark:bg-ink-700/60">
                <span className="text-xs text-ink-500 dark:text-ink-300">
                  Consumo proyectado
                </span>
                <span className="text-lg font-bold tabular-nums">
                  {(consumo * dias).toLocaleString('es-MX', {
                    maximumFractionDigits: 2,
                  })}{' '}
                  kWh
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={handleProyectar}
              disabled={!proyeccionValida}
              className="btn-secondary mt-3"
            >
              <CalendarRange className="h-5 w-5" />
              Calcular proyección
            </button>
          </div>

          <div id="proyeccion-anchor" />
          {resultadoProyeccion && (
            <Results
              titulo={`Proyección a ${dias} días`}
              subtitulo={`${consumo} kWh × ${dias} días`}
              resultado={resultadoProyeccion}
              mostrarBotonGuardar={false}
            />
          )}
        </>
      )}

      {/* Selector de tarifa modal */}
      <TariffSelector
        abierto={selectorAbierto}
        tarifaSeleccionada={tarifaId}
        onSeleccionar={onTarifaChange}
        onCerrar={() => setSelectorAbierto(false)}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */

type FieldProps = {
  label: string;
  placeholder?: string;
  unit?: string;
  value: string;
  onChange: (v: string) => void;
  compact?: boolean;
};

function Field({
  label,
  placeholder,
  unit,
  value,
  onChange,
  compact,
}: FieldProps) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="label-soft">{label}</span>
      <div className="input-field">
        <input
          type="number"
          inputMode="decimal"
          enterKeyHint="next"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={[
            'flex-1 font-semibold tabular-nums',
            compact ? 'text-lg' : 'text-2xl',
          ].join(' ')}
        />
        {unit && (
          <span className="shrink-0 text-xs font-medium text-ink-400 dark:text-ink-300">
            {unit}
          </span>
        )}
      </div>
    </label>
  );
}
