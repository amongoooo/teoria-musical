// Navegación mínima por hash (#/, #/aprender, #/aprender/rutas, #/aprender/modulos, #/aprender/apuntes, #/apuntes/3.4, #/repasar(/3.4), #/entrenar(/ritmo|/letras) (= #/practicar), #/herramientas, #/configuracion, #/modulo/1, #/curso/bloque/2, #/leccion/1.1, #/leccion/1.1/reto, #/oido/intervalos, #/ritmo/seguir,
// #/letras/vocabulario/repaso).
// El hash funciona en GitHub Pages sin configurar nada (no hay 404 al recargar).
import { useEffect, useState } from 'react'

function parse(hash) {
  const partes = hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  if (partes[0] === 'modulo' && partes[1]) return { pagina: 'modulo', id: partes[1] }
  if (partes[0] === 'leccion' && partes[1]) return { pagina: 'leccion', id: partes[1], reto: partes[2] === 'reto', guiada: partes[2] === 'guiada' }
  if (partes[0] === 'importar') return { pagina: 'importar', id: partes[1] ?? '' }
  // El código de tu camino de otro dispositivo (Configuración › Tu progreso): lo que abre y «Abrir».
  if (partes[0] === 'camino') return { pagina: 'camino', id: decodeURIComponent(partes[1] ?? '') }
  if (partes[0] === 'oido') return { pagina: 'oido', id: partes[1] ?? null }
  if (partes[0] === 'ritmo') return { pagina: 'ritmo', id: partes[1] ?? null }
  if (partes[0] === 'letras' && partes[1] === 'vocabulario') return { pagina: 'vocabulario', id: partes[2] ?? null }
  if (partes[0] === 'circulo') return { pagina: 'circulo' }
  if (partes[0] === 'rueda') return { pagina: 'rueda' }
  // Tu jarrón; #/jarron/nuevo = con la hoja para anotar un beat ya abierta (el + de Inicio).
  if (partes[0] === 'jarron') return { pagina: 'jarron', id: partes[1] === 'nuevo' ? 'nuevo' : null }
  // El bingo de tu año (propósitos de beats), junto a Tu jarrón.
  if (partes[0] === 'bingo') return { pagina: 'bingo' }
  if (partes[0] === 'piano') return { pagina: 'piano' }
  // #/caja/amen = la Caja con un break de la Historia de la música (theory/rack.js → BREAKS).
  if (partes[0] === 'sintetizador') return { pagina: 'sintetizador' }
  if (partes[0] === 'cortadora') return { pagina: 'cortadora' }
  if (partes[0] === 'caja') return { pagina: 'caja', id: partes[1] ?? null }
  // Laboratorio de Gigantes (herramienta): #/gigantes(/artistas|comparar/A/B|generos|cancion/ID|artista/ID|genero/ID).
  // Historia de la música (herramienta): el árbol de los géneros de 1600 a hoy.
  // #/historia/avance = «Mi avance» (el mapa compacto con lo que estudiaste).
  if (partes[0] === 'historia') return { pagina: 'historia', id: partes[1] === 'avance' ? 'avance' : null }
  if (partes[0] === 'gigantes') return { pagina: 'gigantes', id: partes.slice(1).join('/') || null }
  // Árbol de géneros (Entrenar › Ritmo): #/generos y sus pruebas #/generos/rock/reconoce | programa.
  if (partes[0] === 'generos') return { pagina: 'generos', id: partes[1] ? partes.slice(1, 3).join('/') : null }
  if (partes[0] === 'ruta' && partes[1]) return { pagina: 'ruta', id: partes[1] }
  // El Curso completo vive en la pestaña Aprender; aparte, solo sus bloques (#/curso, el de antes, abre esa pestaña).
  if (partes[0] === 'curso') return partes[1] === 'bloque' && partes[2] ? { pagina: 'curso', id: partes[2] } : { pagina: 'aprender', id: null }
  if (partes[0] === 'prueba' && partes[1]) return { pagina: 'prueba', id: partes.slice(1).join('/') }
  if (partes[0] === 'letras') return { pagina: 'letras', id: partes[1] ?? null }
  // Las pestañas: Inicio · Aprender [Curso | Rutas | Módulos] · Entrenar [Oído | Ritmo | Letras] · Herramientas · Configuración.
  // (El viejo #/aprender/biblioteca abre Módulos.)
  if (partes[0] === 'aprender') return { pagina: 'aprender', id: partes[1] === 'biblioteca' ? 'modulos' : ['rutas', 'modulos', 'apuntes'].includes(partes[1]) ? partes[1] : null }
  // Los apuntes de una lección (Aprender › Apuntes): #/apuntes/3.4.
  if (partes[0] === 'apuntes' && partes[1]) return { pagina: 'apuntes', id: partes[1] }
  // El repaso de Apuntes (preguntas hermanas de las que tienen bandera): #/repasar (todas) o #/repasar/3.4.
  if (partes[0] === 'repasar') return { pagina: 'repasar', id: partes[1] ?? null }
  // Entrenar (antes «Practicar»; #/practicar sigue sirviendo): #/entrenar/oido | ritmo | letras.
  if (partes[0] === 'practicar' || partes[0] === 'entrenar') return { pagina: 'practicar', id: ['oido', 'ritmo', 'letras'].includes(partes[1]) ? partes[1] : null }
  if (partes[0] === 'herramientas') return { pagina: 'herramientas' }
  if (partes[0] === 'configuracion') return { pagina: 'configuracion' }
  return { pagina: 'inicio' }
}

export function useRuta() {
  const [ruta, setRuta] = useState(() => parse(window.location.hash))
  useEffect(() => {
    const onChange = () => {
      const nueva = parse(window.location.hash)
      // El origen de una lección solo vale mientras se va de la Biblioteca a ella (o a sus prerrequisitos).
      if (nueva.pagina !== 'leccion' && nueva.pagina !== 'aprender' && nueva.pagina !== 'prueba') origenLeccion = null
      setRuta(nueva)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return ruta
}

export const rutas = {
  inicio: () => '#/',
  /** Pestaña Aprender: Curso completo (sin vista), 'rutas', 'modulos' o 'apuntes'. */
  aprender: (vista) => (vista ? `#/aprender/${vista}` : '#/aprender'),
  /** Pestaña Entrenar: 'oido' (sin vista), 'ritmo' o 'letras'. */
  practicar: (vista) => (vista && vista !== 'oido' ? `#/entrenar/${vista}` : '#/entrenar'),
  herramientas: () => '#/herramientas',
  /** Pestaña Configuración: las Opciones como página. */
  configuracion: () => '#/configuracion',
  modulo: (numero) => `#/modulo/${numero}`,
  /** Los apuntes de una lección: lo que aprendiste, sus explicaciones y sus banderas (pages/Apuntes.jsx). */
  apuntes: (id) => `#/apuntes/${id}`,
  /** Repasar lo marcado (pages/Repasar.jsx): todas las banderas o las de una lección. */
  repasar: (id) => (id ? `#/repasar/${id}` : '#/repasar'),
  leccion: (id) => `#/leccion/${id}`,
  /** La lección abierta desde una ruta o el Curso completo: el orden ya lo marca el camino, así que no avisa
   *  «Antes te conviene» (prerrequisitos suaves de content/catalogo.js). */
  leccionGuiada: (id) => `#/leccion/${id}/guiada`,
  /** Abre la lección directamente en su reto de FL Studio (al terminar vuelve al módulo). */
  reto: (id) => `#/leccion/${id}/reto`,
  /** Explorador del círculo de quintas. */
  circulo: () => '#/circulo',
  /** Rueda de acordes: el disco que se gira (siempre abierta). */
  rueda: () => '#/rueda',
  /** Tu jarrón: un puñito de arena por beat; con `nuevo`, abre la hoja para anotarlo. */
  jarron: (nuevo) => (nuevo ? '#/jarron/nuevo' : '#/jarron'),
  /** Bingo del año: 24 propósitos de beats (pages/Bingo.jsx). */
  bingo: () => '#/bingo',
  /** Piano libre (antes estaba al final de Inicio). */
  piano: () => '#/piano',
  /** Caja de ritmos: el Channel rack libre (se abre con la P1.1); con id, abre un break de la Historia (BREAKS). */
  sintetizador: () => '#/sintetizador',
  /** Cortadora: cortar una grabación y tocar sus pedazos (se abre con la P3.11). */
  cortadora: () => '#/cortadora',
  caja: (id) => (id ? `#/caja/${id}` : '#/caja'),
  /** Laboratorio de Gigantes: qué hace grandes a artistas y canciones (pages/Gigantes.jsx; sus subrutas, `hrefGigantes`). */
  gigantes: () => '#/gigantes',
  /** Historia de la música: el árbol de los géneros de 1600 a hoy (pages/Historia.jsx). */
  historia: () => '#/historia',
  /** «Mi avance» de la Historia: los géneros que estudiaste y la línea «Estudiaste hasta…» (pages/HistoriaAvance.jsx). */
  historiaAvance: () => '#/historia/avance',
  /** Árbol de géneros (Entrenar › Ritmo; se abre con la P1.2); con id y prueba, una de sus pruebas. */
  generos: (id, prueba) => (id ? `#/generos/${id}/${prueba}` : '#/generos'),
  /** Una ruta de curso (se ve igual que un módulo). */
  ruta: (id) => `#/ruta/${id}`,
  /** Curso completo (las rutas a la par, en bloques agrupados en etapas): la pestaña Aprender › Curso; y un bloque abierto como camino de islas. */
  curso: () => '#/aprender',
  bloque: (n) => `#/curso/bloque/${n}`,
  /** Prueba rápida «¿Ya lo sabes?»: 'modulo/3', 'ruta/acordes/triadas' o 'leccion/4.1' (lo que pide; content/pruebas/). */
  prueba: (id) => `#/prueba/${id}`,
  importar: (codigo) => `#/importar/${codigo}`,
  /** Abrir el código de tu camino de otro dispositivo (progress/codigoCamino.js). */
  camino: (codigo) => `#/camino/${codigo}`,
  oido: (modo) => (modo ? `#/oido/${modo}` : '#/oido'),
  ritmo: (modo) => (modo ? `#/ritmo/${modo}` : '#/ritmo'),
  /** Cuaderno de letras; con id, una letra. */
  letras: (id) => (id ? `#/letras/${id}` : '#/letras'),
  /** Vocabulario de letras; con modo (repaso, significado, sinonimos, verso), el entrenador. */
  vocabulario: (modo) => (modo ? `#/letras/vocabulario/${modo}` : '#/letras/vocabulario'),
}

export function navegar(href) {
  window.location.hash = href.replace(/^#/, '')
}

/**
 * De dónde se abrió una lección (pestaña Aprender › Biblioteca): su ✕ vuelve ahí en lugar de a su módulo o ruta.
 * Solo mientras la app esté abierta; se olvida al abrir otra lección desde otro lugar.
 */
let origenLeccion = null
let origenModulo = false
// Entrar a un módulo desde Aprender › Módulos (pedido del usuario): su cabecera lleva la flechita ‹ de vuelta a Módulos
// en lugar de la casita. Vale mientras se va del módulo a sus lecciones y pruebas (o a otro módulo). Un solo oyente
// (antes que los de useRuta, que vuelven a pintar).
if (typeof window !== 'undefined') {
  let previa = parse(window.location.hash)
  window.addEventListener('hashchange', () => {
    const nueva = parse(window.location.hash)
    if (nueva.pagina === 'modulo' && previa.pagina === 'aprender' && previa.id === 'modulos') origenModulo = true
    else if (!['modulo', 'leccion', 'prueba'].includes(nueva.pagina)) origenModulo = false
    previa = nueva
  })
}
/** Con el módulo abierto desde Aprender › Módulos: a dónde lleva la flechita ‹ de su cabecera (o null: casita). */
export const volverDeModulo = () => (origenModulo ? { href: rutas.aprender('modulos'), etiqueta: 'Volver a Módulos' } : null)
export const marcarOrigenLeccion = (id, href) => {
  origenLeccion = { id, href }
}
export const origenDeLeccion = (id) => (origenLeccion?.id === id ? origenLeccion.href : null)
