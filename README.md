# Calculadora Luz CFE

Aplicación web mobile-first para calcular **consumo y costo de electricidad CFE
(México)** a partir de las **lecturas del medidor**, optimizada para iPhone.

## Características

- Entrada realista basada en el recibo CFE: lectura anterior, lectura actual y días del periodo.
- Cálculo automático de consumo, promedio diario, proyección configurable y proyección bimestral.
- Costo estimado con desglose por bloques (básico, intermedio, intermedio bajo/alto, excedente).
- Identificación de la tarifa aplicada (1, 1A–1F, DAC) con detección de verano.
- Alerta de riesgo de reclasificación a tarifa **DAC**.
- Historial local (localStorage) con posibilidad de recuperar y eliminar entradas.
- PWA instalable en iPhone (Safari → Compartir → Añadir a pantalla de inicio).
- Modo claro / oscuro / automático según el sistema.
- Diseño limpio, mobile-first, animaciones sutiles e inputs grandes.

## Stack técnico

- **Vite + React 18 + TypeScript**
- **Tailwind CSS 3** (con tokens de marca y modo oscuro por clase)
- **lucide-react** para iconos
- **vite-plugin-pwa** (Workbox) para soporte offline e instalación
- 100 % frontend, sin backend ni servicios de pago

## Tarifas CFE 2026

Los precios y límites están centralizados en `src/lib/tarifas.ts`. Las cifras
fueron tomadas de las publicaciones tarifarias de CFE/SHCP para el ciclo 2026
(Oficio 349-B-1-070) y de fuentes oficiales replicadas por terceros. Si los
precios cambian (CFE los actualiza mensualmente), basta con editar ese archivo
sin tocar la lógica.

> Importante: el cálculo es **estimado**. CFE aplica además un Factor de Ajuste
> Mensual (1.00311 en 2026), DAP municipal y, en algunos casos, cargos
> regionales DAC; estos no se incluyen aquí porque dependen de variables fuera
> del recibo (mes exacto, municipio, etc.). El IVA (16 %) sí está incluido.

## Cómo ejecutar localmente

```bash
npm install
npm run dev
```

Abre http://localhost:5173 en tu navegador.

## Build de producción

```bash
npm run build
npm run preview
```

El build queda en `dist/`.

## Despliegue en Vercel

El proyecto incluye `vercel.json` ya configurado:

1. Conecta este repositorio en https://vercel.com/new
2. Vercel detectará automáticamente Vite y usará `npm run build` con salida en `dist/`.
3. El SPA estará servido con _rewrite_ de fallback a `/index.html`.

También funciona en cualquier hosting estático (Netlify, GitHub Pages, etc.).

## Estructura

```
src/
  components/      Componentes React (Header, Calculator, Results, History, TariffSelector)
  lib/
    tarifas.ts     Datos de tarifas CFE 2026 (centralizados)
    calculations.ts Lógica de cálculo y formateo
    storage.ts     Persistencia local (historial, preferencias)
    theme.ts       Modo claro/oscuro
  App.tsx          Vista raíz con tabs
  main.tsx         Entry point
  index.css        Estilos base + utilidades Tailwind
public/
  favicon.svg, icon.svg
index.html
vite.config.ts     Vite + PWA
tailwind.config.js
vercel.json        Configuración de despliegue
```

## Licencia

MIT
