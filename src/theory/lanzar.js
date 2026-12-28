// LOS PASOS PARA PUBLICAR (P4.8, S50 con `tipo: 'lanzar'`), en su orden. `trazo`: su dibujo, en 30 × 30.
export const LANZAR = {
  exportar: { nombre: 'Exportar', hace: 'Sacas el **WAV** de tu programa.', trazo: 'M15 4V18M9 13L15 19L21 13M5 24H25' },
  oir: { nombre: 'Oírla', hace: 'La oyes **entera**, fuera de tu programa.', trazo: 'M6 18V15A9 9 0 0 1 24 15V18M6 18H9V24H6ZM21 18H24V24H21Z' },
  subir: { nombre: 'Subirla', hace: 'Le das el archivo, la portada y la ficha a **tu distribuidora**.', trazo: 'M15 26V11M9 16L15 10L21 16M5 5H25' },
  proponer: { nombre: 'Proponer', hace: 'Les cuentas de ella a quienes arman **las listas**.', trazo: 'M5 12V18H9L20 24V6L9 12ZM24 12V18' },
  sale: { nombre: 'Sale', hace: 'Aparece en las plataformas **para todos**.', trazo: 'M15 4L18 12H26L20 17L22 25L15 20L8 25L10 17L4 12H12Z' },
}
const PASOS = Object.keys(LANZAR)
/** Lo primero que está fuera de su lugar, dicho sin dar el orden completo; null si está bien. */
export function fallaLanzar(orden) {
  const va = (a, b) => orden.indexOf(a) < orden.indexOf(b)
  if (!va('oir', 'subir')) return 'La subes **sin haberla oído**. ¿Y si salió cortada?'
  if (!va('exportar', 'oir')) return '¿Qué archivo estás oyendo, si **todavía no lo sacas**?'
  if (!va('subir', 'proponer')) return 'Para proponerla, la plataforma ya tiene que **tenerla**.'
  if (!va('proponer', 'sale')) return 'Cuando ya salió, es **tarde** para proponerla.'
  return orden.join() === PASOS.join() ? null : 'Una de las cinco **cierra la fila**.'
}
