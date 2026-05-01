import { Receipt, Save } from 'lucide-react';
import {
  ResultadoCalculo,
  formatoKwh,
  formatoMoneda,
  formatoNumero,
  formatoPrecio,
} from '../lib/calculations';

type Props = {
  titulo: string;
  subtitulo?: string;
  resultado: ResultadoCalculo;
  guardado?: boolean;
  onGuardar?: () => void;
  mostrarBotonGuardar?: boolean;
};

export function Results({
  titulo,
  subtitulo,
  resultado,
  guardado,
  onGuardar,
  mostrarBotonGuardar = true,
}: Props) {
  return (
    <section className="space-y-3 animate-slide-up">
      {/* Encabezado con consumo y total */}
      <div className="card relative overflow-hidden p-5">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gradient-to-br from-brand-300/40 to-brand-500/10 blur-2xl" />
        <div className="relative">
          <p className="label-soft">{titulo}</p>
          <p className="mt-1 text-4xl font-bold tracking-tight">
            {formatoMoneda(resultado.costoTotal)}
          </p>
          <p className="mt-1 text-xs text-ink-500 dark:text-ink-300">
            Por <strong>{formatoKwh(resultado.consumoKwh)}</strong> ·{' '}
            {resultado.tarifaNombre}
            {resultado.esVerano ? ' (verano)' : ''}
            {subtitulo ? ` · ${subtitulo}` : ''}
          </p>
        </div>
      </div>

      {/* Tabla principal: Concepto / kWh / Precio / Subtotal */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-ink-100 bg-ink-50 text-left dark:border-ink-700 dark:bg-ink-700/40">
                <th className="px-4 py-3 font-semibold">Concepto</th>
                <th className="px-3 py-3 text-right font-semibold">kWh</th>
                <th className="px-3 py-3 text-right font-semibold">Precio</th>
                <th className="px-4 py-3 text-right font-semibold">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {resultado.desglose.map((b) => (
                <tr
                  key={b.id}
                  className="border-b border-ink-100 last:border-b-0 dark:border-ink-700/60"
                >
                  <td className="px-4 py-3 capitalize">
                    {b.nombre.toLowerCase()}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    {formatoNumero(b.kwh, 2)}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums text-ink-500 dark:text-ink-300">
                    {formatoPrecio(b.precio)}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">
                    {formatoMoneda(b.subtotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tabla totales */}
      <div className="card overflow-hidden">
        <div className="bg-emerald-100/70 px-4 py-2.5 text-sm font-semibold text-emerald-900 dark:bg-emerald-900/30 dark:text-emerald-100">
          Totales
        </div>
        <table className="w-full text-sm">
          <tbody>
            <tr className="border-b border-ink-100 dark:border-ink-700/60">
              <td className="px-4 py-2.5">Energía</td>
              <td className="px-4 py-2.5 text-right tabular-nums">
                {formatoMoneda(resultado.subtotalEnergia)}
              </td>
            </tr>
            {resultado.cargoFijo > 0 && (
              <tr className="border-b border-ink-100 dark:border-ink-700/60">
                <td className="px-4 py-2.5">Cargo fijo bimestral</td>
                <td className="px-4 py-2.5 text-right tabular-nums">
                  {formatoMoneda(resultado.cargoFijo)}
                </td>
              </tr>
            )}
            <tr className="border-b border-ink-100 dark:border-ink-700/60">
              <td className="px-4 py-2.5">IVA (16 %)</td>
              <td className="px-4 py-2.5 text-right tabular-nums">
                {formatoMoneda(resultado.iva)}
              </td>
            </tr>
            <tr className="bg-ink-50 dark:bg-ink-700/40">
              <td className="px-4 py-3 text-base font-bold">Total</td>
              <td className="px-4 py-3 text-right text-base font-bold tabular-nums">
                {formatoMoneda(resultado.costoTotal)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Botón guardar (opcional) */}
      {mostrarBotonGuardar && onGuardar && (
        <button
          type="button"
          onClick={onGuardar}
          disabled={guardado}
          className="btn-primary"
        >
          {guardado ? (
            <>
              <Receipt className="h-5 w-5" />
              Guardado en historial
            </>
          ) : (
            <>
              <Save className="h-5 w-5" />
              Guardar en historial
            </>
          )}
        </button>
      )}
    </section>
  );
}
