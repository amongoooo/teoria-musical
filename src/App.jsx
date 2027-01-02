import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import BarraPestanas, { indicePestana } from './components/BarraPestanas.jsx'
import CabeceraModulo from './components/CabeceraModulo.jsx'
import MetaCumplida, { acentoPractica } from './components/MetaCumplida.jsx'
import { CelebracionNivel } from './components/XP.jsx'
import { useMedirMetas } from './components/rutaModulo.js'
import { seguirCamino } from './progress/ultimoCamino.js'
import { marcarCumplida, soltarMeta, useMetaGuiada } from './progress/metaGuiada.js'
import Aprender from './pages/Aprender.jsx'
import Apuntes from './pages/Apuntes.jsx'
import Repasar from './pages/Repasar.jsx'
import Configuracion from './pages/Configuracion.jsx'
import Herramientas from './pages/Herramientas.jsx'
import Practicar from './pages/Practicar.jsx'
import Circulo from './pages/Circulo.jsx'
import Rueda from './pages/Rueda.jsx'
import Bingo from './pages/Bingo.jsx'
import Jarron from './pages/Jarron.jsx'
import PianoLibre from './pages/PianoLibre.jsx'
import CajaRitmos from './pages/CajaRitmos.jsx'
import Sintetizador from './pages/Sintetizador.jsx'
import Cortadora from './pages/Cortadora.jsx'
import Generos from './pages/Generos.jsx'
import Gigantes from './pages/Gigantes.jsx'
import Historia from './pages/Historia.jsx'
import HistoriaAvance from './pages/HistoriaAvance.jsx'
import Ruta from './pages/Ruta.jsx'
import Curso from './pages/Curso.jsx'
import { ORDEN_RUTAS } from './content/rutas.js'
import { MODULOS_POR_AREA, moduloDeLeccion } from './content/index.js'
import { useRuta } from './router.js'
import Importar from './pages/Importar.jsx'
import AbrirCamino from './pages/AbrirCamino.jsx'
import Inicio from './pages/Inicio.jsx'
import Leccion from './pages/Leccion.jsx'
import Letras from './pages/Letras.jsx'
import Modulo from './pages/Modulo.jsx'
import Oido from './pages/Oido.jsx'
import Prueba from './pages/Prueba.jsx'
import Ritmo from './pages/Ritmo.jsx'
import Vocabulario from './pages/Vocabulario.jsx'
import { RESORTE, profundidad, variantesPantalla } from './ui/movimiento.js'

function Pagina({ ruta }) {
  if (ruta.pagina === 'modulo') return <Modulo numero={ruta.id} />
  if (ruta.pagina === 'leccion') return <Leccion id={ruta.id} soloReto={ruta.reto} guiada={ruta.guiada} />
  if (ruta.pagina === 'oido') return <Oido modo={ruta.id} />
  if (ruta.pagina === 'ritmo') return <Ritmo modo={ruta.id} />
  if (ruta.pagina === 'letras') return <Letras id={ruta.id} />
  if (ruta.pagina === 'vocabulario') return <Vocabulario modo={ruta.id} />
  if (ruta.pagina === 'circulo') return <Circulo />
  if (ruta.pagina === 'rueda') return <Rueda />
  if (ruta.pagina === 'bingo') return <Bingo />
  if (ruta.pagina === 'jarron') return <Jarron key={ruta.id ?? ''} nuevo={ruta.id === 'nuevo'} />
  if (ruta.pagina === 'piano') return <PianoLibre />
  if (ruta.pagina === 'sintetizador') return <Sintetizador />
  if (ruta.pagina === 'cortadora') return <Cortadora />
  if (ruta.pagina === 'caja') return <CajaRitmos key={ruta.id ?? ''} breakId={ruta.id} />
  if (ruta.pagina === 'generos') return <Generos id={ruta.id} />
  if (ruta.pagina === 'gigantes') return <Gigantes id={ruta.id} />
  if (ruta.pagina === 'historia') return ruta.id === 'avance' ? <HistoriaAvance /> : <Historia />
  if (ruta.pagina === 'ruta') return <Ruta id={ruta.id} />
  if (ruta.pagina === 'curso') return <Curso bloque={ruta.id} />
  if (ruta.pagina === 'prueba') return <Prueba id={ruta.id} />
  if (ruta.pagina === 'importar') return <Importar codigo={ruta.id} />
  if (ruta.pagina === 'camino') return <AbrirCamino codigo={ruta.id} />
  if (ruta.pagina === 'aprender') return <Aprender vista={ruta.id} />
  if (ruta.pagina === 'apuntes') return <Apuntes id={ruta.id} />
  if (ruta.pagina === 'repasar') return <Repasar id={ruta.id} />
  if (ruta.pagina === 'practicar') return <Practicar vista={ruta.id} />
  if (ruta.pagina === 'herramientas') return <Herramientas />
  if (ruta.pagina === 'configuracion') return <Configuracion />
  return <Inicio />
}

/**
 * Entre rutas, las rutas dan la vuelta (de la última se pasa a la primera): la de al lado hacia delante entra por la
 * derecha y la de al lado hacia atrás por la izquierda, también al cruzar la vuelta.
 */
function direccionRuta(de, a) {
  const n = ORDEN_RUTAS.length
  const d = (ORDEN_RUTAS.indexOf(a) - ORDEN_RUTAS.indexOf(de) + n) % n
  return d === 1 ? 1 : d === n - 1 ? -1 : ORDEN_RUTAS.indexOf(a) > ORDEN_RUTAS.indexOf(de) ? 1 : -1
}

/** Posición de un módulo en el orden en que se ven (por área: Producción 1 = módulo 12 va antes que el 10). */
const ordenModulo = (numero) => MODULOS_POR_AREA.findIndex((m) => m.numero === Number(numero))

/** Páginas de práctica donde vale una meta guiada (entrenadores de oído, ritmo y vocabulario, con sus paneles). */
const PAGINAS_PRACTICA = ['oido', 'ritmo', 'vocabulario']

/**
 * Mide la meta guiada mientras se practica (aparte, para que lo que cambia en cada respuesta no vuelva a pintar la
 * página): al cumplirse, la marca y App cambia el entrenador por «¡Meta cumplida!».
 */
function VigilaMeta({ guia }) {
  const { meta } = useMedirMetas()
  const m = meta(guia.parada, guia.practica)
  useEffect(() => {
    if (m.valor >= m.meta) marcarCumplida()
  }, [m.valor, m.meta])
  return null
}

export default function App() {
  const ruta = useRuta()
  const guia = useMetaGuiada()
  const enPractica = PAGINAS_PRACTICA.includes(ruta.pagina)
  // La meta guiada se olvida al salir de la práctica (volver a la ruta, a Inicio…).
  const antes = useRef(ruta.pagina)
  useEffect(() => {
    if (PAGINAS_PRACTICA.includes(antes.current) && !enPractica) soltarMeta()
    antes.current = ruta.pagina
  }, [ruta.pagina, enPractica])
  // Por dónde estudia: Inicio sigue por ahí.
  useEffect(() => seguirCamino(ruta, { guia, moduloDe: (id) => moduloDeLeccion(id)?.numero }), [ruta, guia])
  const metaCumplida = guia?.cumplida && enPractica
  // Rutas | Biblioteca son la misma página (el selector se desliza): sin transición de pantalla entre ellas.
  // En el Laboratorio de Gigantes, sus 4 apartados (Canciones | Artistas | Comparar | Géneros) también son una sola página;
  // las fichas (canción, artista, género) sí entran como pantalla.
  const fichaGigantes = ruta.pagina === 'gigantes' && /^(cancion|artista|genero)\//.test(ruta.id ?? '')
  const clave = metaCumplida
    ? 'meta-cumplida'
    : ruta.pagina === 'aprender' || ruta.pagina === 'practicar' || (ruta.pagina === 'gigantes' && !fichaGigantes)
      ? ruta.pagina
      : `${ruta.pagina}:${ruta.id ?? ''}${ruta.reto ? ':reto' : ''}`

  // Dirección: 1 = avanzar (entra por la derecha), -1 = volver.
  // Entre módulos (swipe de página o pestaña de Módulos): el siguiente entra por la derecha y el anterior por la izquierda.
  const anterior = useRef({ clave, ruta, prof: profundidad(ruta), dir: 1 })
  if (anterior.current.clave !== clave) {
    const prof = profundidad(ruta)
    const previa = anterior.current.ruta
    const entreModulos = ruta.pagina === 'modulo' && previa.pagina === 'modulo'
    const entreRutas = ruta.pagina === 'ruta' && previa.pagina === 'ruta'
    // Entre bloques del curso: el siguiente entra por la derecha y el anterior por la izquierda (sin vuelta).
    const entreBloques = ruta.pagina === 'curso' && previa.pagina === 'curso'
    // Entre pestañas: la de la derecha entra por la derecha.
    const entrePestanas = indicePestana(ruta.pagina) >= 0 && indicePestana(previa.pagina) >= 0
    const dir = entrePestanas
      ? indicePestana(ruta.pagina) > indicePestana(previa.pagina) ? 1 : -1
      : entreModulos
      ? ordenModulo(ruta.id) > ordenModulo(previa.id) ? 1 : -1
      : entreBloques
      ? Number(ruta.id) > Number(previa.id) ? 1 : -1
      : entreRutas
        ? direccionRuta(previa.id, ruta.id)
        : prof >= anterior.current.prof ? 1 : -1
    anterior.current = { clave, ruta, prof, dir }
  }
  const dir = anterior.current.dir

  return (
    // reducedMotion="user": si el teléfono pide reducir movimiento, se quitan los
    // desplazamientos y solo quedan fundidos.
    <MotionConfig reducedMotion="user">
      {/* Cabecera de los módulos fuera de la transición: entre módulos se queda quieta (solo cambia la barra). */}
      <AnimatePresence initial={false} custom={dir}>
        {(ruta.pagina === 'modulo' || ruta.pagina === 'ruta' || ruta.pagina === 'curso') && (
          <motion.div
            key="cabecera-modulo"
            custom={dir}
            variants={variantesPantalla}
            initial="entra"
            animate="quieta"
            exit="sale"
            transition={{ ...RESORTE.pantalla, opacity: { duration: 0.18 } }}
          >
            {ruta.pagina === 'curso' ? (
              <CabeceraModulo bloque={ruta.id} />
            ) : ruta.pagina === 'ruta' ? (
              <CabeceraModulo ruta={ruta.id} />
            ) : (
              <CabeceraModulo numero={ruta.id} />
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence mode="popLayout" initial={false} custom={dir}>
        <motion.div
          key={clave}
          custom={dir}
          variants={variantesPantalla}
          initial="entra"
          animate="quieta"
          exit="sale"
          transition={{ ...RESORTE.pantalla, opacity: { duration: 0.18 } }}
        >
          {metaCumplida ? <MetaCumplida guia={guia} acento={acentoPractica(guia.practica)} /> : <Pagina ruta={ruta} />}
        </motion.div>
      </AnimatePresence>
      {guia && enPractica && !guia.cumplida && <VigilaMeta guia={guia} />}
      {/* Subir de nivel de jugador (experiencia): baja un panel con el nivel y el título, en cualquier pantalla. */}
      <CelebracionNivel />
      {/* Las pestañas (fase 3 del rediseño): fuera de la transición, se quedan quietas al cambiar de pestaña. */}
      <AnimatePresence initial={false}>{indicePestana(ruta.pagina) >= 0 && <BarraPestanas key="pestanas" ruta={ruta} />}</AnimatePresence>
    </MotionConfig>
  )
}
