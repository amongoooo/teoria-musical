// CATÁLOGO DE LECCIONES (fase 2 del rediseño; lista aprobada: https://claude.ai/artifact/65ewQGjSXnwndMBxAM259H).
// La lección es la pieza: aquí van sus ÁREAS (la principal primero; ids de src/content/areas.js), su NIVEL y lo que
// REQUIERE (ids de lecciones). Módulos, tramos, rutas y el Curso completo solo la citan.
//
// Reglas de `requiere`:
//  - Solo los prerrequisitos DIRECTOS: si 4.3 pide 3.3 y 3.3 pide 3.1, 4.3 no repite 3.1.
//  - Son SUAVES: fuera de las rutas y del curso la lección se abre igual, pero antes del primer paso avisa «Antes te
//    conviene» con las que falten (pages/Leccion.jsx → AntesTeConviene). En rutas, curso y modo administrador no avisa.
//  - Nunca uno que llegue DESPUÉS de su lección en una ruta o en el curso (lo comprueba docs/pruebas/prerrequisitos.mjs).
// Niveles: 'principiante' · 'intermedio' · 'avanzado' (este, para los módulos 7–9).
// Lección nueva = una línea aquí (la prueba falla si falta).

export const NIVELES = ['principiante', 'intermedio', 'avanzado']
export const NOMBRE_NIVEL = { principiante: 'Principiante', intermedio: 'Intermedio', avanzado: 'Avanzado' }

const l = (areas, nivel, requiere = []) => ({ areas, nivel, requiere })

export const CATALOGO = {
  // Módulo 1 · Sonido, notas y teclado
  '1.1': l(['melodia', 'produccion'], 'principiante'),
  '1.2': l(['melodia'], 'principiante', ['1.1']),
  '1.3': l(['melodia'], 'principiante', ['1.2']),
  '1.4': l(['melodia', 'produccion'], 'principiante', ['1.3']),
  // Módulo 2 · Ritmo y groove (2.1 explica su propia rejilla de batería: no pide 1.4)
  '2.1': l(['ritmo'], 'principiante'),
  '2.2': l(['ritmo'], 'principiante', ['2.1']),
  '2.3': l(['ritmo'], 'principiante', ['2.2']),
  '2.4': l(['ritmo'], 'intermedio', ['2.3']),
  '2.5': l(['ritmo', 'produccion'], 'intermedio', ['2.3']),
  // Módulo 3 · Intervalos y escalas
  '3.1': l(['melodia'], 'principiante', ['1.3']),
  '3.2': l(['melodia', 'armonia'], 'principiante', ['3.1']),
  '3.3': l(['melodia'], 'principiante', ['3.1']),
  '3.4': l(['melodia', 'armonia'], 'principiante', ['3.3']),
  '3.5': l(['melodia', 'armonia'], 'intermedio', ['3.2', '3.4']),
  '3.6': l(['melodia'], 'intermedio', ['3.4']),
  '3.7': l(['melodia', 'armonia'], 'intermedio', ['3.5']),
  // Módulo 4 · Acordes
  '4.1': l(['armonia'], 'principiante', ['3.2']),
  '4.2': l(['armonia'], 'principiante', ['4.1']),
  '4.3': l(['armonia'], 'intermedio', ['3.3', '4.1']),
  '4.4': l(['armonia'], 'intermedio', ['4.1']),
  '4.5': l(['armonia', 'produccion'], 'intermedio', ['4.3', '4.4']),
  // Módulo 5 · Armonía funcional y progresiones (plan: https://claude.ai/artifact/HjTYcwyL4xszUxAwx2gJBL)
  '5.1': l(['armonia'], 'intermedio', ['4.3']),
  '5.2': l(['armonia'], 'intermedio', ['5.1', '4.4']),
  '5.3': l(['armonia'], 'intermedio', ['5.2']),
  '5.4': l(['armonia', 'produccion'], 'intermedio', ['5.1']),
  '5.5': l(['armonia'], 'intermedio', ['5.3', '5.4']),
  '5.6': l(['armonia', 'ritmo', 'produccion'], 'intermedio', ['5.4', '2.2']),
  '5.7': l(['armonia'], 'intermedio', ['5.3', '5.5', '5.6']),
  // Producción 1 · Beats en FL Studio (propuesta aprobada: https://claude.ai/artifact/EqP6ik7JikQGsfGUnek2uT)
  '12.1': l(['produccion', 'ritmo'], 'principiante', ['2.2']),
  '12.2': l(['produccion', 'ritmo'], 'principiante', ['12.1', '2.4']),
  '12.3': l(['produccion', 'ritmo'], 'principiante', ['12.2']),
  '12.4': l(['produccion', 'armonia'], 'principiante', ['12.3', '5.4']),
  // Producción 2 · Efectos (módulo 14): la P2.1 no pide nada (se puede empezar por aquí)
  '14.1': l(['produccion'], 'principiante'),
  '14.2': l(['produccion'], 'principiante', ['14.1']),
  '14.3': l(['produccion'], 'principiante', ['14.2']),
  // La compresión no necesita EQ: con la P2.1 basta (propuesta aprobada: https://claude.ai/artifact/2kZjWm26vk26pdXFeQPACG)
  '14.4': l(['produccion'], 'principiante', ['14.1']),
  '14.5': l(['produccion'], 'intermedio', ['14.4']),
  '14.6': l(['produccion'], 'intermedio', ['14.4']),
  '14.7': l(['produccion'], 'intermedio', ['14.1', '14.2']),
  '14.8': l(['produccion'], 'intermedio', ['14.1', '14.2']),
  '14.9': l(['produccion'], 'intermedio', ['14.1', '14.2']),
  '14.10': l(['produccion'], 'intermedio', ['14.4']),
  '14.11': l(['produccion'], 'intermedio', ['14.2', '14.8']),
  // Producción 3 «Sound design»
  '13.1': l(['produccion'], 'intermedio', ['1.1', '14.9']),
  '13.2': l(['produccion'], 'intermedio', ['13.1']),
  '13.3': l(['produccion'], 'intermedio', ['13.1', '14.2']),
  '13.4': l(['produccion'], 'intermedio', ['13.3', '14.6']),
  '13.5': l(['produccion'], 'intermedio', ['13.3', '13.4']),
  '13.6': l(['produccion'], 'intermedio', ['13.5']),
  '13.7': l(['produccion'], 'intermedio', ['13.6']),
  '13.8': l(['produccion'], 'intermedio', ['13.6']),
  '13.9': l(['produccion'], 'intermedio', ['12.4', '14.9', '13.5']),
  '13.10': l(['produccion'], 'intermedio', ['13.4', '13.6', '13.9']),
  '13.11': l(['produccion'], 'intermedio', ['12.1', '13.4']),
  '13.12': l(['produccion'], 'intermedio', ['3.1', '13.11']),
  '13.13': l(['produccion'], 'intermedio', ['13.10', '14.7']),
  // Producción 4 «Mezcla y máster»
  '15.1': l(['produccion'], 'intermedio', ['14.1', '14.3']),
  '15.2': l(['produccion'], 'intermedio', ['15.1', '14.5', '14.7']),
  '15.3': l(['produccion'], 'intermedio', ['15.2', '14.6', '14.3']),
  '15.4': l(['produccion'], 'intermedio', ['15.3', '14.6', '14.10', '14.7']),
  '15.5': l(['produccion'], 'intermedio', ['15.1', '13.2']),
  '15.6': l(['produccion'], 'intermedio', ['15.1', '14.2']),
  '15.7': l(['produccion'], 'intermedio', ['14.4', '15.6']),
  '15.8': l(['produccion'], 'intermedio', ['15.7']),
  // Módulo 10: «De la teoría a la canción» (Producción 5)
  '10.1': l(['produccion'], 'intermedio', ['2.2', '12.1']),
  '10.2': l(['produccion'], 'intermedio', ['10.1', '5.2']),
  '10.3': l(['produccion'], 'intermedio', ['10.1', '12.1']),
  '10.4': l(['produccion'], 'intermedio', ['3.4', '13.13']),
  '6.1': l(['melodia', 'armonia'], 'intermedio', ['4.3', '2.2']),
  '6.2': l(['melodia'], 'intermedio', ['6.1', '3.2']),
  '6.3': l(['melodia'], 'intermedio', ['6.1', '6.2']),
  '6.4': l(['melodia'], 'intermedio', ['6.3', '5.3']),
  '6.5': l(['melodia'], 'intermedio', ['6.3', '6.4']),
  '7.1': l(['armonia'], 'intermedio', ['5.5', '6.1']),
  '7.2': l(['armonia'], 'intermedio', ['7.1']),
  '7.3': l(['armonia'], 'intermedio', ['7.2']),
  '7.4': l(['armonia'], 'intermedio', ['7.1', '6.2']),
  '7.5': l(['armonia'], 'intermedio', ['7.2', '5.1']),
  '8.1': l(['armonia'], 'intermedio', ['3.4', '3.5']),
  '8.2': l(['armonia', 'melodia'], 'intermedio', ['8.1', '6.1']),
  '8.3': l(['armonia'], 'intermedio', ['8.2', '5.1']),
  '8.4': l(['armonia'], 'intermedio', ['8.3', '5.3']),
  '8.5': l(['armonia', 'melodia'], 'intermedio', ['8.2', '6.3']),
  '9.1': l(['armonia'], 'avanzado', ['8.3', '5.2']),
  '9.2': l(['armonia'], 'avanzado', ['9.1', '7.4']),
  '9.3': l(['armonia'], 'avanzado', ['9.1', '7.1']),
  '9.4': l(['armonia'], 'avanzado', ['8.3', '9.1']),
  '10.5': l(['produccion'], 'intermedio', ['10.2', '10.3', '10.4']),
  // Ruta de letras
  L1: l(['letras'], 'principiante'),
  L2: l(['letras'], 'principiante', ['L1']),
  L3: l(['letras'], 'principiante', ['L1']),
  L4: l(['letras'], 'intermedio', ['L1', 'L3']),
  L5: l(['letras', 'ritmo'], 'intermedio', ['2.2', 'L3']),
}

/** Lo que el catálogo sabe de una lección: { areas, nivel, requiere } (o null). */
export const infoLeccion = (id) => CATALOGO[id] ?? null
