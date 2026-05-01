import { useEffect, useState } from 'react';
import { Inbox, Trash2 } from 'lucide-react';
import {
  EntradaHistorial,
  eliminarEntrada,
  leerHistorial,
  limpiarHistorial,
} from '../lib/storage';
import {
  formatoKwh,
  formatoMoneda,
} from '../lib/calculations';

type Props = {
  refrescar: number;
  onSeleccionar: (entrada: EntradaHistorial) => void;
};

export function History({ refrescar, onSeleccionar }: Props) {
  const [items, setItems] = useState<EntradaHistorial[]>([]);

  useEffect(() => {
    setItems(leerHistorial());
  }, [refrescar]);

  const handleLimpiar = () => {
    if (
      confirm('¿Eliminar todo el historial? Esta acción no se puede deshacer.')
    ) {
      limpiarHistorial();
      setItems([]);
    }
  };

  const handleEliminar = (id: string) => {
    eliminarEntrada(id);
    setItems((arr) => arr.filter((e) => e.id !== id));
  };

  if (items.length === 0) {
    return (
      <div className="card flex flex-col items-center gap-3 px-5 py-12 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-ink-100 text-ink-400 dark:bg-ink-700 dark:text-ink-300">
          <Inbox className="h-7 w-7" />
        </div>
        <div>
          <p className="font-semibold">Sin cálculos aún</p>
          <p className="mt-1 text-sm text-ink-500 dark:text-ink-300">
            Cuando guardes un cálculo aparecerá aquí, en este dispositivo.
          </p>
        </div>
      </div>
    );
  }

  return (
    <section className="space-y-3 animate-fade-in">
      <div className="flex items-center justify-between px-1">
        <p className="text-xs text-ink-500 dark:text-ink-300">
          {items.length} {items.length === 1 ? 'cálculo guardado' : 'cálculos guardados'}
        </p>
        <button type="button" onClick={handleLimpiar} className="btn-ghost">
          <Trash2 className="h-4 w-4" />
          Limpiar
        </button>
      </div>

      <ul className="space-y-2">
        {items.map((e) => {
          const fecha = new Date(e.fecha);
          return (
            <li key={e.id}>
              <div className="card flex items-center gap-3 p-4">
                <button
                  type="button"
                  onClick={() => onSeleccionar(e)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-sm font-bold text-brand-700 dark:bg-brand-900/30 dark:text-brand-200">
                    {e.tarifaId}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {formatoKwh(e.resultado.consumoKwh)} ·{' '}
                      {formatoMoneda(e.resultado.costoTotal)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-ink-500 dark:text-ink-300">
                      {fecha.toLocaleDateString('es-MX', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}{' '}
                      · {e.lecturaAnterior} → {e.lecturaActual}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => handleEliminar(e.id)}
                  className="rounded-full p-2 text-ink-400 hover:bg-ink-100 hover:text-red-600 dark:hover:bg-ink-700"
                  aria-label="Eliminar entrada"
                  title="Eliminar"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
