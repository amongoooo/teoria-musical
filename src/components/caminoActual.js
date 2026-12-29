// El camino por el que va el usuario (progress/ultimoCamino.js, content/siguiente.js) listo para dibujarse en Inicio: su avance y su siguiente paso.
import { ORDEN_RUTAS, RUTAS, HERRAMIENTAS, estadoRuta } from '../content/rutas.js'
import { AREAS, ETAPAS } from '../content/curso.js'
import { codigoLeccion, getModulo, leccionDisponible, nombreModulo } from '../content/index.js'
import { avanceModulo, caminoQueSigue } from '../content/siguiente.js'
import { pisarCamino, useUltimoCamino } from '../progress/ultimoCamino.js'
import { navegar, rutas } from '../router.js'
import { Trofeo } from '../ui/Iconos.jsx'
import { accionPaso, useCurso } from './cursoModulo.js'
import { ICONOS_ABRE, ICONO_RUTA, useMedirMetas } from './rutaModulo.js'

const TIPO = { leccion: 'Lección', meta: 'Práctica', abre: 'Se abre', reto: 'Reto en FL' }
/** Cómo se llama un camino: «Producción 2», «Ruta de beats», «Curso completo». */
const nombreDe = (c) => (c.tipo === 'modulo' ? nombreModulo(getModulo(c.id)) : c.tipo === 'ruta' ? RUTAS[c.id].titulo : 'Curso completo')

const insignia = (p, Icono) => (p.tipo === 'leccion' ? { texto: codigoLeccion(p.id) } : { Icono: p.tipo === 'reto' ? Trofeo : Icono, cuadro: p.tipo === 'abre' })
/** El siguiente paso del curso, para su tarjeta (TarjetaSigue). */
export function pasoDelCurso(p, curso) {
  const accion = accionPaso(p, curso)
  return { id: p.tipo === 'leccion' ? p.id : p.titulo, titulo: p.titulo, acento: p.acento, arriba: `Bloque ${p.bloque}`, tipo: `${AREAS[p.area].nombre} · ${TIPO[p.tipo]}`, insignia: insignia(p, p.Icono), boton: accion.texto, ir: accion.ir }
}

/**
 * { tipo, nombre, titulo, acento, hechas, total, href, dato, estado (solo el curso), termino: 'Producción 2' | null, sigue }.
 * `sigue` = { id, titulo, acento, arriba, tipo, insignia: { texto } | { Icono, cuadro }, boton, ir } o null si ya no falta nada.
 */
export function useCaminoActual() {
  const ultimo = useUltimoCamino()
  const curso = useCurso()
  const { progreso } = curso
  const { meta } = useMedirMetas()
  const deRuta = (id) => {
    const estado = estadoRuta(RUTAS[id], { progreso, medirMeta: (p) => meta(p, RUTAS[id].practica) })
    const p = estado.paradas[estado.actual]
    // Una lección que aún no existe no se puede seguir: por ahora, hasta ahí llega la ruta.
    return { ...estado, sigue: p && (p.tipo !== 'leccion' || leccionDisponible(p.id)) ? p : null }
  }
  const { camino, termino } = caminoQueSigue(ultimo, progreso, {
    acabada: (id) => ORDEN_RUTAS.includes(id) && !deRuta(id).sigue,
    cursoAcabado: !curso.estado.actual,
  })
  const base = { tipo: camino.tipo, nombre: nombreDe(camino), termino: termino ? nombreDe(termino) : null }
  const abrir = (ir) => () => {
    pisarCamino(camino)
    ir()
  }

  if (camino.tipo === 'modulo') {
    const m = getModulo(camino.id)
    const { hechas, total, sigue } = avanceModulo(m, progreso)
    return {
      ...base,
      titulo: m.titulo,
      acento: m.acento,
      hechas,
      total,
      dato: `${hechas} de ${total} lecciones`,
      href: rutas.modulo(m.numero),
      sigue: sigue && {
        id: sigue.id,
        titulo: sigue.titulo,
        acento: m.acento,
        arriba: base.nombre,
        tipo: TIPO.leccion,
        insignia: { texto: codigoLeccion(sigue.id) },
        boton: progreso.lecciones[sigue.id]?.paso > 0 ? 'Continuar' : 'Empezar',
        ir: abrir(() => navegar(rutas.leccion(sigue.id))),
      },
    }
  }

  if (camino.tipo === 'ruta') {
    const ruta = RUTAS[camino.id]
    const { hechas, total, sigue: p } = deRuta(camino.id)
    const boton = p && { leccion: progreso.lecciones[p.id]?.paso > 0 ? 'Continuar' : 'Empezar', meta: 'Practicar', abre: 'Empezar', reto: 'Ver el reto' }[p.tipo]
    const ir = () => {
      if (p.tipo === 'meta') return meta(p, ruta.practica).ir()
      navegar(p.tipo === 'leccion' ? rutas.leccionGuiada(p.id) : p.tipo === 'abre' ? rutas.leccionGuiada(HERRAMIENTAS[p.herramienta].leccion) : rutas.ruta(ruta.id))
    }
    return {
      ...base,
      titulo: ruta.nombre,
      acento: ruta.acento,
      hechas,
      total,
      dato: `${hechas} de ${total} paradas`,
      href: rutas.ruta(ruta.id),
      sigue: p && { id: p.id ?? p.titulo, titulo: p.titulo, acento: ruta.acento, arriba: base.nombre, tipo: TIPO[p.tipo], insignia: insignia(p, ICONOS_ABRE[p.herramienta] ?? ICONO_RUTA[ruta.id]), boton, ir: abrir(ir) },
    }
  }

  const { estado } = curso
  const paso = estado.actual && pasoDelCurso(estado.actual, curso)
  return {
    ...base,
    titulo: 'Curso completo',
    hechas: estado.hechas,
    total: estado.total,
    dato: `${estado.hechas} de ${estado.total} · Etapa ${estado.etapa} de ${ETAPAS.length}`,
    href: rutas.curso(),
    estado,
    sigue: paso && { ...paso, ir: abrir(paso.ir) },
  }
}
