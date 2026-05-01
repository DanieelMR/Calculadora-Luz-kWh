import type { Preferencias } from './storage';

export type ModoTema = Preferencias['modoOscuro'];

export function aplicarTema(modo: ModoTema): void {
  const root = document.documentElement;
  const prefiereOscuro = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const usarOscuro = modo === 'oscuro' || (modo === 'auto' && prefiereOscuro);

  root.classList.toggle('dark', usarOscuro);
  // Actualiza meta theme-color para coincidir con el modo activo
  const metaTheme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.content = usarOscuro ? '#0b1020' : '#f7f8fb';
  }
}

export function escucharCambiosSistema(callback: () => void): () => void {
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  mq.addEventListener('change', callback);
  return () => mq.removeEventListener('change', callback);
}
