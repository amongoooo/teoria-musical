import { animate, motion, useAnimationControls, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { initPiano, pararRitmo, releaseAll, toneStop } from '../audio/engine.js'
import Analizar from '../components/exercises/Analizar.jsx'
import Clasificar from '../components/exercises/Clasificar.jsx'
import Emparejar from '../components/exercises/Emparejar.jsx'
import EligeEnCirculo from '../components/exercises/EligeEnCirculo.jsx'
import EscuchaElige from '../components/exercises/EscuchaElige.jsx'
import ExploraFrecuencia from '../components/exercises/ExploraFrecuencia.jsx'
import PianoRollEjercicio from '../components/exercises/PianoRollEjercicio.jsx'
import RackEjercicio from '../components/exercises/RackEjercicio.jsx'
import EfectoEjercicio from '../components/exercises/EfectoEjercicio.jsx'
import EspacioEjercicio from '../components/exercises/EspacioEjercicio.jsx'
import EnviosEjercicio from '../components/exercises/EnviosEjercicio.jsx'
import EcosEjercicio from '../components/exercises/EcosEjercicio.jsx'
import CelularEjercicio from '../components/exercises/CelularEjercicio.jsx'
import SubidaEjercicio from '../components/exercises/SubidaEjercicio.jsx'
import TransicionEjercicio from '../components/exercises/TransicionEjercicio.jsx'
import ArmaOnda from '../components/exercises/ArmaOnda.jsx'
import AnchoEjercicio from '../components/exercises/AnchoEjercicio.jsx'
import CapasEjercicio from '../components/exercises/CapasEjercicio.jsx'
import SeparaEjercicio from '../components/exercises/SeparaEjercicio.jsx'
import CablesEjercicio from '../components/exercises/CablesEjercicio.jsx'
import HablaEjercicio from '../components/exercises/HablaEjercicio.jsx'
import HojasEjercicio from '../components/exercises/HojasEjercicio.jsx'
import TablaEjercicio from '../components/exercises/TablaEjercicio.jsx'
import VibratoEjercicio from '../components/exercises/VibratoEjercicio.jsx'
import FmEjercicio from '../components/exercises/FmEjercicio.jsx'
import RecetaEjercicio from '../components/exercises/RecetaEjercicio.jsx'
import CantoEjercicio from '../components/exercises/CantoEjercicio.jsx'
import DedoEjercicio from '../components/exercises/DedoEjercicio.jsx'
import SampleEjercicio from '../components/exercises/SampleEjercicio.jsx'
import CortesEjercicio from '../components/exercises/CortesEjercicio.jsx'
import PedazosEjercicio from '../components/exercises/PedazosEjercicio.jsx'
import AfinarEjercicio from '../components/exercises/AfinarEjercicio.jsx'
import EncimarEjercicio from '../components/exercises/EncimarEjercicio.jsx'
import NotaSample from '../components/exercises/NotaSample.jsx'
import TecladoSample from '../components/exercises/TecladoSample.jsx'
import RetratoEjercicio from '../components/exercises/RetratoEjercicio.jsx'
import EscenarioEjercicio from '../components/exercises/EscenarioEjercicio.jsx'
import MapaEjercicio from '../components/exercises/MapaEjercicio.jsx'
import FaderEjercicio from '../components/exercises/FaderEjercicio.jsx'
import GolpesEjercicio from '../components/exercises/GolpesEjercicio.jsx'
import SoloEjercicio from '../components/exercises/SoloEjercicio.jsx'
import CadenaEjercicio from '../components/exercises/CadenaEjercicio.jsx'
import SilabasEjercicio from '../components/exercises/SilabasEjercicio.jsx'
import BocinasEjercicio from '../components/exercises/BocinasEjercicio.jsx'
import ZonasEjercicio from '../components/exercises/ZonasEjercicio.jsx'
import AlLadoEjercicio from '../components/exercises/AlLadoEjercicio.jsx'
import LugaresEjercicio from '../components/exercises/LugaresEjercicio.jsx'
import MuroEjercicio from '../components/exercises/MuroEjercicio.jsx'
import MastersEjercicio from '../components/exercises/MastersEjercicio.jsx'
import CopiaEjercicio from '../components/exercises/CopiaEjercicio.jsx'
import FichaEjercicio from '../components/exercises/FichaEjercicio.jsx'
import PartesEjercicio from '../components/exercises/PartesEjercicio.jsx'
import TuMapaEjercicio from '../components/exercises/TuMapaEjercicio.jsx'
import MacroEjercicio from '../components/exercises/MacroEjercicio.jsx'
import PresetEjercicio from '../components/exercises/PresetEjercicio.jsx'
import DuoEjercicio from '../components/exercises/DuoEjercicio.jsx'
import TallerEjercicio from '../components/exercises/TallerEjercicio.jsx'
import UnionesEjercicio from '../components/exercises/UnionesEjercicio.jsx'
import CaidaEjercicio from '../components/exercises/CaidaEjercicio.jsx'
import EnvolventeEjercicio from '../components/exercises/EnvolventeEjercicio.jsx'
import LfoEjercicio from '../components/exercises/LfoEjercicio.jsx'
import WobbleEjercicio from '../components/exercises/WobbleEjercicio.jsx'
import PuntoFiltro from '../components/exercises/PuntoFiltro.jsx'
import RespiraEjercicio from '../components/exercises/RespiraEjercicio.jsx'
import LanzarEco from '../components/exercises/LanzarEco.jsx'
import PasoGeneros from '../components/pasos/PasoGeneros.jsx'
import Pulso from '../components/exercises/Pulso.jsx'
import RetoFL from '../components/exercises/RetoFL.jsx'
import TocaEnPiano from '../components/exercises/TocaEnPiano.jsx'
import PasoSiente from '../components/pasos/PasoSiente.jsx'
import MarcaPalabras from '../components/exercises/MarcaPalabras.jsx'
import FlowEjercicio from '../components/exercises/FlowEjercicio.jsx'
import PasoTexto from '../components/pasos/PasoTexto.jsx'
import Rich from '../components/Rich.jsx'
import MiniPianoRespuesta from '../components/MiniPianoRespuesta.jsx'
import { CurvaCompresor } from '../components/Compresor.jsx'
import DibujoColor from '../components/DibujoColor.jsx'
import DibujoEcos from '../components/DibujoEcos.jsx'
import DibujoEspacio from '../components/DibujoEspacio.jsx'
import DibujoModula from '../components/DibujoModula.jsx'
import DibujoOnda from '../components/DibujoOnda.jsx'
import DibujoEnvio from '../components/DibujoEnvio.jsx'
import { EscenarioChico } from '../components/Escenario.jsx'
import { GolpesChico } from '../components/Golpes.jsx'
import { OndaChica } from '../components/Cadena.jsx'
import { QuedaChico } from '../components/Franjas.jsx'
import { BalanceChico } from '../components/Siluetas.jsx'
import { MasterChico } from '../components/Muro.jsx'
import { ArchivoChico } from '../components/MapaArchivo.jsx'
import Silueta from '../components/Silueta.jsx'
import { ArcoChico } from '../components/ElArco.jsx'
import ArcoEjercicio from '../components/exercises/ArcoEjercicio.jsx'
import { CapasChico } from '../components/LasCapas.jsx'
import { CambioChico } from '../components/ElClima.jsx'
import { SobreChico } from '../components/SobreAcorde.jsx'
import SobreEjercicio from '../components/exercises/SobreEjercicio.jsx'
import { LineaChica } from '../components/LaLinea.jsx'
import LineaEjercicio from '../components/exercises/LineaEjercicio.jsx'
import ElasticoEjercicio from '../components/exercises/ElasticoEjercicio.jsx'
import { FraseChica } from '../components/Frases.jsx'
import { MotivoChico } from '../components/Motivo.jsx'
import ContestaEjercicio from '../components/exercises/ContestaEjercicio.jsx'
import PuleEjercicio from '../components/exercises/PuleEjercicio.jsx'
import CualEraEjercicio from '../components/exercises/CualEraEjercicio.jsx'
import TorreEjercicio from '../components/exercises/TorreEjercicio.jsx'
import VisteloEjercicio from '../components/exercises/VisteloEjercicio.jsx'
import PisosEjercicio from '../components/exercises/PisosEjercicio.jsx'
import QuietaEjercicio from '../components/exercises/QuietaEjercicio.jsx'
import EsperaEjercicio from '../components/exercises/EsperaEjercicio.jsx'
import HilosEjercicio from '../components/exercises/HilosEjercicio.jsx'
import LaManoEjercicio from '../components/exercises/LaManoEjercicio.jsx'
import CasaEjercicio from '../components/exercises/CasaEjercicio.jsx'
import ColorEjercicio from '../components/exercises/ColorEjercicio.jsx'
import VaivenEjercicio from '../components/exercises/VaivenEjercicio.jsx'
import CasasEjercicio from '../components/exercises/CasasEjercicio.jsx'
import EmpujonEjercicio from '../components/exercises/EmpujonEjercicio.jsx'
import UnaNotaEjercicio from '../components/exercises/UnaNotaEjercicio.jsx'
import DominoEjercicio from '../components/exercises/DominoEjercicio.jsx'
import BajadaEjercicio from '../components/exercises/BajadaEjercicio.jsx'
import ParejaEjercicio from '../components/exercises/ParejaEjercicio.jsx'
import BajoCaminaEjercicio from '../components/exercises/BajoCaminaEjercicio.jsx'
import SeQuedaEjercicio from '../components/exercises/SeQuedaEjercicio.jsx'
import ViajeEjercicio from '../components/exercises/ViajeEjercicio.jsx'
import { BajoChico } from '../components/ElBajo.jsx'
import TambienBajaEjercicio from '../components/exercises/TambienBajaEjercicio.jsx'
import LlegadaEjercicio from '../components/exercises/LlegadaEjercicio.jsx'
import UltimaCasaEjercicio from '../components/exercises/UltimaCasaEjercicio.jsx'
import MundoEjercicio from '../components/exercises/MundoEjercicio.jsx'
import EscenaEjercicio from '../components/exercises/EscenaEjercicio.jsx'
import { LoopChico } from '../components/LasDosCasas.jsx'
import SuLugarEjercicio from '../components/exercises/SuLugarEjercicio.jsx'
import OtroAcordeEjercicio from '../components/exercises/OtroAcordeEjercicio.jsx'
import JustoEjercicio from '../components/exercises/JustoEjercicio.jsx'
import { HilosChico } from '../components/Hilos.jsx'
import CintaEjercicio from '../components/exercises/CintaEjercicio.jsx'
import VecesEjercicio from '../components/exercises/VecesEjercicio.jsx'
import EncuentraEjercicio from '../components/exercises/EncuentraEjercicio.jsx'
import { CancionChica } from '../components/LaCinta.jsx'
import ArregloEjercicio from '../components/exercises/ArregloEjercicio.jsx'
import HuecoEjercicio from '../components/exercises/HuecoEjercicio.jsx'
import ClimaEjercicio from '../components/exercises/ClimaEjercicio.jsx'
import HojaEjercicio from '../components/exercises/HojaEjercicio.jsx'
import NotasEjercicio from '../components/exercises/NotasEjercicio.jsx'
import SeisEjercicio from '../components/exercises/SeisEjercicio.jsx'
import SaltoEjercicio from '../components/exercises/SaltoEjercicio.jsx'
import DibujoRespira from '../components/DibujoRespira.jsx'
import { TarjetaXP } from '../components/XP.jsx'
import { areaDe, xpLeccion } from '../components/useXP.js'
import { XP, sumarXP } from '../progress/xp.js'
import { etiquetaPaso, puedeFallar, soloRonda } from '../content/actividad.js'
import { RondaActual } from '../components/exercises/rondaActual.js'
import { alternarBandera, bandera as banderaDe, claveRonda, ponerBandera, useBanderas } from '../progress/banderas.js'
import { acentoLeccion, codigoLeccion, faltanRequisitos, getLeccion, getModulo, leccionDisponible } from '../content/index.js'
import { prepararPaso } from '../theory/voz.js'
import { datosPrueba, pendientes, pruebaRequisitos } from '../content/pruebas/index.js'
import { HERRAMIENTAS, RUTAS } from '../content/rutas.js'
import { contrasteAlto, getOpciones, useOpciones, vidrioOpaco } from '../progress/opciones.js'
import { completarLeccion, getLeccion as getProgresoLeccion, getProgreso, guardarFalladas, guardarPaso } from '../progress/progreso.js'
import { navegar, origenDeLeccion, rutas } from '../router.js'
import { claro, oscuro, tinta } from '../ui/color.js'
import { RESORTE, SALTO, itemLista, lista } from '../ui/movimiento.js'
import { Bandera, Bombilla, Cerrar, Check, ICONO_ACTIVIDAD, Repaso } from '../ui/Iconos.jsx'
import Hoja from '../ui/Hoja.jsx'
import Pulsable from '../ui/Pulsable.jsx'
import useGestoBoton from '../ui/useGestoBoton.js'
import { REFLEJO_BOTON, VIDRIO, VIDRIO_BOTON } from '../ui/vidrio.js'

// Tipo de paso -> componente. Para un tipo nuevo: créalo y añádelo aquí.
/** Pasos que nunca muestran retroalimentación (el recuadro del foquito): su botón flota solo, sin panel. */
const SIN_INFORMACION = new Set(['texto', 'siente', 'reto'])

export const PASOS = {
  texto: PasoTexto,
  siente: PasoSiente,
  elegir: EscuchaElige,
  emparejar: Emparejar,
  clasificar: Clasificar,
  analizar: Analizar,
  circulo: EligeEnCirculo,
  tocar: TocaEnPiano,
  frecuencia: ExploraFrecuencia,
  reto: RetoFL,
  pianoroll: PianoRollEjercicio,
  pulso: Pulso,
  marcar: MarcaPalabras,
  flow: FlowEjercicio,
  rack: RackEjercicio,
  generos: PasoGeneros,
  efecto: EfectoEjercicio,
  espacio: EspacioEjercicio,
  envios: EnviosEjercicio,
  ecos: EcosEjercicio,
  lanzar: LanzarEco,
  celular: CelularEjercicio,
  respira: RespiraEjercicio,
  subida: SubidaEjercicio,
  transicion: TransicionEjercicio,
  armar: ArmaOnda,
  ancho: AnchoEjercicio,
  capas: CapasEjercicio,
  separa: SeparaEjercicio,
  punto: PuntoFiltro,
  envolvente: EnvolventeEjercicio,
  caida: CaidaEjercicio,
  lfo: LfoEjercicio,
  wobble: WobbleEjercicio,
  cables: CablesEjercicio,
  tabla: TablaEjercicio,
  vibrato: VibratoEjercicio,
  fm: FmEjercicio,
  receta: RecetaEjercicio,
  taller: TallerEjercicio,
  uniones: UnionesEjercicio,
  duo: DuoEjercicio,
  canto: CantoEjercicio,
  dedo: DedoEjercicio,
  sample: SampleEjercicio,
  cortes: CortesEjercicio,
  pedazos: PedazosEjercicio,
  afinar: AfinarEjercicio,
  notaDe: NotaSample,
  teclado: TecladoSample,
  encimar: EncimarEjercicio,
  retrato: RetratoEjercicio,
  macro: MacroEjercicio,
  escenario: EscenarioEjercicio,
  mapa: MapaEjercicio,
  fader: FaderEjercicio,
  golpes: GolpesEjercicio,
  solo: SoloEjercicio,
  cadena: CadenaEjercicio,
  silabas: SilabasEjercicio,
  bocinas: BocinasEjercicio,
  zonas: ZonasEjercicio,
  alLado: AlLadoEjercicio,
  lugares: LugaresEjercicio,
  muro: MuroEjercicio,
  masters: MastersEjercicio,
  copia: CopiaEjercicio,
  ficha: FichaEjercicio,
  partes: PartesEjercicio,
  tuMapa: TuMapaEjercicio,
  arco: ArcoEjercicio,
  salto: SaltoEjercicio,
  arreglo: ArregloEjercicio,
  hueco: HuecoEjercicio,
  clima: ClimaEjercicio,
  seis: SeisEjercicio,
  notas: NotasEjercicio,
  hoja: HojaEjercicio,
  sobre: SobreEjercicio,
  linea: LineaEjercicio,
  elastico: ElasticoEjercicio,
  veces: VecesEjercicio,
  encuentra: EncuentraEjercicio,
  contesta: ContestaEjercicio,
  cinta: CintaEjercicio,
  pule: PuleEjercicio,
  cualEra: CualEraEjercicio,
  torre: TorreEjercicio,
  vistelo: VisteloEjercicio,
  pisos: PisosEjercicio,
  quieta: QuietaEjercicio,
  espera: EsperaEjercicio,
  justo: JustoEjercicio,
  hilos: HilosEjercicio,
  otroAcorde: OtroAcordeEjercicio,
  laMano: LaManoEjercicio,
  casa: CasaEjercicio,
  colorModo: ColorEjercicio,
  vaiven: VaivenEjercicio,
  dosCasas: CasasEjercicio,
  tambienBaja: TambienBajaEjercicio,
  empujon: EmpujonEjercicio,
  unaNota: UnaNotaEjercicio,
  domino: DominoEjercicio,
  bajada: BajadaEjercicio,
  pareja: ParejaEjercicio,
  bajoCamina: BajoCaminaEjercicio,
  seQueda: SeQuedaEjercicio,
  viaje: ViajeEjercicio,
  llegada: LlegadaEjercicio,
  ultimaCasa: UltimaCasaEjercicio,
  mundo: MundoEjercicio,
  escena: EscenaEjercicio,
  suLugar: SuLugarEjercicio,
  preset: PresetEjercicio,
  habla: HablaEjercicio,
  hojas: HojasEjercicio,
}

/**
 * Visor de lecciones paso a paso.
 *
 * Cada paso recibe { paso, leccionId, setAccion, siguiente, completar }:
 *  - setAccion({ label, onClick, disabled, ayuda, feedback, avanza }) controla el botón
 *    grande de abajo. Solo «Comprobar» y «Continuar» (el gesto añade «Atrás»). Si el paso no la usa, «Continuar».
 *  - avanza: true cuando ese botón pasa al paso siguiente (el paso está resuelto): así el gesto del botón
 *    deja avanzar (tarjeta amarilla) sin modo administrador.
 *  - feedback: { tipo: 'bien' | 'mal' | 'error', titulo, texto, plegable } aparece sobre el botón. 'mal' = oro (pista,
 *    se puede intentar otra vez); 'error' = rojo con el ícono Repaso (falló dos veces: cuenta como mal y va al repaso).
 *    `plegable`: solo se ve el título; la explicación se despliega al tocar la tarjeta.
 *  - flotante: true cuando el botón nunca tendrá retroalimentación ni ayuda: va solo, sin el panel de debajo.
 *  - completar({ aciertos, total }) guarda la puntuación del paso.
 *  - fallo(ronda) avisa que esa ronda salió en rojo (dos fallos): se vuelve a preguntar en el repaso del final.
 *  - siguiente() avanza al siguiente paso.
 */
export default function Leccion({ id, soloReto = false, guiada = false }) {
  const leccion = getLeccion(id)
  const [vuelta, setVuelta] = useState(0)
  if (!leccion) return <NoEncontrada id={id} />
  return <Visor key={`${id}-${vuelta}`} leccion={leccion} soloReto={soloReto} guiada={guiada} onRepetir={() => setVuelta((v) => v + 1)} />
}

/**
 * soloReto: abre directamente el paso «reto» (desde la isla de Retos del módulo); al continuar
 * vuelve al módulo sin tocar el progreso de la lección.
 */
function Visor({ leccion, soloReto, guiada, onRepetir }) {
  const modulo = getModulo(leccion.modulo)
  const acento = acentoLeccion(leccion.id)
  // A dónde se vuelve: al módulo o, si la lección es de una ruta (L1–L5) y se abrió desde ella o el curso (`guiada`), a
  // la ruta. Las L1–L5 también son el Módulo de Letras: abiertas desde él, vuelven al módulo.
  const enRuta = Boolean(leccion.ruta && (guiada || !leccion.modulo))
  const volver = (!guiada && origenDeLeccion(leccion.id)) || (enRuta ? rutas.ruta(leccion.ruta) : rutas.modulo(leccion.modulo))
  const total = leccion.pasos.length

  const [indice, setIndice] = useState(() => {
    const iReto = leccion.pasos.findIndex((p) => p.tipo === 'reto')
    if (soloReto && iReto >= 0) return iReto
    const p = getProgresoLeccion(leccion.id)
    return p && !p.completada && p.paso > 0 && p.paso < total ? p.paso : 0
  })
  const [terminado, setTerminado] = useState(false)
  // PRERREQUISITOS SUAVES (content/catalogo.js): al empezar la lección desde cero fuera de una ruta o del curso, si
  // falta algo de lo que pide, primero sale «Antes te conviene». En modo administrador, nunca.
  const [faltan, setFaltan] = useState(() => {
    const p = getProgresoLeccion(leccion.id)
    if (soloReto || guiada || getOpciones().admin || p?.completada || p?.paso > 0) return []
    return faltanRequisitos(leccion.id, getProgreso())
  })
  const [accion, setAccion] = useState(null)
  const puntos = useRef({}) // índice de paso -> { aciertos, total }
  // «Ahora sí se puede fallar»: las rondas que salieron en rojo ([paso, ronda]) se repasan al terminar. Se guardan en el
  // dispositivo mientras la lección está a medias (si sales y vuelves, el repaso las trae igual).
  const falladas = useRef(null)
  if (falladas.current === null) {
    const p = getProgresoLeccion(leccion.id)
    falladas.current = !soloReto && p && !p.completada && p.paso > 0 ? (p.falladas ?? []) : []
  }
  // Repaso del final: { lista: [[paso, ronda]…], i, mal } (null = aún en los pasos de la lección).
  const [repaso, setRepaso] = useState(null)
  const resultadoRepaso = useRef(null) // { bien, total } para la pantalla final
  const xpFinal = useRef(null) // { total, partes }: la experiencia que dio la lección (pantalla final)
  const { admin, gesto } = useOpciones() // admin: la barra de pasos abre «Ir al paso» y el gesto pasa sin responder
  const [verPasos, setVerPasos] = useState(false)
  // Hasta qué paso se ha llegado avanzando de verdad (los anteriores están resueltos): volver atrás no lo
  // borra y deja avanzar otra vez con el gesto. Empieza en el paso guardado.
  const [alcanzado, setAlcanzado] = useState(() => {
    const p = getProgresoLeccion(leccion.id)
    return p && !p.completada && p.paso > 0 && p.paso < total ? p.paso : 0
  })
  const [haciaAtras, setHaciaAtras] = useState(false) // el paso nuevo entra por la izquierda
  // La pregunta que se ve (la avisa cada ejercicio con useAvisarRonda): para la BANDERA de la etiqueta.
  // { en: paso visto (índice o 'repaso-N'), r } — al cambiar de paso vuelve sola a 0.
  const [rondaVista, setRondaVista] = useState({ en: null, r: 0 })
  const banderas = useBanderas()

  // Las voces de este paso (P4.4) se arman mientras se lee.
  useEffect(() => {
    let sigue = true
    prepararPaso(leccion.pasos[indice] ?? {}, () => sigue)
    return () => {
      sigue = false
    }
  }, [leccion, indice])

  useEffect(() => {
    initPiano()
    return () => {
      releaseAll()
      toneStop()
      pararRitmo()
    }
  }, [])

  // siguiente/completar estables para que los pasos los usen en efectos.
  const estado = useRef({ indice, total, alcanzado, repaso })
  const vistaPaso = repaso ? `repaso-${repaso.i}` : indice
  estado.current = { indice, total, alcanzado, repaso, vistaPaso }
  const avisarRonda = useCallback((r) => setRondaVista({ en: estado.current.vistaPaso, r }), [])

  const terminar = useCallback(() => {
    const suma = Object.values(puntos.current).reduce(
      (acc, p) => ({ aciertos: acc.aciertos + p.aciertos, total: acc.total + p.total }),
      { aciertos: 0, total: 0 },
    )
    // Experiencia: la primera vez, completar + aciertos a la primera + perfecta (se cuenta sola, del progreso); al
    // repetirla, el 25 % y lo que mejores tu mejor resultado; el repaso bien, 3 cada una (al libro).
    const antes = getProgresoLeccion(leccion.id)
    const yaHecha = antes?.completada && !antes.saltada
    const xpAntes = yaHecha ? (xpLeccion(antes)?.total ?? 0) : 0
    completarLeccion(leccion.id, suma)
    const nueva = xpLeccion(getProgresoLeccion(leccion.id))
    const partes = {}
    const area = areaDe(leccion.id)
    if (!yaHecha) {
      partes['Lección completada'] = nueva.completar
      if (nueva.aciertos) partes['Aciertos a la primera'] = nueva.aciertos
      if (nueva.perfecta) partes['Lección perfecta'] = nueva.perfecta
    } else if (!getOpciones().admin) {
      const estaVez = XP.leccion.completar + XP.leccion.acierto * suma.aciertos + (suma.total > 0 && suma.aciertos >= suma.total ? XP.leccion.perfecta : 0)
      const repetir = Math.round(estaVez * XP.leccion.repetir)
      sumarXP(area, repetir)
      partes['Repetir la lección (25 %)'] = repetir
      if (nueva.total > xpAntes) partes['Mejoraste tu resultado'] = nueva.total - xpAntes
    }
    const rep = resultadoRepaso.current
    if (rep?.bien && !getOpciones().admin) {
      sumarXP(area, XP.leccion.repaso * rep.bien)
      partes['Repaso'] = XP.leccion.repaso * rep.bien
    }
    xpFinal.current = { total: Object.values(partes).reduce((a, b) => a + b, 0), partes }
    setTerminado(true)
  }, [leccion.id])

  const siguiente = useCallback(() => {
    const { indice: i, total: t, alcanzado: a, repaso: rep } = estado.current
    if (soloReto) return navegar(volver)
    setAccion(null)
    setHaciaAtras(false)
    window.scrollTo(0, 0)
    if (rep) {
      // Repaso: la siguiente pregunta en rojo o, al acabar, la pantalla final.
      if (rep.i < rep.lista.length - 1) return setRepaso({ ...rep, i: rep.i + 1 })
      resultadoRepaso.current = { bien: rep.lista.length - rep.mal.size, total: rep.lista.length }
      return terminar()
    }
    if (i < t - 1) {
      setIndice(i + 1)
      setAlcanzado(Math.max(a, i + 1))
      guardarPaso(leccion.id, Math.max(a, i + 1)) // tras volver atrás, no se pierde hasta dónde se llegó
    } else if (falladas.current.length > 0) {
      setRepaso({ lista: [...falladas.current], i: 0, mal: new Set() })
    } else {
      terminar()
    }
  }, [leccion.id, volver, soloReto, terminar])

  const completar = useCallback((resultado) => {
    if (estado.current.repaso) return // el repaso no cambia los aciertos «a la primera»
    puntos.current[estado.current.indice] = resultado
  }, [])

  /** Una ronda salió en rojo: va al repaso (en el repaso, solo se apunta para el resultado). */
  const fallo = useCallback(
    (ronda = 0) => {
      const { indice: i, repaso: rep } = estado.current
      if (soloReto) return
      // La BANDERA se pone sola (progress/banderas.js): esta pregunta irá a Aprender › Apuntes.
      const [pBandera, rBandera] = rep ? rep.lista[rep.i] : [i, ronda]
      ponerBandera(leccion.id, claveRonda(pBandera, rBandera), 'fallo')
      if (rep) {
        rep.mal.add(rep.i)
        return
      }
      if (falladas.current.some(([p, r]) => p === i && r === ronda)) return
      falladas.current = [...falladas.current, [i, ronda]]
      guardarFalladas(leccion.id, falladas.current)
    },
    [leccion.id, soloReto],
  )

  const salir = () => navegar(volver)

  /** Saltar a otro paso (modo administrador o volver atrás con el gesto): no guarda el paso ni su puntuación. */
  const irA = useCallback((n) => {
    setVerPasos(false)
    setAccion(null)
    releaseAll()
    pararRitmo()
    window.scrollTo(0, 0)
    setHaciaAtras(n < estado.current.indice)
    setIndice(n)
  }, [])

  if (terminado) {
    return <Final leccion={leccion} modulo={modulo} enRuta={enRuta} puntos={puntos.current} repaso={resultadoRepaso.current} xp={xpFinal.current} onRepetir={onRepetir} />
  }
  if (faltan.length > 0) return <AntesTeConviene leccion={leccion} faltan={faltan} acento={acento} onSalir={salir} onSeguir={() => setFaltan([])} />

  // En el repaso, el paso es la misma pregunta, solo con la ronda que salió en rojo.
  // (Se calcula una vez por pregunta: un objeto nuevo en cada render haría que el paso volviera a pedir su botón sin fin.)
  const enRepaso = repaso ? repaso.lista[repaso.i] : null
  const paso = pasoActual(leccion, indice, enRepaso)
  const Componente = PASOS[paso.tipo]
  // La pregunta de verdad (en el repaso, la del paso original): la bandera es de [paso, ronda].
  const claveVista = enRepaso ? claveRonda(enRepaso[0], enRepaso[1]) : claveRonda(indice, rondaVista.en === vistaPaso ? rondaVista.r : 0)
  const conBandera = !soloReto && puedeFallar(paso)
  const marcada = conBandera && Boolean(banderaDe(leccion.id, claveVista, banderas))
  const boton = accion ?? { label: 'Continuar', onClick: siguiente, avanza: true, flotante: SIN_INFORMACION.has(paso.tipo) }

  // El botón también pasa de paso con un gesto (deslizar o mantener un borde). Volver: siempre (salvo en el
  // primero). Avanzar: si el paso está resuelto (como «Siguiente»); en modo administrador, siempre. En los
  // extremos, gris. Saltar no guarda la puntuación del paso saltado; volver no borra el progreso.
  const resuelto = indice < alcanzado || (boton.avanza && !boton.disabled)
  const navegacion = soloReto
    ? null
    : repaso
      ? {
          invertido: gesto === 'invertido',
          puede: (dir) => dir > 0 && Boolean(boton.avanza && !boton.disabled),
          ir: () => siguiente(),
        }
    : {
        invertido: gesto === 'invertido',
        puede: (dir) => (dir < 0 ? indice > 0 : indice < total - 1 && (admin || resuelto)),
        ir: (dir) => {
          if (dir < 0) return irA(indice - 1)
          if (resuelto) return siguiente()
          irA(indice + 1) // modo administrador: sin responder
        },
      }

  return (
    <div className="flex min-h-dvh flex-col">
      {/* Cabecera de vidrio (como la de Módulo): ✕ en un círculo y la barra de pasos con el contador en una
          píldora; el paso pasa por detrás, desenfocado. */}
      <header className="pointer-events-none sticky top-0 z-10">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 pt-3 pb-2">
          <Pulsable
            onClick={salir}
            aria-label="Salir de la lección"
            className={`pointer-events-auto grid size-11 shrink-0 place-items-center rounded-full text-zinc-700 ${VIDRIO}`}
          >
            <Cerrar className="size-6" />
          </Pulsable>
          {/* En modo administrador la píldora es un botón que abre «Ir al paso». */}
          {repaso ? (
            <BarraPasos admin={false}>
              {/* Repaso del final: la barra cuenta las preguntas que salieron en rojo. */}
              <span data-cabecera-repaso className="flex shrink-0 items-center gap-1 text-sm font-bold text-mal-tinta">
                <Repaso className="size-[18px]" />
                Repaso
              </span>
              <div
                className="h-3 flex-1 overflow-hidden rounded-full bg-zinc-200"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={repaso.lista.length}
                aria-valuenow={repaso.i}
                aria-label={`Repaso: pregunta ${repaso.i + 1} de ${repaso.lista.length}`}
              >
                <motion.div
                  className="h-full rounded-full bg-mal"
                  initial={false}
                  animate={{ width: `${(repaso.i / repaso.lista.length) * 100}%` }}
                  transition={RESORTE.suave}
                />
              </div>
              <span className="w-10 shrink-0 text-right font-dato text-sm tabular-nums text-zinc-600">
                {repaso.i + 1}/{repaso.lista.length}
              </span>
            </BarraPasos>
          ) : (
          <BarraPasos admin={admin} onAbrir={() => setVerPasos(true)}>
            <div
              className="h-3 flex-1 overflow-hidden rounded-full bg-zinc-200"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={indice}
              aria-label={`Paso ${indice + 1} de ${total}`}
            >
              <motion.div
                className="h-full rounded-full"
                initial={false}
                animate={{ width: `${(indice / total) * 100}%` }}
                transition={RESORTE.suave}
                style={{ backgroundColor: acento ?? 'var(--color-zinc-900)' }}
              />
            </div>
            <span className="w-12 shrink-0 text-right font-dato text-sm tabular-nums text-zinc-600">
              {indice + 1}/{total}
            </span>
          </BarraPasos>
          )}
        </div>
      </header>

      {admin && (
        <Hoja abierta={verPasos} onCerrar={() => setVerPasos(false)} etiqueta="Ir al paso">
          <IrAlPaso pasos={leccion.pasos} indice={indice} onIr={irA} />
        </Hoja>
      )}

      {/* Cada paso entra desde la derecha con un resorte (como avanzar en iOS); al volver, desde la izquierda. */}
      <motion.main
        key={repaso ? `repaso-${repaso.i}` : indice}
        initial={{ opacity: 0, x: haciaAtras ? -40 : 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ ...RESORTE.pantalla, opacity: { duration: 0.2 } }}
        className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-5 px-5 pb-64 pt-4"
      >
        <Etiqueta
          paso={paso}
          indice={enRepaso ? enRepaso[0] : indice}
          repaso={Boolean(repaso)}
          bandera={conBandera ? { marcada, onAlternar: () => alternarBandera(leccion.id, claveVista) } : null}
        />
        <h1 className="font-titulo text-2xl font-bold leading-tight tracking-tight sm:text-4xl">{paso.titulo}</h1>
        {paso.intro && (
          <p className="text-lg leading-relaxed text-zinc-600">
            <Rich>{paso.intro}</Rich>
          </p>
        )}
        {Componente ? (
          <RondaActual.Provider value={avisarRonda}>
            <Componente
              paso={paso}
              leccionId={leccion.id}
              setAccion={setAccion}
              siguiente={siguiente}
              completar={completar}
              fallo={fallo}
            />
          </RondaActual.Provider>
        ) : (
          <p className="text-fijate-tinta">Tipo de paso desconocido: {paso.tipo}</p>
        )}
      </motion.main>

      <BarraAccion accion={boton} navegacion={navegacion} acento={acento} />
    </div>
  )
}

/**
 * «Antes te conviene» (prerrequisitos suaves): bombilla de oro, las lecciones que faltan (cada fila lleva a la suya) y
 * tres salidas: ir a la primera que falta, «¿Ya lo sabes?» (prueba rápida de lo que pide: si aciertas, la saltas y
 * vuelves aquí) y seguir con esta lección de todos modos.
 */
function AntesTeConviene({ leccion, faltan, acento, onSalir, onSeguir }) {
  const primera = faltan[0]
  const idPrueba = pruebaRequisitos(leccion.id)
  const conPrueba = pendientes(datosPrueba(idPrueba), getProgreso()).length > 0
  const acentoPrimera = acentoLeccion(primera) ?? 'var(--color-zinc-900)'
  return (
    <div className="flex min-h-dvh flex-col" data-antes-te-conviene={leccion.id}>
      <header className="pointer-events-none sticky top-0 z-10">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 pt-3 pb-2">
          <Pulsable
            onClick={onSalir}
            aria-label="Salir de la lección"
            className={`pointer-events-auto grid size-11 shrink-0 place-items-center rounded-full text-zinc-700 ${VIDRIO}`}
          >
            <Cerrar className="size-6" />
          </Pulsable>
        </div>
      </header>

      <motion.main variants={lista} initial="oculta" animate="visible" className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-5 pb-12 pt-4">
        <motion.p
          variants={itemLista}
          className="-mb-2 inline-flex items-center gap-2 self-start rounded-full bg-zinc-100 py-1 pr-3 pl-2.5 text-sm font-bold text-zinc-700"
        >
          <span className="font-dato" style={{ color: tinta(acento ?? 'var(--color-zinc-900)') }}>
            {codigoLeccion(leccion.id)}
          </span>
          {leccion.titulo}
        </motion.p>
        <motion.h1 variants={itemLista} className="flex items-center gap-3 font-titulo text-3xl font-bold leading-tight tracking-tight text-fijate-tinta sm:text-4xl">
          <Bombilla className="size-9 shrink-0" />
          Antes te conviene
        </motion.h1>

        <motion.ul variants={lista} className="flex flex-col gap-2">
          {faltan.map((id) => {
            const l = getLeccion(id)
            const a = acentoLeccion(id) ?? 'var(--color-zinc-900)'
            return (
              <motion.li key={id} variants={itemLista}>
                <Pulsable
                  tipo="tarjeta"
                  href={rutas.leccion(id)}
                  data-requisito={id}
                  className="flex min-h-20 w-full items-center gap-3 rounded-3xl border-2 border-fijate bg-fijate-suave px-3 py-3 text-left"
                >
                  <span
                    className="grid size-12 shrink-0 place-items-center rounded-2xl font-dato text-base font-medium"
                    style={{ backgroundColor: claro(a), color: tinta(a) }}
                  >
                    {codigoLeccion(id)}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-lg font-semibold leading-snug text-zinc-900">{l?.titulo}</span>
                    <span className="text-sm text-zinc-500">
                      ~{l?.minutos} min · {l?.pasos.length} pasos
                    </span>
                  </span>
                  <span aria-hidden className="pr-1 text-2xl text-zinc-400">
                    ›
                  </span>
                </Pulsable>
              </motion.li>
            )
          })}
        </motion.ul>

        <motion.div variants={itemLista} className="mt-auto flex flex-col gap-3">
          <Pulsable
            href={rutas.leccion(primera)}
            data-ir-requisito={primera}
            className="grid min-h-14 place-items-center rounded-2xl px-6 text-center text-lg font-semibold text-blanco"
            style={{ backgroundColor: oscuro(acentoPrimera) }}
          >
            Ir a la {codigoLeccion(primera)}
          </Pulsable>
          {conPrueba && (
            <Pulsable
              href={rutas.prueba(idPrueba)}
              data-ya-lo-sabes
              className="grid min-h-14 place-items-center rounded-2xl border-2 border-zinc-200 bg-white px-6 text-lg font-semibold text-zinc-800"
            >
              ¿Ya lo sabes?
            </Pulsable>
          )}
          <Pulsable onClick={onSeguir} data-seguir className="min-h-12 rounded-2xl px-6 text-base font-medium text-zinc-500">
            Seguir con la {codigoLeccion(leccion.id)}
          </Pulsable>
        </motion.div>
      </motion.main>
    </div>
  )
}

/** Píldora de vidrio con la barra de pasos; en modo administrador es un botón (abre «Ir al paso»). */
function BarraPasos({ admin, onAbrir, children }) {
  const clase = `flex h-11 min-w-0 flex-1 items-center gap-3 rounded-full pl-4 pr-3 ${VIDRIO}`
  if (!admin) return <div className={clase}>{children}</div>
  return (
    <Pulsable onClick={onAbrir} aria-label="Ir a otro paso (modo administrador)" aria-haspopup="dialog" className={`pointer-events-auto ${clase}`}>
      {children}
    </Pulsable>
  )
}

/** Hoja «Ir al paso» (modo administrador): anterior / siguiente y la lista de pasos con su tipo. */
function IrAlPaso({ pasos, indice, onIr }) {
  const total = pasos.length
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h2 className="font-titulo text-2xl font-bold tracking-tight">Ir al paso</h2>
        <p className="text-sm text-zinc-500">
          Modo administrador · paso <span className="font-dato tabular-nums">{indice + 1}/{total}</span>
        </p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Pulsable
          onClick={() => onIr(indice - 1)}
          disabled={indice === 0}
          className="min-h-12 rounded-2xl border-2 border-zinc-200 bg-white px-4 text-base font-semibold text-zinc-900 disabled:text-zinc-400"
        >
          ‹ Anterior
        </Pulsable>
        <Pulsable
          onClick={() => onIr(indice + 1)}
          disabled={indice === total - 1}
          className="min-h-12 rounded-2xl bg-zinc-900 px-4 text-base font-semibold text-white disabled:bg-zinc-300 disabled:text-zinc-500"
        >
          Siguiente ›
        </Pulsable>
      </div>
      <ol className="flex flex-col gap-2">
        {pasos.map((paso, i) => {
          const e = etiquetaPaso(paso, i)
          const tipo = e ? (e.ejercicio ? `${e.texto} · ${e.ejercicio}` : e.texto) : paso.tipo === 'siente' ? '¿Qué se siente?' : 'Explicación'
          const actual = i === indice
          return (
            <li key={i}>
              <Pulsable
                tipo="tarjeta"
                onClick={() => onIr(i)}
                aria-current={actual ? 'step' : undefined}
                data-foco={actual || undefined}
                className={`flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 px-3 py-2 text-left ${actual ? 'border-zinc-900 bg-white' : 'border-zinc-200 bg-white'}`}
              >
                <span
                  className={`grid size-9 shrink-0 place-items-center rounded-full font-dato text-sm font-medium tabular-nums ${actual ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-700'}`}
                >
                  {i + 1}
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="text-base font-semibold leading-snug text-zinc-900">{paso.titulo}</span>
                  <span className="text-sm text-zinc-500">{tipo}</span>
                </span>
              </Pulsable>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/**
 * Una pregunta del paso, sola (para el repaso del final): el paso con solo la ronda `r` (en `rondas` o en
 * `objetivo.rondas`). Un paso sin rondas se repite entero.
 */
const memoRonda = new WeakMap() // paso → { r: paso con solo esa ronda }
function pasoActual(leccion, indice, enRepaso) {
  if (!enRepaso) return leccion.pasos[indice]
  const [p, r] = enRepaso
  const original = leccion.pasos[p]
  const porRonda = memoRonda.get(original) ?? {}
  memoRonda.set(original, porRonda)
  return (porRonda[r] ??= soloRonda(original, r))
}


/**
 * Etiqueta del paso: ícono de su actividad + nombre del ejercicio (catálogo de INTERACCIONES.md),
 * p. ej. «Oído · Escuchar y elegir». Las explicaciones no llevan etiqueta.
 * En el repaso del final, delante va «Repaso» con su ícono, en rojo; en el repaso de Apuntes (`repaso: 'apuntes'`), con la
 * bandera.
 * `paso.pista` (pedido del usuario): al lado, un botoncito de bombilla (oro = pista) que despliega el texto debajo;
 * tocarlo otra vez lo recoge.
 */
export function Etiqueta({ paso, indice, repaso = false, bandera = null }) {
  const [verPista, setVerPista] = useState(false)
  const e = etiquetaPaso(paso, indice)
  if (!e) return null
  const Icono = ICONO_ACTIVIDAD[e.actividad]
  return (
    <div className="-mb-2 flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <p className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 py-1 pr-3 pl-2.5 text-sm font-bold text-zinc-700">
          {repaso && (
            <span className="inline-flex items-center gap-1 text-mal-tinta" data-etiqueta-repaso>
              {repaso === 'apuntes' ? <Bandera llena className="size-[18px]" /> : <Repaso className="size-[18px]" />}
              Repaso ·
            </span>
          )}
          {!repaso && <Icono className="size-[18px]" />}
          {e.ejercicio ? `${e.texto} · ${e.ejercicio}` : e.texto}
        </p>
        {paso.pista && (
          <Pulsable
            onClick={() => setVerPista((v) => !v)}
            aria-label={verPista ? 'Ocultar la pista' : 'Ver la pista'}
            aria-expanded={verPista}
            data-boton-pista
            className={`grid size-11 shrink-0 place-items-center rounded-full transition-colors duration-200 ${
              verPista ? 'bg-fijate text-zinc-900' : 'bg-fijate-suave text-fijate-tinta'
            }`}
          >
            <Bombilla className="size-[22px]" />
          </Pulsable>
        )}
        {bandera && <BotonBandera {...bandera} />}
      </div>
      {paso.pista && verPista && (
        <motion.p
          data-pista
          initial={{ opacity: 0, y: -6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={RESORTE.suave}
          className="origin-top-left rounded-2xl bg-fijate-suave px-4 py-3 text-base leading-snug text-fijate-tinta"
        >
          <Rich>{paso.pista}</Rich>
        </motion.p>
      )}
    </div>
  )
}

/**
 * BANDERA de la pregunta (progress/banderas.js; pedido del usuario, 2026-12-18): círculo `size-11` junto a la
 * etiqueta (y a la bombilla). Sin marcar, gris con el contorno; marcada, rojo suave con la tela llena, y ondea al
 * ponerse (también cuando se pone sola, al salir la pregunta en rojo). Tocarla la pone o la quita.
 */
function BotonBandera({ marcada, onAlternar }) {
  const reducir = useReducedMotion()
  return (
    <Pulsable
      onClick={onAlternar}
      aria-pressed={marcada}
      aria-label={marcada ? 'Quitar la bandera de esta pregunta' : 'Marcar esta pregunta para repasarla'}
      data-boton-bandera={marcada ? 'marcada' : 'libre'}
      className={`grid size-11 shrink-0 place-items-center rounded-full transition-colors duration-200 ${
        marcada ? 'bg-mal-suave text-mal-tinta' : 'bg-zinc-100 text-zinc-500'
      }`}
    >
      <motion.span
        key={marcada ? 'si' : 'no'}
        className="grid origin-bottom-left place-items-center"
        initial={marcada && !reducir ? { rotate: -22, scale: 0.8 } : false}
        animate={{ rotate: 0, scale: 1 }}
        transition={RESORTE.rebote}
      >
        <Bandera llena={marcada} className="size-[22px]" />
      </motion.span>
    </Pulsable>
  )
}

/**
 * Barra de abajo con el botón grande (también la usa el entrenamiento de oído). Materiales (pedido del usuario):
 * el PANEL es sólido (superficie) y el BOTÓN es de vidrio. Debajo del vidrio hay un tinte de color que se extiende con
 * cada cambio, así parece que el vidrio cambia de color: gris claro = desactivado, oscuro = listo, verde = acierto
 * (con un SALTO al pasar de desactivado a listo). El mensaje de bien / fíjate va sólido encima.
 *
 * `navegacion` (solo en las lecciones): el botón es también un control para pasar de paso (useGestoBoton): al
 * deslizar sobre él (o mantener 0,5 s un borde) entra la flechita desde ese borde, con un brillo negro (atrás) o
 * verde (siguiente), y la palabra del centro gira como un carrusel a «Atrás» o «Continuar». Al soltar en «suelta
 * para ir», pasa y el color del paso nuevo se extiende desde ese lado. { puede(dir) → bool, ir(dir), invertido }.
 */
export function BarraAccion({ accion, navegacion = null, acento = null }) {
  const { feedback } = accion
  // Sin retroalimentación posible (explicaciones, «Empezar»…): solo el botón de vidrio, flotando, sin el panel
  // (pedido del usuario). Su color es un poco translúcido y desenfoca lo de detrás: se nota que es vidrio.
  const flotante = Boolean(accion.flotante) && !feedback && !accion.ayuda
  const { vidrio: material, contraste } = useOpciones()
  // Siempre translúcido (pedido del usuario: «como el de Empezar»): el botón flota debajo de la tarjeta de información,
  // así siempre hay algo detrás que se ve. En «Opaco», sólido.
  // Sólido también si el teléfono pide reducir la transparencia o con contraste alto.
  const translucido = !vidrioOpaco(material) && !contrasteAlto(contraste)
  // Presionado (pedido del usuario, 14 nov): el botón sigue siendo de vidrio —mismo color translúcido, vidrio y
  // reflejo—; solo se hunde (`Pulsable`). Antes se volvía mate.
  const bien = feedback?.tipo === 'bien'
  const listo = !accion.disabled
  const color = !listo ? 'apagado' : bien ? 'bien' : 'listo'
  const salto = useAnimationControls()
  const antes = useRef(listo)
  useEffect(() => {
    if (listo && !antes.current) salto.start({ ...SALTO, transition: { duration: 0.35 } })
    antes.current = listo
  }, [listo, salto])

  // Lado desde el que se pasó de paso con el gesto: el color del paso nuevo se extiende desde ahí (un momento).
  const origen = useRef(null)
  const { gesto: actual, cubre, dedoX, dedoY, handlers } = useGestoBoton({
    puede: (dir) => Boolean(navegacion?.puede(dir)),
    ir: (dir, lado) => {
      origen.current = { lado, hasta: performance.now() + 600 }
      navegacion?.ir(dir)
    },
    invertido: navegacion?.invertido,
    activo: Boolean(navegacion),
  })
  // El último gesto, para que todo se vaya donde estaba (sin saltar de lado ni de color) mientras vuelve.
  const ultimo = useRef(actual)
  if (actual.modo) ultimo.current = actual
  const gesto = ultimo.current
  const visible = actual.modo === 'carga' || actual.modo === 'desliza' || actual.modo === 'mantiene'
  // Mientras se jala, solo entra la flechita. Al llegar a «suelta para ir» (y si se puede pasar), TODO A LA VEZ y con
  // el mismo resorte (pedido del usuario): la palabra gira (Rotulo), el color del botón se vuelve transparente y queda
  // el vidrio gris claro de «desactivado» (el texto pasa a oscuro) y aparece el brillo. `fase`: 0…1.
  const reducir = useReducedMotion()
  const activa = visible && gesto.puede && gesto.listo ? 1 : 0
  const fase = useMotionValue(activa)
  useEffect(() => {
    if (reducir) return fase.set(activa)
    const a = animate(fase, activa, RESORTE.pulsar)
    return () => a.stop()
  }, [activa, fase, reducir])
  // Si la palabra no cambia (el botón ya dice «Continuar», verde o negro, y se va al siguiente), la tarjeta conserva su
  // color y el brillo es blanco (el del texto del botón).
  const misma = PALABRA[gesto.dir] === accion.label
  const mismaRef = useRef(misma)
  mismaRef.current = misma
  const opTarjeta = useTransform(fase, (f) => (mismaRef.current ? 1 : 1 - f))
  const mezcla = useTransform(fase, (f) => (mismaRef.current ? 0 : f * 100))

  // En computadora (pedido del usuario): Enter presiona el botón (Comprobar / Continuar), salvo escribiendo en un campo
  // o con una hoja abierta. Se toma aunque el foco esté en una opción, para no volver a tocarla.
  const accionRef = useRef(accion)
  accionRef.current = accion
  useEffect(() => {
    const alTeclado = (e) => {
      if (e.key !== 'Enter' || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      const t = e.target
      if (t?.closest?.('input, textarea, select, [contenteditable="true"], [role="dialog"]')) return
      if (document.querySelector('[role="dialog"]')) return
      const a = accionRef.current
      e.preventDefault()
      if (!a.disabled && a.onClick) a.onClick()
    }
    window.addEventListener('keydown', alTeclado)
    return () => window.removeEventListener('keydown', alTeclado)
  }, [])

  return (
    <div data-barra-accion className="pointer-events-none fixed inset-x-0 bottom-0 z-10 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div
        data-panel={flotante ? 'flotante' : 'panel'}
        className="relative mx-auto flex max-w-2xl flex-col gap-2 p-2.5"
      >
        {/* La información (pista y retroalimentación) va en su tarjeta sólida (superficie); el botón de vidrio flota
            debajo, aparte (pedido del usuario: translúcido como «Empezar»). */}
        {!flotante && (
          <motion.div
            data-tarjeta-info
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={RESORTE.suave}
            className="pointer-events-auto relative flex flex-col gap-2 rounded-[1.625rem] border border-zinc-200 bg-white p-2 shadow-[0_8px_28px_rgb(16_18_28/0.14)] dark:shadow-[0_8px_28px_rgb(0_0_0/0.5)]"
          >
        {feedback && <Retroalimentacion key={feedback.tipo + feedback.titulo + feedback.texto} feedback={feedback} acento={acento} />}
        {accion.ayuda && <p className="relative px-2 py-1 text-center text-sm font-medium text-zinc-600">{accion.ayuda}</p>}
          </motion.div>
        )}
        <motion.div animate={salto} className="pointer-events-auto relative">
          {/* Zona del gesto: recibe los toques aunque el botón esté desactivado (volver atrás siempre se puede). */}
          <div
            {...(navegacion ? handlers : {})}
            data-boton-accion
            data-color={color}
            data-gesto={actual.modo ?? undefined}
            data-gesto-lado={actual.modo ? (actual.lado < 0 ? 'izquierda' : 'derecha') : undefined}
            data-gesto-puede={actual.modo ? String(actual.puede) : undefined}
            data-gesto-listo={actual.modo ? String(actual.listo) : undefined}
            className="relative select-none rounded-2xl shadow-[0_8px_24px_rgb(16_18_28/0.20)] [-webkit-touch-callout:none] dark:shadow-[0_8px_24px_rgb(0_0_0/0.55)]"
            style={{ touchAction: 'pan-y' }}
          >
            <Pulsable
              onClick={accion.onClick}
              disabled={accion.disabled}
              className={`relative isolate grid min-h-14 w-full place-items-center overflow-hidden rounded-2xl px-6 text-lg font-semibold ${accion.disabled ? 'pointer-events-none' : ''}`}
            >
              {/* Todo va DENTRO del botón: al presionarlo se encoge junto con él y nada se sale. */}
              {/* Debajo, el vidrio claro de «desactivado»: con el gesto, el color se desvanece y queda este. */}
              {/* Flotando (sin panel), el vidrio deja ver lo que pasa por detrás: poco desenfoque y más saturación y contraste
                  (pedido del usuario: que se resalte lo de detrás con el mismo color y opacidad). */}
              {translucido && <span aria-hidden data-desenfoque className="absolute inset-0 backdrop-blur-[5px] backdrop-saturate-[2.6] backdrop-contrast-[1.6]" />}
              <motion.span
                aria-hidden
                data-translucido={translucido || undefined}
                className="absolute inset-0"
                initial={false}
                animate={{ opacity: translucido ? OPACIDAD_FLOTANTE : 1 }}
                transition={{ duration: 0.25 }}
              >
                <span aria-hidden className="absolute -inset-3 bg-zinc-200" />
                <motion.span aria-hidden data-tarjeta className="absolute inset-0" style={{ opacity: opTarjeta }}>
                  <TarjetaColor color={color} origen={origen} />
                </motion.span>
              </motion.span>
              <Brillo gesto={gesto} activa={activa} fase={fase} dedoX={dedoX} dedoY={dedoY} tono={misma ? TEXTO_BOTON[color] : tonoGesto(gesto)} />
              <span aria-hidden className={`absolute inset-0 rounded-2xl ${VIDRIO_BOTON}`} />
              <span aria-hidden data-reflejo className={REFLEJO_BOTON} />
              <Rotulo label={accion.label} gesto={gesto} mezcla={mezcla} base={TEXTO_BOTON[color]} />
              <Flechita gesto={gesto} visible={visible} cubre={cubre} invertido={Boolean(navegacion?.invertido)} color={colorFlecha(gesto, activa, misma, color)} />
            </Pulsable>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

/**
 * `feedback.boton` ({ etiqueta, onClick }): botón chico a la derecha del título.
 * El mensaje de bien (verde, ✓), fíjate (oro, bombilla: se puede intentar otra vez) o error (rojo, ícono Repaso: falló
 * dos veces, cuenta como mal). Con `plegable` (pedido del usuario: al tocar una nota equivocada solo «Esa es Fa4.»), la
 * explicación se despliega al tocar la tarjeta y se recoge al tocarla otra vez o al tocar cualquier otra parte.
 */
function Retroalimentacion({ feedback, acento = null }) {
  const { tipo } = feedback
  const plegable = Boolean(feedback.plegable && feedback.texto)
  const [abierta, setAbierta] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    if (!abierta) return
    const fuera = (e) => {
      if (!ref.current?.contains(e.target)) setAbierta(false)
    }
    document.addEventListener('pointerdown', fuera, true)
    return () => document.removeEventListener('pointerdown', fuera, true)
  }, [abierta])
  const color = tipo === 'bien' ? 'bg-bien-suave text-bien-tinta' : tipo === 'error' ? 'bg-mal-suave text-mal-tinta' : 'bg-fijate-suave text-fijate-tinta'
  const Icono = tipo === 'bien' ? Check : tipo === 'error' ? Repaso : Bombilla
  const verTexto = feedback.texto && (!plegable || abierta)
  const contenido = (
    <>
      <p className="flex items-center gap-2 text-base font-bold leading-snug">
        <Icono className="size-5" />
        <span className="flex-1">{feedback.titulo}</span>
        {/* Botón chico a la derecha (p. ej. «¿Por qué?» de «Toca el acorde»): abre una explicación. */}
        {feedback.boton && !plegable && (
          <Pulsable
            onClick={feedback.boton.onClick}
            data-boton-feedback
            className="-my-1 min-h-9 shrink-0 rounded-full border-2 border-current/25 bg-white/70 px-3 text-sm font-bold"
          >
            {feedback.boton.etiqueta}
          </Pulsable>
        )}
        {plegable && (
          <motion.span aria-hidden initial={false} animate={{ rotate: abierta ? 180 : 0 }} transition={RESORTE.pulsar} className="grid size-6 place-items-center">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </motion.span>
        )}
      </p>
      {verTexto && (
        <motion.p
          initial={plegable ? { opacity: 0, y: -4 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={RESORTE.suave}
          className="text-left text-base leading-snug"
        >
          <Rich>{feedback.texto}</Rich>
        </motion.p>
      )}
      {/* Cerrada, la explicación sigue ahí para los lectores de pantalla. */}
      {plegable && !abierta && (
        <span className="sr-only">
          <Rich>{feedback.texto}</Rich>
        </span>
      )}
    </>
  )
  const clase = `relative flex max-h-36 w-full flex-col gap-0.5 overflow-y-auto rounded-2xl px-4 py-3 text-left ${color}`
  // MINI PIANO de la respuesta (`feedback.piano`, components/MiniPianoRespuesta.jsx): debajo de la explicación, en la
  // misma tarjeta de color. Solo lo mandan los ejercicios cuando la respuesta ya se ve (bien o rojo).
  const piano = plegable ? null : (feedback.piano ?? null)
  // CURVA DEL COMPRESOR que sonó (`feedback.compresor` = { umbral, ratio, rodilla }; modo Dinámica de Oído), a la derecha.
  const curva = plegable ? null : (feedback.compresor ?? null)
  // LA REVERB que sonó (`feedback.espacio`; modo Espacio de Oído, P2.7), en el mismo sitio.
  const espacio = plegable ? null : (feedback.espacio ?? null)
  // LOS ECOS que sonaron (`feedback.ecos`; nivel 6 de Espacio, P2.8), también ahí.
  const ecos = plegable ? null : (feedback.ecos ?? null)
  // LA CURVA de la saturación que sonó (`feedback.color`; nivel 7 de Dinámica, P2.9).
  const saturado = plegable ? null : (feedback.color ?? null)
  // CÓMO RESPIRA lo agachado (`feedback.respira`; nivel 8 de Dinámica, P2.10).
  const respira = plegable ? null : (feedback.respira ?? null)
  // LO QUE SE MUEVE (`feedback.modula`; la P2.11 y el nivel 7 de Espacio): la copia o los huecos.
  const modula = plegable ? null : (feedback.modula ?? null)
  // LA ONDA que sonó (`feedback.onda`; la P3.1 y el modo Timbre): su forma y su receta.
  const onda = plegable ? null : (feedback.onda ?? null)
  // LO QUE SE MOVIÓ en el escenario (`feedback.mezcla` = { antes, ahora }; la P4.1 y el modo Mezcla), o de dónde sale un envío ({ envio: { id, antes } }; P4.2), la forma de un golpe ({ kit: { id, antes, ahora } }; P4.3) o una toma de voz ({ voz: { antes, ahora } }; P4.4), o lo que queda en una bocina ({ queda: { falla, dif } }; P4.5), o cuánto se separó de la referencia ({ balance: x }; P4.6), o dos másters con sus LUFS ({ master: [x, x] }; P4.7), o lo que perdió un archivo ({ archivo: { que, dif } }; P4.8), o la forma de una canción ({ silueta: mapa }; P5.1) o su arco ({ arco: altos }; P5.2) o sus capas ({ capas: { quien, cambia } }; P5.3), o una canción con lo que falla en oro ({ cancion: { cancion, marca } }; P5.5).
  const mezcla = plegable ? null : (feedback.mezcla ?? null)
  return (
    <motion.div
      ref={ref}
      role="status"
      data-feedback={tipo}
      data-plegable={plegable ? (abierta ? 'abierta' : 'cerrada') : undefined}
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={RESORTE.suave}
    >
      {plegable ? (
        <Pulsable tipo="tarjeta" onClick={() => setAbierta((a) => !a)} aria-expanded={abierta} className={clase}>
          {contenido}
        </Pulsable>
      ) : curva || espacio || ecos || saturado || respira || modula || onda || mezcla ? (
        <div className={`flex items-start gap-3 rounded-2xl px-4 py-3 ${color}`}>
          <div className="flex max-h-36 min-w-0 flex-1 flex-col gap-0.5 overflow-y-auto text-left">{contenido}</div>
          <div className="w-24 shrink-0 rounded-xl bg-white p-1" data-curva-respuesta>
            {mezcla ? (
              mezcla.loop ? <LoopChico {...mezcla.loop} /> : mezcla.bajo ? <BajoChico {...mezcla.bajo} /> : mezcla.hilos ? <HilosChico {...mezcla.hilos} /> : mezcla.frase ? <FraseChica {...mezcla.frase} /> : mezcla.motivo ? <MotivoChico {...mezcla.motivo} /> : mezcla.linea ? <LineaChica {...mezcla.linea} alto={72} /> : mezcla.sobre ? <SobreChico {...mezcla.sobre} /> : mezcla.cancion ? <CancionChica {...mezcla.cancion} /> : mezcla.clima ? <CambioChico {...mezcla.clima} /> : mezcla.capas ? <CapasChico {...mezcla.capas} /> : mezcla.arco ? <ArcoChico altos={mezcla.arco} /> : mezcla.silueta ? <Silueta mapa={mezcla.silueta} /> : mezcla.archivo ? <ArchivoChico valores={mezcla.archivo} /> : mezcla.master ? <MasterChico valores={mezcla.master} /> : mezcla.balance ? <BalanceChico valores={mezcla.balance} /> : mezcla.queda ? <QuedaChico valores={mezcla.queda} /> : mezcla.voz ? <OndaChica valores={mezcla.voz} /> : mezcla.kit ? <GolpesChico valores={mezcla.kit} /> : mezcla.envio ? <DibujoEnvio {...mezcla.envio} chico /> : <EscenarioChico valores={mezcla} />
            ) : onda ? (
              <DibujoOnda valores={onda} color={acento ?? 'var(--color-produccion)'} chica receta />
            ) : curva ? (
              <CurvaCompresor valores={curva} color={acento ?? 'var(--color-produccion)'} chica />
            ) : modula ? (
              <DibujoModula valores={modula} color={acento ?? 'var(--color-produccion)'} chica />
            ) : respira ? (
              <DibujoRespira valores={respira} color={acento ?? 'var(--color-produccion)'} chica />
            ) : saturado ? (
              <DibujoColor valores={saturado} color={acento ?? 'var(--color-produccion)'} chica />
            ) : ecos ? (
              <DibujoEcos valores={ecos} color={acento ?? 'var(--color-produccion)'} chica />
            ) : (
              <DibujoEspacio valores={espacio} color={acento ?? 'var(--color-produccion)'} chica />
            )}
          </div>
        </div>
      ) : piano ? (
        <div className={`flex flex-col gap-2.5 rounded-2xl px-4 pt-3 pb-3 ${color}`}>
          <div className="flex max-h-28 flex-col gap-0.5 overflow-y-auto text-left">{contenido}</div>
          <MiniPianoRespuesta piano={piano} acento={acento ?? 'var(--color-zinc-900)'} />
        </div>
      ) : (
        <div className={clase}>{contenido}</div>
      )}
    </motion.div>
  )
}

/** Opacidad del color del botón cuando flota sin panel: deja ver (desenfocado) lo que pasa por detrás. */
const OPACIDAD_FLOTANTE = 0.76
const TEXTO_BOTON = { apagado: 'var(--color-zinc-500)', listo: 'var(--color-white)', bien: 'var(--color-blanco)' }
const COLOR_BOTON = { apagado: 'var(--color-zinc-200)', listo: 'var(--color-zinc-900)', bien: 'var(--color-bien-relleno)' }
// El tinte nuevo es un óvalo con borde degradado (sólido hasta el 55 % del radio). Desde el centro, a escala CUBRE la
// parte sólida ya tapa las esquinas (√2 / 0,55 ≈ 2,6); desde un lado (óvalo el doble de ancho centrado en ese borde),
// a escala CUBRE_LADO.
const SOLIDO = 55
const CUBRE = 2.7
const CUBRE_LADO = 2.6
const PALABRA = { 1: 'Continuar', '-1': 'Atrás' } // palabra del gesto según la dirección del paso
const SIGUE_DEDO = { x: 0.12, max: 28, y: 0.4, maxY: 12 } // cuánto sigue el brillo al dedo
// Óvalo vertical del brillo (llena la esquina): mide `ancho` × `alto` px, centrado `dentro` px hacia dentro del borde.
const BRILLO_ESQUINA = { ancho: 96, alto: 124, dentro: 6 }
const SIGUE_ESQUINA = { x: 0.35, y: 0.15, maxY: 5 } // sigue al dedo menos que el horizontal
const ANCHO_BRILLO = 240 // px del brillo de la flechita (centrado en el borde: se ve la mitad, ~120 px)
const CARRUSEL = 150 // px que se desplazan las palabras del carrusel (más que una palabra: nunca se enciman)

/**
 * La tarjeta de color bajo el vidrio del botón. Cada cambio de estado pone encima un tinte nuevo (CapaTinte): un óvalo
 * con el borde degradado (radial) que crece (RESORTE.tinte) hasta cubrir el botón; nunca un rectángulo plano. Nace en
 * el centro o, si se acaba de pasar de paso con el gesto, en el lado de la flechita. Al terminar, las de debajo se
 * quitan (respaldo: 1,5 s). Con reducir movimiento, fundido. Sobresale 12 px arriba y abajo (el botón la recorta).
 */
function TarjetaColor({ color, origen }) {
  const [capas, setCapas] = useState(() => [{ id: 0, color, nueva: false, desde: 0 }])
  const ultimo = capas[capas.length - 1]
  if (ultimo.color !== color) {
    const o = origen.current
    const desde = o && performance.now() < o.hasta ? o.lado : 0
    setCapas((c) => [...c.slice(-2), { id: ultimo.id + 1, color, nueva: true, desde }])
  }
  const cubierta = useCallback((id) => setCapas((cs) => (cs.length > 1 && cs[cs.length - 1].id === id ? cs.slice(-1) : cs)), [])
  useEffect(() => {
    if (capas.length < 2) return
    const t = setTimeout(() => setCapas((cs) => cs.slice(-1)), 1500)
    return () => clearTimeout(t)
  }, [capas])
  return capas.map((c) =>
    c.nueva ? (
      <CapaTinte key={c.id} color={c.color} desde={c.desde} onCubre={() => cubierta(c.id)} />
    ) : (
      <span key={c.id} aria-hidden data-tarjeta-color={c.color} className="absolute -inset-3" style={{ backgroundColor: COLOR_BOTON[c.color] }} />
    ),
  )
}

/**
 * Una capa nueva del tinte: crece con una animación imperativa al montarse (el `initial` de motion no se aplica a lo
 * que se monta dentro de la página, que está en un AnimatePresence con initial={false}). `desde`: 0 = el centro;
 * −1 / +1 = el borde izquierdo / derecho (el óvalo mide el doble de ancho y se centra en ese borde).
 * Con reducir movimiento, solo se funde.
 */
function CapaTinte({ color, desde, onCubre }) {
  const ref = useRef(null)
  const reducir = useReducedMotion()
  const alCubrir = useRef(onCubre)
  alCubrir.current = onCubre
  const fin = desde ? CUBRE_LADO : CUBRE
  const inicio = desde ? 0.06 : 0.12
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const a = reducir
      ? animate(el, { opacity: [0, 1] }, { duration: 0.2 })
      : animate(el, { scale: [inicio, fin], opacity: [0, 1] }, { ...RESORTE.tinte, opacity: { duration: 0.12 } })
    let viva = true
    a.then(() => viva && alCubrir.current?.())
    return () => {
      viva = false
      a.stop()
    }
  }, [reducir, inicio, fin])
  const caja = desde < 0 ? { left: '-100%', width: '200%' } : desde > 0 ? { left: 0, width: '200%' } : { left: '-0.75rem', right: '-0.75rem' }
  return (
    <span
      ref={ref}
      aria-hidden
      data-tarjeta-color={color}
      data-tinte-desde={desde < 0 ? 'izquierda' : desde > 0 ? 'derecha' : 'centro'}
      className="absolute -inset-y-3"
      style={{ ...caja, backgroundImage: `radial-gradient(closest-side, ${COLOR_BOTON[color]} ${SOLIDO}%, transparent)`, transform: `scale(${reducir ? fin : inicio})`, opacity: 0 }}
    />
  )
}

/**
 * Palabra del botón con carrusel (pedido del usuario): mientras se desliza (o se mantiene un borde) y se puede pasar,
 * al llegar a «suelta para ir» la palabra de siempre se va hacia donde va el dedo y entra «Atrás» o «Continuar» desde
 * el lado de la flechita; si el dedo vuelve, regresa la de siempre. Nunca se queda entre dos: siempre gana una. Al
 * pasar, sigue girando: la palabra del paso nuevo entra por el lado del gesto. Su color va del de siempre al oscuro
 * (`zinc-900`) según el botón se vuelve transparente (`mezcla`, 0…100).
 */
function Rotulo({ label, gesto, mezcla, base }) {
  const g = useRef(gesto)
  g.current = gesto
  const reducir = useReducedMotion()
  // Siempre gana una palabra (pedido del usuario: nunca a medias entre dos): la del gesto gana en cuanto soltar ya
  // pasaría («suelta para ir»); antes, la de siempre. El cambio va con RESORTE.pulsar. Si no se puede pasar, o si ya
  // dice esa palabra, no cambia.
  const gana = gesto.puede && gesto.listo && PALABRA[gesto.dir] !== label ? 1 : 0
  const pos = useMotionValue(gana)
  useEffect(() => {
    if (reducir) return pos.set(gana)
    const a = animate(pos, gana, RESORTE.pulsar)
    return () => a.stop()
  }, [gana, pos, reducir])
  // Al pasar ('pasa'), el carrusel no rebobina: la palabra sigue saliendo hacia donde iba el dedo y la del paso nuevo
  // entra por el lado del gesto.
  const sentido = () => (g.current.lado || 1) * (g.current.modo === 'pasa' ? -1 : 1)
  const xLabel = useTransform(pos, (p) => -sentido() * p * CARRUSEL)
  const opLabel = useTransform(pos, (p) => 1 - p)
  const xPalabra = useTransform(pos, (p) => sentido() * (1 - p) * CARRUSEL)
  const palabra = PALABRA[gesto.dir] ?? null
  return (
    <motion.span
      className="relative grid place-items-center transition-colors duration-200"
      style={{ '--mezcla': mezcla, color: `color-mix(in srgb, var(--color-zinc-900) calc(var(--mezcla, 0) * 1%), ${base})` }}
    >
      <motion.span data-rotulo className="col-start-1 row-start-1" style={{ x: xLabel, opacity: opLabel }}>
        {label}
      </motion.span>
      {palabra && (
        <motion.span aria-hidden data-palabra={palabra} data-gana={gana || undefined} className="col-start-1 row-start-1" style={{ x: xPalabra, opacity: pos }}>
          {palabra}
        </motion.span>
      )}
    </motion.span>
  )
}

/**
 * Color de la flechita: mientras se jala (sin brillo), el del texto del botón (se lee sobre su color; atenuado si no se
 * puede pasar). Con el brillo: si la palabra no cambia (brillo blanco), el color del botón; si cambia (botón
 * transparente con brillo verde o negro), clara sobre el brillo.
 */
function colorFlecha(gesto, activa, misma, color) {
  if (!gesto.puede) return `color-mix(in srgb, ${TEXTO_BOTON[color]} 60%, transparent)`
  if (!activa) return TEXTO_BOTON[color]
  if (misma) return COLOR_BOTON[color]
  return gesto.dir > 0 ? 'var(--color-blanco)' : 'var(--color-white)'
}

/** Tono del gesto: verde = siguiente, oscuro (negro; en tema oscuro se invierte, como el botón listo) = atrás, gris = no se puede. */
const tonoGesto = (gesto) => (!gesto.puede ? 'var(--color-zinc-400)' : gesto.dir > 0 ? 'var(--color-bien-relleno)' : 'var(--color-zinc-900)')

/**
 * Brillo de la flechita (pedido del usuario): aparece SOLO al llegar a «suelta para ir», a la vez que cambian la
 * palabra y el color (`fase`), entrando desde el borde. Va DEBAJO del vidrio y son DOS óvalos del mismo tono
 * (verde = siguiente, negro = atrás; en tema oscuro se invierte, como el botón listo):
 *  - uno HORIZONTAL ancho, centrado en el borde, que se desvanece hacia el centro y SIGUE UN POCO AL DEDO
 *    (SIGUE_DEDO: un 12 % de la distancia en x, máx. 28 px; un 40 % de su y, máx. 12 px);
 *  - uno VERTICAL en el borde, casi hasta las esquinas, que se mueve MENOS con el dedo (SIGUE_ESQUINA): así la
 *    esquina del botón se ve llena aunque el dedo suba o baje mucho (con uno solo se notaba el óvalo chato).
 */
function Brillo({ gesto, activa, fase, dedoX, dedoY, tono }) {
  const g = useRef(gesto)
  g.current = gesto
  const ref = useRef(null)
  // Cuánto se acerca al dedo (px hacia dentro desde el borde) y cuánto sale de detrás del borde según la fase.
  const sigueX = (dx, factor) => {
    const lado = g.current.lado || 1
    const ancho = ref.current?.offsetWidth ?? 320 // el del botón
    const desdeBorde = Math.max(0, lado < 0 ? dx : ancho - dx)
    return -lado * Math.min(SIGUE_DEDO.max, desdeBorde * SIGUE_DEDO.x) * factor
  }
  const fuera = (f, px) => (g.current.lado || 1) * px * (1 - f)
  const limita = (v, m) => Math.max(-m, Math.min(m, v))
  const xH = useTransform([fase, dedoX], ([f, dx]) => sigueX(dx, 1) + fuera(f, ANCHO_BRILLO / 3))
  const yH = useTransform(dedoY, (dy) => limita(dy * SIGUE_DEDO.y, SIGUE_DEDO.maxY))
  const xV = useTransform([fase, dedoX], ([f, dx]) => sigueX(dx, SIGUE_ESQUINA.x) + fuera(f, BRILLO_ESQUINA.ancho / 2))
  const yV = useTransform(dedoY, (dy) => limita(dy * SIGUE_ESQUINA.y, SIGUE_ESQUINA.maxY))
  const izquierda = gesto.lado < 0
  const borde = izquierda ? 'left' : 'right'
  return (
    <motion.span
      ref={ref}
      aria-hidden
      data-brillo={activa ? (tono.includes('bien') ? 'verde' : tono.includes('zinc-900') ? 'negro' : 'blanco') : undefined}
      className="pointer-events-none absolute inset-0"
      style={{ opacity: fase }}
    >
      <motion.span
        data-brillo-horizontal
        className="absolute top-1/2 -mt-14 h-28"
        style={{
          width: ANCHO_BRILLO,
          [borde]: -ANCHO_BRILLO / 2,
          x: xH,
          y: yH,
          backgroundImage: `radial-gradient(closest-side, ${tono}, color-mix(in srgb, ${tono} 70%, transparent) 35%, color-mix(in srgb, ${tono} 25%, transparent) 68%, transparent)`,
        }}
      />
      <motion.span
        data-brillo-vertical
        className="absolute top-1/2"
        style={{
          width: BRILLO_ESQUINA.ancho,
          height: BRILLO_ESQUINA.alto,
          marginTop: -BRILLO_ESQUINA.alto / 2,
          [borde]: -BRILLO_ESQUINA.ancho / 2 + BRILLO_ESQUINA.dentro,
          x: xV,
          y: yV,
          backgroundImage: `radial-gradient(closest-side, ${tono}, ${tono} 45%, color-mix(in srgb, ${tono} 45%, transparent) 72%, transparent)`,
        }}
      />
    </motion.span>
  )
}

/**
 * Flechita del gesto (pedido del usuario): solo el signo ‹ › en texto, sin círculo; su color lo da `colorFlecha`. ENTRA DESDE EL BORDE del que se jala siguiendo el avance y, al
 * llegar a «suelta para ir», da un REBOTE (RESORTE.rebote) para que quede claro que ya se puede soltar. Por defecto
 * apunta hacia el borde donde empieza (izquierda ‹, derecha ›); con «Invertir el gesto», al revés.
 */
function Flechita({ gesto, visible, cubre, invertido, color }) {
  const g = useRef(gesto)
  g.current = gesto
  // Entrada: desde fuera del botón hasta su sitio. Si no se puede pasar el avance es corto (goma): entra antes.
  const x = useTransform(cubre, (c) => {
    const e = Math.min(1, g.current.puede ? c : c * 5)
    return (g.current.lado || 1) * 56 * (1 - e) * (1 - e)
  })
  const izquierda = gesto.lado < 0
  const signo = izquierda !== invertido ? '‹' : '›'
  return (
    <motion.span
      aria-hidden
      data-flechita={visible ? (!gesto.puede ? 'gris' : gesto.dir > 0 ? 'siguiente' : 'atras') : undefined}
      data-signo={visible ? signo : undefined}
      className={`pointer-events-none absolute inset-y-0 grid w-16 place-items-center pb-1 text-3xl leading-none font-bold transition-colors duration-150 ${izquierda ? 'left-0' : 'right-0'}`}
      style={{ x, color }}
      initial={false}
      animate={{ opacity: visible ? 1 : 0, scale: visible && gesto.listo ? 1.25 : 1 }}
      transition={{ ...(visible && gesto.listo ? RESORTE.rebote : RESORTE.pulsar), opacity: { duration: 0.15 } }}
    >
      {signo}
    </motion.span>
  )
}

function Final({ leccion, modulo, enRuta, puntos, repaso = null, xp = null, onRepetir }) {
  const suma = Object.values(puntos).reduce(
    (acc, p) => ({ aciertos: acc.aciertos + p.aciertos, total: acc.total + p.total }),
    { aciertos: 0, total: 0 },
  )
  // La siguiente lección del módulo. En una ruta no: entre lección y lección hay metas de práctica, así que el
  // botón principal es «Volver a la ruta» (allí la isla siguiente ya está abierta).
  const ruta = enRuta ? RUTAS[leccion.ruta] : null
  const lecciones = ruta ? [] : (modulo?.lecciones ?? [])
  const pos = lecciones.findIndex((l) => l.id === leccion.id)
  const proxima = lecciones[pos + 1]
  const proximaLista = proxima && leccionDisponible(proxima.id)

  return (
    <motion.main variants={lista} initial="oculta" animate="visible" className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-8 px-5 py-12">
      <motion.div variants={itemLista} className="flex flex-col items-center gap-3 text-center">
        <motion.div
          className="grid size-20 place-items-center rounded-full bg-bien-relleno text-blanco"
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 420, damping: 16, delay: 0.1 }}
          aria-hidden
        >
          <Check className="size-10" grosor={3} />
        </motion.div>
        <h1 className="font-titulo text-3xl font-bold tracking-tight sm:text-4xl">¡Lección completada!</h1>
        <p className="text-lg text-zinc-500">
          {codigoLeccion(leccion.id)} · {leccion.titulo}
        </p>
        {(suma.total > 0 || repaso) && (
          <div className="flex flex-wrap justify-center gap-2">
            {suma.total > 0 && (
              <p className="rounded-full bg-zinc-100 px-4 py-2 text-base font-medium text-zinc-700">
                {suma.aciertos} de {suma.total} a la primera
              </p>
            )}
            {repaso && (
              <p data-resultado-repaso className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-4 py-2 text-base font-medium text-zinc-700">
                <Repaso className="size-[18px] text-mal-tinta" />
                Repaso: {repaso.bien} de {repaso.total}
              </p>
            )}
          </div>
        )}
      </motion.div>

      {/* Experiencia que dio la lección: tocar la tarjeta despliega de dónde salió. */}
      {xp?.total > 0 && (
        <motion.div variants={itemLista}>
          <TarjetaXP total={xp.total} partes={xp.partes} acento={acentoLeccion(leccion.id) ?? 'var(--color-zinc-900)'} />
        </motion.div>
      )}

      {leccion.resumen && (
        <motion.section variants={itemLista} className="flex flex-col gap-3 rounded-3xl border border-zinc-200 bg-white p-5">
          <h2 className="font-titulo text-xl font-bold">Lo que aprendiste</h2>
          <motion.ul variants={lista} className="flex flex-col gap-2 text-base leading-relaxed text-zinc-600">
            {leccion.resumen.map((r, i) => (
              <motion.li key={i} variants={itemLista} className="flex gap-2">
                <span aria-hidden className="text-zinc-400">•</span>
                <span>
                  <Rich>{r}</Rich>
                </span>
              </motion.li>
            ))}
          </motion.ul>
        </motion.section>
      )}

      <motion.div variants={itemLista} className="flex flex-col gap-3">
        {/* La lección que abre el Sintetizador lleva directo a él. */}
        {[HERRAMIENTAS.sinte.leccion, '13.5', '13.6', '13.7', '13.8', '13.9', '13.10'].includes(leccion.id) && (
          <Pulsable href={rutas.sintetizador()} data-abrir-sinte className="grid min-h-14 place-items-center rounded-2xl px-6 text-lg font-semibold text-blanco" style={{ background: oscuro(acentoLeccion(leccion.id)) }}>
            Abrir el Sintetizador
          </Pulsable>
        )}
        {[HERRAMIENTAS.cortadora.leccion, '13.12'].includes(leccion.id) && (
          <Pulsable href={rutas.cortadora()} data-abrir-cortadora className="grid min-h-14 place-items-center rounded-2xl px-6 text-lg font-semibold text-blanco" style={{ background: oscuro(acentoLeccion(leccion.id)) }}>
            Abrir la Cortadora
          </Pulsable>
        )}
        {proximaLista ? (
          <Pulsable
            href={rutas.leccion(proxima.id)}
            className="grid min-h-14 place-items-center rounded-2xl bg-zinc-900 px-6 text-center text-lg font-semibold text-white"
          >
            Siguiente: {proxima.titulo}
          </Pulsable>
        ) : (
          proxima && (
            <p className="text-center text-base text-zinc-500">
              La lección {codigoLeccion(proxima.id)} ({proxima.titulo}) llega pronto.
            </p>
          )
        )}
        <Pulsable
          href={ruta ? rutas.ruta(ruta.id) : rutas.modulo(leccion.modulo)}
          className={`grid min-h-14 place-items-center rounded-2xl px-6 text-lg font-semibold ${
            proximaLista ? 'border-2 border-zinc-200 bg-white text-zinc-800' : 'bg-zinc-900 text-white'
          }`}
        >
          {ruta ? 'Volver a la ruta' : 'Volver al módulo'}
        </Pulsable>
        <Pulsable
          onClick={() => {
            window.scrollTo(0, 0)
            onRepetir()
          }}
          className="min-h-12 rounded-2xl px-6 text-base font-medium text-zinc-500"
        >
          Repetir lección
        </Pulsable>
      </motion.div>
    </motion.main>
  )
}

function NoEncontrada({ id }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-6 px-5 py-16">
      <h1 className="font-titulo text-3xl font-bold">Lección {id}</h1>
      <p className="text-lg text-zinc-500">Esta lección todavía no está disponible.</p>
      <a href={rutas.inicio()} className="grid min-h-14 place-items-center rounded-2xl bg-zinc-900 text-lg font-semibold text-white">
        Volver al inicio
      </a>
    </main>
  )
}
