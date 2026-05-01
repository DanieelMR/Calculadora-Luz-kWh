import { Moon, Sun, SunMoon, Zap } from 'lucide-react';
import type { ModoTema } from '../lib/theme';

type Props = {
  modoOscuro: ModoTema;
  onCambiarModo: (modo: ModoTema) => void;
};

const MODOS: { id: ModoTema; icon: typeof Sun; label: string }[] = [
  { id: 'auto', icon: SunMoon, label: 'Modo automático (sistema)' },
  { id: 'claro', icon: Sun, label: 'Modo claro' },
  { id: 'oscuro', icon: Moon, label: 'Modo oscuro' },
];

export function Header({ modoOscuro, onCambiarModo }: Props) {
  const idx = MODOS.findIndex((m) => m.id === modoOscuro);
  const siguiente = MODOS[(idx + 1) % MODOS.length];
  const Actual = MODOS[idx].icon;

  return (
    <header className="flex items-center justify-between px-5 pt-3 pb-2">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-300 to-brand-500 text-ink-900 shadow-soft">
          <Zap className="h-5 w-5" strokeWidth={2.5} />
        </div>
        <div className="leading-tight">
          <p className="text-[15px] font-semibold tracking-tight">Luz CFE</p>
          <p className="text-[11px] text-ink-400 dark:text-ink-300">
            Consumo y costo 2026
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onCambiarModo(siguiente.id)}
        className="rounded-full p-2.5 text-ink-500 ring-1 ring-ink-200 transition hover:bg-ink-100 active:scale-95 dark:text-ink-200 dark:ring-ink-700 dark:hover:bg-ink-700"
        aria-label={`Cambiar a ${siguiente.label}`}
        title={`Cambiar a ${siguiente.label}`}
      >
        <Actual className="h-5 w-5" />
      </button>
    </header>
  );
}
