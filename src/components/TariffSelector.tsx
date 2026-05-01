import { useEffect } from 'react';
import { Check, ChevronRight, Thermometer, X } from 'lucide-react';
import { TARIFAS, TarifaId } from '../lib/tarifas';

type Props = {
  abierto: boolean;
  tarifaSeleccionada: TarifaId;
  onSeleccionar: (id: TarifaId) => void;
  onCerrar: () => void;
};

export function TariffSelector({
  abierto,
  tarifaSeleccionada,
  onSeleccionar,
  onCerrar,
}: Props) {
  useEffect(() => {
    if (!abierto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCerrar();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [abierto, onCerrar]);

  if (!abierto) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 animate-fade-in sm:items-center"
      onClick={onCerrar}
    >
      <div
        className="w-full max-w-lg rounded-t-3xl bg-white pb-[env(safe-area-inset-bottom)] shadow-soft animate-slide-up dark:bg-ink-800 sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">
              Selecciona tu tarifa
            </h2>
            <p className="text-xs text-ink-500 dark:text-ink-300">
              Tu tarifa CFE depende del clima de tu localidad.
            </p>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            className="rounded-full p-2 text-ink-500 hover:bg-ink-100 dark:text-ink-200 dark:hover:bg-ink-700"
            aria-label="Cerrar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[70vh] overflow-y-auto px-3 pb-4">
          <ul className="space-y-1.5">
            {TARIFAS.map((t) => {
              const activa = t.id === tarifaSeleccionada;
              return (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSeleccionar(t.id);
                      onCerrar();
                    }}
                    className={[
                      'flex w-full items-start gap-3 rounded-2xl px-4 py-3 text-left transition',
                      activa
                        ? 'bg-brand-50 ring-2 ring-brand-400 dark:bg-brand-900/30'
                        : 'hover:bg-ink-50 dark:hover:bg-ink-700/60',
                    ].join(' ')}
                  >
                    <div
                      className={[
                        'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold',
                        t.esDAC
                          ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-200'
                          : activa
                            ? 'bg-brand-400 text-ink-900'
                            : 'bg-ink-100 text-ink-700 dark:bg-ink-700 dark:text-ink-100',
                      ].join(' ')}
                    >
                      {t.id}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold">{t.nombre}</p>
                      <p className="text-xs text-ink-500 dark:text-ink-300">
                        {t.descripcion}
                      </p>
                      {t.temperatura && (
                        <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-ink-400 dark:text-ink-300">
                          <Thermometer className="h-3 w-3" />
                          {t.temperatura}
                        </p>
                      )}
                    </div>
                    {activa ? (
                      <Check className="mt-2 h-5 w-5 shrink-0 text-brand-500" />
                    ) : (
                      <ChevronRight className="mt-2 h-5 w-5 shrink-0 text-ink-300 dark:text-ink-500" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
