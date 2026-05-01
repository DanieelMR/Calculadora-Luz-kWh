import type { ResultadoCalculo } from './calculations';
import type { TarifaId } from './tarifas';

const KEY_HISTORIAL = 'calc-cfe.historial.v1';
const KEY_PREFERENCIAS = 'calc-cfe.preferencias.v1';

export type EntradaHistorial = {
  id: string;
  fecha: string; // ISO
  lecturaAnterior: number;
  lecturaActual: number;
  tarifaId: TarifaId;
  resultado: ResultadoCalculo;
};

export type Preferencias = {
  tarifaId: TarifaId;
  modoOscuro: 'auto' | 'claro' | 'oscuro';
};

const PREF_DEFAULT: Preferencias = {
  tarifaId: '1',
  modoOscuro: 'auto',
};

/* -------------------------------- HISTORIAL -------------------------------- */

export function leerHistorial(): EntradaHistorial[] {
  try {
    const raw = localStorage.getItem(KEY_HISTORIAL);
    if (!raw) return [];
    const data = JSON.parse(raw) as EntradaHistorial[];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function guardarEnHistorial(entrada: EntradaHistorial): void {
  const actual = leerHistorial();
  const nuevo = [entrada, ...actual].slice(0, 50); // máx. 50 entradas
  localStorage.setItem(KEY_HISTORIAL, JSON.stringify(nuevo));
}

export function eliminarEntrada(id: string): void {
  const actual = leerHistorial();
  localStorage.setItem(
    KEY_HISTORIAL,
    JSON.stringify(actual.filter((e) => e.id !== id))
  );
}

export function limpiarHistorial(): void {
  localStorage.removeItem(KEY_HISTORIAL);
}

/* ------------------------------- PREFERENCIAS ------------------------------ */

export function leerPreferencias(): Preferencias {
  try {
    const raw = localStorage.getItem(KEY_PREFERENCIAS);
    if (!raw) return PREF_DEFAULT;
    const data = JSON.parse(raw) as Partial<Preferencias>;
    return { ...PREF_DEFAULT, ...data };
  } catch {
    return PREF_DEFAULT;
  }
}

export function guardarPreferencias(prefs: Partial<Preferencias>): void {
  const actual = leerPreferencias();
  const nuevo = { ...actual, ...prefs };
  localStorage.setItem(KEY_PREFERENCIAS, JSON.stringify(nuevo));
}

/* ---------------------------------- UTIL ---------------------------------- */

export function nuevoId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
