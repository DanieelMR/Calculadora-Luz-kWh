/**
 * Tarifas eléctricas residenciales CFE 2026
 *
 * Fuente referencial: Acuerdos tarifarios CFE / SHCP, Oficio 349-B-1-070 (2026)
 * Notas:
 *  - Los precios son por kWh y NO incluyen IVA (16%) ni DAP (alumbrado público).
 *  - Los límites de los bloques son MENSUALES; la calculadora los prorratea
 *    al periodo real (días entre lecturas) usando: límite × (días / 30).
 *  - CFE clasifica al usuario en una sola tarifa según la temperatura media
 *    mínima del verano de su localidad.
 *  - DAC (Doméstica de Alto Consumo) no recibe subsidio y aplica un cargo
 *    fijo mensual y un costo por kWh por región.
 *  - Para tarifas 1A-1F existen rangos diferenciados en verano y fuera de
 *    verano. La función `obtenerTarifaActiva` decide cuál aplicar según mes.
 *
 * Si las tarifas oficiales cambian, basta con actualizar este archivo: la
 * lógica de cálculo se mantiene intacta.
 */

export type Bloque = {
  /** Identificador interno del bloque */
  id: 'basico' | 'intermedio' | 'intermedio_bajo' | 'intermedio_alto' | 'excedente';
  /** Nombre legible mostrado al usuario */
  nombre: string;
  /** Límite superior (kWh mensual) que cubre este bloque. `Infinity` para el último */
  limiteMensual: number;
  /** Precio en MXN por kWh, sin IVA */
  precio: number;
};

export type EsquemaTarifario = {
  bloques: Bloque[];
  /** Cargo fijo bimestral en MXN (sin IVA), si aplica */
  cargoFijoBimestral?: number;
};

export type Tarifa = {
  id: TarifaId;
  nombre: string;
  descripcion: string;
  /** Temperatura media mínima de verano que clasifica esta tarifa */
  temperatura?: string;
  /** Meses (1-12) considerados verano para esta tarifa. Si no hay, no hay distinción */
  mesesVerano?: number[];
  esquemaVerano?: EsquemaTarifario;
  esquemaFueraVerano: EsquemaTarifario;
  /** Límite de consumo mensual promedio (kWh) que dispara reclasificación a DAC */
  limiteDAC: number;
  /** Es la tarifa DAC */
  esDAC?: boolean;
};

export type TarifaId =
  | '1'
  | '1A'
  | '1B'
  | '1C'
  | '1D'
  | '1E'
  | '1F'
  | 'DAC';

/* -------------------------------------------------------------------------- */
/*  TARIFAS SUBSIDIADAS                                                       */
/* -------------------------------------------------------------------------- */

/** Esquema de fuera de verano común a 1, 1A, 1B (mismos límites/precios) */
const ESQUEMA_BASE_FRIO: EsquemaTarifario = {
  bloques: [
    { id: 'basico', nombre: 'Básico', limiteMensual: 75, precio: 0.956 },
    { id: 'intermedio', nombre: 'Intermedio', limiteMensual: 140, precio: 1.161 },
    { id: 'excedente', nombre: 'Excedente', limiteMensual: Infinity, precio: 3.395 },
  ],
};

const MESES_VERANO_ESTANDAR = [5, 6, 7, 8, 9, 10]; // mayo–octubre
const MESES_VERANO_EXTENDIDO = [4, 5, 6, 7, 8, 9, 10]; // abril–octubre (1E, 1F)

export const TARIFAS: Tarifa[] = [
  {
    id: '1',
    nombre: 'Tarifa 1',
    descripcion: 'Clima templado (CDMX, Toluca, Puebla, Querétaro, Guanajuato, etc.)',
    temperatura: 'Menor a 25 °C en verano',
    esquemaFueraVerano: ESQUEMA_BASE_FRIO,
    limiteDAC: 250,
  },
  {
    id: '1A',
    nombre: 'Tarifa 1A',
    descripcion: 'Zonas con temperatura media mínima de 25 °C en verano',
    temperatura: '≥ 25 °C en verano',
    mesesVerano: MESES_VERANO_ESTANDAR,
    esquemaVerano: {
      bloques: [
        { id: 'basico', nombre: 'Básico', limiteMensual: 100, precio: 0.860 },
        { id: 'intermedio', nombre: 'Intermedio', limiteMensual: 150, precio: 1.045 },
        { id: 'excedente', nombre: 'Excedente', limiteMensual: Infinity, precio: 3.395 },
      ],
    },
    esquemaFueraVerano: ESQUEMA_BASE_FRIO,
    limiteDAC: 300,
  },
  {
    id: '1B',
    nombre: 'Tarifa 1B',
    descripcion: 'Zonas con temperatura media mínima de 28 °C en verano',
    temperatura: '≥ 28 °C en verano',
    mesesVerano: MESES_VERANO_ESTANDAR,
    esquemaVerano: {
      bloques: [
        { id: 'basico', nombre: 'Básico', limiteMensual: 125, precio: 0.802 },
        { id: 'intermedio', nombre: 'Intermedio', limiteMensual: 225, precio: 0.969 },
        { id: 'excedente', nombre: 'Excedente', limiteMensual: Infinity, precio: 3.395 },
      ],
    },
    esquemaFueraVerano: ESQUEMA_BASE_FRIO,
    limiteDAC: 400,
  },
  {
    id: '1C',
    nombre: 'Tarifa 1C',
    descripcion: 'Culiacán, Mazatlán, Colima, Tampico, Veracruz costero',
    temperatura: '≥ 30 °C en verano',
    mesesVerano: MESES_VERANO_ESTANDAR,
    esquemaVerano: {
      bloques: [
        { id: 'basico', nombre: 'Básico', limiteMensual: 150, precio: 0.802 },
        { id: 'intermedio_bajo', nombre: 'Intermedio bajo', limiteMensual: 300, precio: 0.969 },
        { id: 'intermedio_alto', nombre: 'Intermedio alto', limiteMensual: 450, precio: 1.952 },
        { id: 'excedente', nombre: 'Excedente', limiteMensual: Infinity, precio: 3.395 },
      ],
    },
    esquemaFueraVerano: ESQUEMA_BASE_FRIO,
    limiteDAC: 850,
  },
  {
    id: '1D',
    nombre: 'Tarifa 1D',
    descripcion: 'Hermosillo, Guaymas, Los Mochis, Reynosa, Matamoros',
    temperatura: '≥ 31 °C en verano',
    mesesVerano: MESES_VERANO_ESTANDAR,
    esquemaVerano: {
      bloques: [
        { id: 'basico', nombre: 'Básico', limiteMensual: 175, precio: 0.802 },
        { id: 'intermedio_bajo', nombre: 'Intermedio bajo', limiteMensual: 400, precio: 0.969 },
        { id: 'intermedio_alto', nombre: 'Intermedio alto', limiteMensual: 600, precio: 1.952 },
        { id: 'excedente', nombre: 'Excedente', limiteMensual: Infinity, precio: 3.395 },
      ],
    },
    esquemaFueraVerano: ESQUEMA_BASE_FRIO,
    limiteDAC: 1000,
  },
  {
    id: '1E',
    nombre: 'Tarifa 1E',
    descripcion: 'Mexicali, San Luis Río Colorado, zonas de Sonora',
    temperatura: '≥ 32 °C en verano',
    mesesVerano: MESES_VERANO_EXTENDIDO,
    esquemaVerano: {
      bloques: [
        { id: 'basico', nombre: 'Básico', limiteMensual: 300, precio: 0.746 },
        { id: 'intermedio_bajo', nombre: 'Intermedio bajo', limiteMensual: 750, precio: 0.900 },
        { id: 'intermedio_alto', nombre: 'Intermedio alto', limiteMensual: 900, precio: 2.340 },
        { id: 'excedente', nombre: 'Excedente', limiteMensual: Infinity, precio: 3.395 },
      ],
    },
    esquemaFueraVerano: {
      bloques: [
        { id: 'basico', nombre: 'Básico', limiteMensual: 75, precio: 0.956 },
        { id: 'intermedio', nombre: 'Intermedio', limiteMensual: 200, precio: 1.161 },
        { id: 'excedente', nombre: 'Excedente', limiteMensual: Infinity, precio: 3.395 },
      ],
    },
    limiteDAC: 2000,
  },
  {
    id: '1F',
    nombre: 'Tarifa 1F',
    descripcion: 'La Paz, Cabos, zonas extremas de Baja California Sur y Sonora',
    temperatura: '≥ 33 °C en verano',
    mesesVerano: MESES_VERANO_EXTENDIDO,
    esquemaVerano: {
      bloques: [
        { id: 'basico', nombre: 'Básico', limiteMensual: 300, precio: 0.689 },
        { id: 'intermedio_bajo', nombre: 'Intermedio bajo', limiteMensual: 1200, precio: 0.870 },
        { id: 'intermedio_alto', nombre: 'Intermedio alto', limiteMensual: 2500, precio: 2.962 },
        { id: 'excedente', nombre: 'Excedente', limiteMensual: Infinity, precio: 3.395 },
      ],
    },
    esquemaFueraVerano: {
      bloques: [
        { id: 'basico', nombre: 'Básico', limiteMensual: 75, precio: 0.956 },
        { id: 'intermedio', nombre: 'Intermedio', limiteMensual: 200, precio: 1.161 },
        { id: 'excedente', nombre: 'Excedente', limiteMensual: Infinity, precio: 3.395 },
      ],
    },
    limiteDAC: 2500,
  },
  /* ------------------------------ DAC ------------------------------------ */
  {
    id: 'DAC',
    nombre: 'Tarifa DAC',
    descripcion: 'Doméstica de Alto Consumo (sin subsidio)',
    esDAC: true,
    esquemaFueraVerano: {
      cargoFijoBimestral: 142.41 * 2, // CFE publica $142.41 mensual; bimestral ≈ 284.82
      bloques: [
        // Para DAC se cobra un único precio por kWh (varía por región).
        // Usamos región Central como referencia: $6.180/kWh (2026)
        { id: 'excedente', nombre: 'Energía DAC', limiteMensual: Infinity, precio: 6.180 },
      ],
    },
    limiteDAC: 0,
  },
];

/* -------------------------------------------------------------------------- */
/*  Tasa IVA aplicable a tarifas residenciales                                */
/* -------------------------------------------------------------------------- */
export const IVA = 0.16;

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                    */
/* -------------------------------------------------------------------------- */

export function obtenerTarifa(id: TarifaId): Tarifa {
  const tarifa = TARIFAS.find((t) => t.id === id);
  if (!tarifa) throw new Error(`Tarifa desconocida: ${id}`);
  return tarifa;
}

/**
 * Determina si una fecha de cierre cae en temporada de verano para la tarifa.
 * Se considera "verano" si el mes de cierre del periodo está en `mesesVerano`.
 */
export function esVerano(tarifa: Tarifa, fechaCierre: Date = new Date()): boolean {
  if (!tarifa.mesesVerano) return false;
  const mes = fechaCierre.getMonth() + 1;
  return tarifa.mesesVerano.includes(mes);
}

/**
 * Devuelve el esquema tarifario aplicable (verano o fuera de verano).
 */
export function obtenerEsquemaActivo(
  tarifa: Tarifa,
  fechaCierre: Date = new Date()
): EsquemaTarifario {
  if (esVerano(tarifa, fechaCierre) && tarifa.esquemaVerano) {
    return tarifa.esquemaVerano;
  }
  return tarifa.esquemaFueraVerano;
}
