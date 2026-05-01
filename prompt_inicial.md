Desarrolla una aplicación web moderna enfocada en dispositivos móviles que funcione como una **calculadora de consumo y costo de electricidad de CFE (México)**, optimizada para navegadores en iPhone.

### Objetivo

Crear una herramienta simple, precisa y útil que permita a los usuarios calcular su consumo eléctrico real a partir de lecturas del medidor, y estimar su costo con base en tarifas oficiales de CFE vigentes a 2026.

---

### Enfoque de experiencia (CRÍTICO)

La aplicación NO debe centrarse únicamente en ingresar kWh manualmente.

Debe basarse en un flujo realista inspirado en el recibo de CFE:

#### Entradas principales:

* Lectura anterior del medidor
* Lectura actual del medidor
* Días del periodo (opcional o editable)

El sistema debe calcular automáticamente el consumo en kWh.

---

### Cálculos requeridos

1. Consumo real:

   * Diferencia entre lectura actual y anterior

2. Promedio diario:

   * kWh consumidos / días

3. Proyecciones:

   * Estimación de consumo para:

     * Número de días configurable por el usuario
     * Bimestre estándar (~60 días)

4. Costo estimado CFE:

   * Basado en tarifas reales
   * Desglose por bloques (básico, intermedio, excedente)
   * Identificación de tarifa aplicada

---

### Precisión de tarifas (CRÍTICO)

Debes:

* Investigar tarifas oficiales de CFE actualizadas a 2026
* Considerar:

  * Límites de consumo por bloque
  * Subsidios
  * Cambio a tarifa DAC cuando aplique
* Usar únicamente fuentes confiables (CFE u organismos oficiales)
* Estructurar la lógica para fácil mantenimiento

---

### UX/UI

* Diseño mobile-first (iPhone)
* Interfaz moderna, clara y profesional
* Evitar saturación visual
* Flujo corto, sin pasos innecesarios
* Inputs grandes y fáciles de usar

---

### Presentación de resultados

Mostrar en una sola vista clara:

* Consumo total en kWh
* Promedio diario
* Proyección a X días y bimestre
* Costo estimado total
* Desglose por bloques de tarifa

---

### Historial (sin backend)

* Usar almacenamiento local del navegador
* Guardar:

  * Fecha
  * Lecturas
  * Consumo
  * Costo estimado
* Permitir limpiar historial

---

### Despliegue

* Preparar para despliegue en Vercel
* Compatible con hosting estático
* Optimizado en rendimiento

---

### Restricciones técnicas

* Solo frontend
* Sin servicios de pago
* Código limpio y modular

---

### Extras opcionales

* PWA (instalable en iPhone)
* Modo oscuro
* Animaciones sutiles

---

### Importante

La prioridad es la precisión de los cálculos y la claridad de la experiencia. La aplicación debe sentirse práctica, rápida y confiable.
