import {
  IVA,
  Tarifa,
  Bloque,
  EsquemaTarifario,
  obtenerEsquemaActivo,
} from './tarifas';

export type DesgloseBloque = {
  id: Bloque['id'];
  nombre: string;
  kwh: number;
  precio: number;
  subtotal: number;
};

export type ResultadoCalculo = {
  /** kWh sobre los que se calcula */
  consumoKwh: number;
  /** Tarifa aplicada */
  tarifaId: Tarifa['id'];
  tarifaNombre: string;
  esVerano: boolean;
  /** Desglose por bloque (siempre incluye básico, intermedio y excedente, aunque sean 0) */
  desglose: DesgloseBloque[];
  /** Subtotal antes de IVA */
  subtotalEnergia: number;
  /** Cargo fijo (DAC) */
  cargoFijo: number;
  /** IVA 16 % */
  iva: number;
  /** Total a pagar (MXN) */
  costoTotal: number;
  /** Precio efectivo MXN/kWh */
  precioEfectivo: number;
};

export type ParametrosCalculo = {
  consumoKwh: number;
  tarifa: Tarifa;
  fechaCierre?: Date;
};

/**
 * Reparte el consumo en los bloques del esquema tarifario, asumiendo un
 * periodo bimestral (60 días) — que es como CFE factura.
 *
 * Devuelve SIEMPRE las tres filas (básico, intermedio, excedente) aunque
 * algunas sean 0, para que la tabla siempre tenga la misma estructura.
 */
export function calcularDesglose(
  consumoKwh: number,
  esquema: EsquemaTarifario
): DesgloseBloque[] {
  // Límites bimestrales: límite_mensual × 2
  const factor = 60 / 30;
  let restante = Math.max(consumoKwh, 0);
  let limiteAnterior = 0;

  return esquema.bloques.map((bloque) => {
    const limiteAjustado =
      bloque.limiteMensual === Infinity
        ? Infinity
        : bloque.limiteMensual * factor;

    const tope = limiteAjustado - limiteAnterior;
    const kwhBloque = Math.min(Math.max(restante, 0), tope);

    const fila: DesgloseBloque = {
      id: bloque.id,
      nombre: bloque.nombre,
      kwh: round(kwhBloque, 2),
      precio: bloque.precio,
      subtotal: round(kwhBloque * bloque.precio, 2),
    };

    restante -= kwhBloque;
    limiteAnterior = limiteAjustado;
    return fila;
  });
}

/**
 * Calcula el costo CFE de un consumo dado en kWh.
 */
export function calcular({
  consumoKwh,
  tarifa,
  fechaCierre = new Date(),
}: ParametrosCalculo): ResultadoCalculo {
  const consumo = Math.max(consumoKwh, 0);

  const esquema = obtenerEsquemaActivo(tarifa, fechaCierre);
  const enVerano = !!tarifa.mesesVerano?.includes(fechaCierre.getMonth() + 1);

  const desglose = calcularDesglose(consumo, esquema);
  const subtotalEnergia = desglose.reduce((acc, b) => acc + b.subtotal, 0);

  const cargoFijo = round(esquema.cargoFijoBimestral ?? 0, 2);
  const baseImponible = subtotalEnergia + cargoFijo;
  const iva = round(baseImponible * IVA, 2);
  const costoTotal = round(baseImponible + iva, 2);
  const precioEfectivo = consumo > 0 ? costoTotal / consumo : 0;

  return {
    consumoKwh: round(consumo, 2),
    tarifaId: tarifa.id,
    tarifaNombre: tarifa.nombre,
    esVerano: enVerano,
    desglose,
    subtotalEnergia: round(subtotalEnergia, 2),
    cargoFijo,
    iva,
    costoTotal,
    precioEfectivo: round(precioEfectivo, 3),
  };
}

/* -------------------------------------------------------------------------- */
/*  Utilidades                                                                 */
/* -------------------------------------------------------------------------- */

function round(value: number, decimals = 2): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function formatoMoneda(valor: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    maximumFractionDigits: 2,
  }).format(valor);
}

export function formatoKwh(valor: number): string {
  return `${new Intl.NumberFormat('es-MX', {
    maximumFractionDigits: 2,
  }).format(valor)} kWh`;
}

export function formatoNumero(valor: number, decimales = 2): string {
  return new Intl.NumberFormat('es-MX', {
    maximumFractionDigits: decimales,
    minimumFractionDigits: 0,
  }).format(valor);
}

export function formatoPrecio(valor: number): string {
  // Para columna "Precio": muestra hasta 3 decimales como en el recibo CFE
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  }).format(valor);
}
