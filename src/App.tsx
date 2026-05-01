import { useEffect, useState } from 'react';
import { Calculator as CalcIcon, History as HistoryIcon } from 'lucide-react';
import { Header } from './components/Header';
import { Calculator } from './components/Calculator';
import { History } from './components/History';
import {
  EntradaHistorial,
  Preferencias,
  guardarPreferencias,
  leerPreferencias,
} from './lib/storage';
import { TarifaId } from './lib/tarifas';
import { ModoTema, aplicarTema, escucharCambiosSistema } from './lib/theme';

type Vista = 'calcular' | 'historial';

export default function App() {
  const [prefs, setPrefs] = useState<Preferencias>(() => leerPreferencias());
  const [vista, setVista] = useState<Vista>('calcular');
  const [refreshHistorial, setRefreshHistorial] = useState(0);
  const [precarga, setPrecarga] = useState<EntradaHistorial | null>(null);

  // Aplica tema al montar y cuando cambia la preferencia
  useEffect(() => {
    aplicarTema(prefs.modoOscuro);
    if (prefs.modoOscuro !== 'auto') return;
    return escucharCambiosSistema(() => aplicarTema('auto'));
  }, [prefs.modoOscuro]);

  const handleCambiarModo = (modo: ModoTema) => {
    setPrefs((p) => ({ ...p, modoOscuro: modo }));
    guardarPreferencias({ modoOscuro: modo });
  };

  const handleTarifaChange = (tarifaId: TarifaId) => {
    setPrefs((p) => ({ ...p, tarifaId }));
    guardarPreferencias({ tarifaId });
  };

  const handleSeleccionarHistorial = (entrada: EntradaHistorial) => {
    setPrefs((p) => ({ ...p, tarifaId: entrada.tarifaId }));
    guardarPreferencias({ tarifaId: entrada.tarifaId });
    setPrecarga(entrada);
    setVista('calcular');
  };

  return (
    <div className="mx-auto flex min-h-full max-w-xl flex-col px-0 pb-24 pt-[max(env(safe-area-inset-top),12px)]">
      <Header
        modoOscuro={prefs.modoOscuro}
        onCambiarModo={handleCambiarModo}
      />

      <main className="px-4 pt-1">
        {vista === 'calcular' ? (
          <Calculator
            tarifaId={prefs.tarifaId}
            onTarifaChange={handleTarifaChange}
            onHistorialActualizado={() => setRefreshHistorial((n) => n + 1)}
            precarga={
              precarga
                ? {
                    lecturaAnterior: precarga.lecturaAnterior,
                    lecturaActual: precarga.lecturaActual,
                  }
                : null
            }
            onPrecargaConsumida={() => setPrecarga(null)}
          />
        ) : (
          <History
            refrescar={refreshHistorial}
            onSeleccionar={handleSeleccionarHistorial}
          />
        )}
      </main>

      {/* Tabs flotantes inferiores */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex justify-center px-4 pb-[max(env(safe-area-inset-bottom),12px)]">
        <div className="flex w-full max-w-xs items-center justify-around rounded-full bg-white/90 p-1 shadow-soft ring-1 ring-ink-100 backdrop-blur-md dark:bg-ink-800/90 dark:ring-ink-700">
          <TabBtn
            activa={vista === 'calcular'}
            onClick={() => setVista('calcular')}
            icon={CalcIcon}
            label="Calcular"
          />
          <TabBtn
            activa={vista === 'historial'}
            onClick={() => setVista('historial')}
            icon={HistoryIcon}
            label="Historial"
          />
        </div>
      </nav>
    </div>
  );
}

function TabBtn({
  activa,
  onClick,
  icon: Icon,
  label,
}: {
  activa: boolean;
  onClick: () => void;
  icon: typeof CalcIcon;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        'relative flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-2.5 text-sm font-medium transition active:scale-95',
        activa
          ? 'bg-brand-400 text-ink-900 shadow'
          : 'text-ink-500 dark:text-ink-200',
      ].join(' ')}
      aria-current={activa ? 'page' : undefined}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );
}
