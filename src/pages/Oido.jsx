import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { initPiano, limpiarOido, releaseAll } from '../audio/engine.js'
import { reproducir, seguirNotas } from '../audio/sonido.js'
import Piano from '../components/Piano.jsx'
import PianoAcorde from '../components/PianoAcorde.jsx'
import OpcionesBandas from '../components/OpcionesBandas.jsx'
import ExplicacionAcorde from '../components/ExplicacionAcorde.jsx'
import Hoja from '../ui/Hoja.jsx'
import ArranqueOido from '../components/ArranqueOido.jsx'
import FinPartida, { useMarcador } from '../components/FinPartida.jsx'
import { PildoraXP, useXPPartida } from '../components/XP.jsx'
import { areaDeAcento } from '../components/useXP.js'
import { XP, factorTiempo } from '../progress/xp.js'
import CabeceraEntrenador from '../components/CabeceraEntrenador.jsx'
import PanelEntrenamiento, { nivelesAbiertos, textoAprobado } from '../components/PanelEntrenamiento.jsx'
import Silueta from '../components/Silueta.jsx'
import { ArcoChico } from '../components/ElArco.jsx'
import { LineaChica } from '../components/LaLinea.jsx'
import { metaGuiada } from '../progress/metaGuiada.js'
import { avanceNivel, datosModo, elegirNivel, empezarSesion, registrarRespuesta, tiendaOido, useOido } from '../progress/oido.js'
import { useOpciones } from '../progress/opciones.js'
import { useProgreso } from '../progress/progreso.js'
import { rutas } from '../router.js'
import { parseNota } from '../theory/notas.js'
import {
  MODOS_OIDO,
  VIDAS_ESCALADA,
  VIDAS_INFINITAS,
  ajusteAbsoluto,
  claseDe,
  getJuego,
  getModoOido,
  nombreClase,
  notasInicialesRapido,
  octavasDe,
  quitarNotaAlAzar,
  segundosDe,
  sumarNotas,
  vidasDe,
} from '../theory/oido.js'
import { tinta } from '../ui/color.js'
import { Oreja } from '../ui/Iconos.jsx'
import { RESORTE } from '../ui/movimiento.js'
import Pulsable from '../ui/Pulsable.jsx'
import { BarraAccion } from './Leccion.jsx'

/** #/oido → panel del día; #/oido/intervalos (etc.) → práctica. */
export default function Oido({ modo: modoId }) {
  const modo = modoId ? getModoOido(modoId) : null
  if (modo) return <Entrenador key={modo.id} modo={modo} />
  return <Panel />
}

/** Panel del día: racha, meta, ejercicios y estadísticas (la pieza compartida con el entrenamiento de ritmo). */
function Panel() {
  return (
    <PanelEntrenamiento
      titulo="Entrenamiento de oído"
      descripcion="Unos 5 minutos al día. Poco pero seguido es lo que entrena el oído."
      sugerencia="Sugerencia: 2 min de intervalos, 1 de acordes y 2 de oído absoluto."
      nombre="oído"
      tienda={tiendaOido}
      modos={MODOS_OIDO}
      ruta={rutas.oido}
      Icono={Oreja}
      volver={rutas.practicar('oido')}
      etiquetaVolver="Volver a Entrenar"
    />
  )
}

// ---------------------------------------------------------------------------
// Entrenador: práctica sin fin de un modo
// ---------------------------------------------------------------------------

/** Respuesta cuando se acaba el tiempo (Contrarreloj). */
const SIN_TIEMPO = '__tiempo'

function Entrenador({ modo }) {
  const estado = useOido()
  const datos = datosModo(modo.id, estado)
  // Oído absoluto: modo de juego (Normal, Rápido, Contrarreloj) y respuesta con el piano.
  const juego = modo.juegos ? getJuego(datos.ajustes.juego, modo.juegos) : null
  // Modo Rápido: el nivel es un multiplicador y la partida lleva sus propias notas (ver JUEGOS_ABSOLUTO).
  const rapido = Boolean(juego?.multiplicador)
  const multiplicador = ajusteAbsoluto(datos.ajustes, 'multiplicador')
  const cadaAciertos = ajusteAbsoluto(datos.ajustes, 'cadaAciertos')
  const segundosPorNota = juego?.segundos ? segundosDe(datos.ajustes, juego) : null
  // { notas, aciertos }: las notas de la partida y los aciertos que lleva (cada `cadaAciertos` se suman notas).
  const [partida, setPartida] = useState(null)
  const partidaRef = useRef(null)
  const cambiarPartida = (p) => {
    partidaRef.current = p
    setPartida(p)
  }
  // Se elige en la portada (junto al nivel): responder con el piano o con botones.
  const conPiano = Boolean(modo.piano) && datos.ajustes.respuesta !== 'botones'
  const { gesto: sentidoGesto, admin } = useOpciones()
  // Dificultad (cada modo la guarda en su clave: octavas o `dificultad`) y niveles abiertos (Acordes: las séptimas
  // esperan a su lección).
  const dificultad = ajusteAbsoluto(datos.ajustes, modo.claveDificultad ?? 'octavas')
  const abiertos = nivelesAbiertos(modo, useProgreso(), admin)
  const abiertosRef = useRef(abiertos)
  abiertosRef.current = abiertos
  // Modo administrador (pedido del usuario): al sonar, la respuesta se señala (en oro, sin presionarla).
  const [sono, setSono] = useState(false)
  // Piano de respuesta: la octava que se está viendo (se conserva entre preguntas) y la tecla que se tocó.
  const [octavaVista, setOctavaVista] = useState(4)
  const [pulsada, setPulsada] = useState(null)
  // «Toca el acorde»: las teclas que tocaste y la hoja «¿Por qué?».
  const [teclasTocadas, setTeclasTocadas] = useState([])
  const [explicar, setExplicar] = useState(false)

  const [jugando, setJugando] = useState(false)
  // Fin de la partida (pedido del usuario): al quedarse sin vidas, su pantalla con el resumen.
  const marcador = useMarcador()
  // Experiencia de la partida (cada acierto suma; el desglose, en la píldora y al final).
  const xp = useXPPartida('oido')
  const [fin, setFin] = useState(null)
  const [vidas, setVidas] = useState(null)
  const [golpes, setGolpes] = useState(0)
  const vidasRef = useRef(null)
  const cambiarVidas = (v) => {
    vidasRef.current = v
    setVidas(v)
  }
  const [pregunta, setPregunta] = useState(null)
  const [respuesta, setRespuesta] = useState(null) // id elegido (SIN_TIEMPO si se acabó el tiempo)
  const [resultado, setResultado] = useState(null) // lo que devuelve registrarRespuesta
  const contador = useRef(0)
  const [limpiando, setLimpiando] = useState(false)
  const temporizador = useRef(null)
  // Bocina de arriba: en celeste mientras suena la nota.
  const [sonando, setSonando] = useState(false)
  // Contrarreloj: cuándo empieza a correr el tiempo y cuándo se acaba (ms, performance.now()).
  const [reloj, setReloj] = useState(null)
  // Ya respondida, tocar una opción la hace sonar y sus notas se iluminan en el teclado de repaso al sonar.
  const [senal, setSenal] = useState(null) // { notas, n } para la prop `senalar` del Piano
  const cancelarSenal = useRef(null)
  useEffect(() => () => cancelarSenal.current?.(), [])

  // Al abrir el modo, el nivel es el más alto al que has llegado (pedido del usuario): solo elegir y empezar.
  // (Sin pasar de los niveles abiertos: Acordes guarda las séptimas para su lección.)
  useEffect(() => {
    const d = datosModo(modo.id)
    const objetivo = Math.min(d.nivelMax, abiertosRef.current)
    if (d.nivel < objetivo || d.nivel > abiertosRef.current) elegirNivel(modo.id, objetivo, { libre: true })
  }, [modo.id])

  useEffect(() => {
    initPiano()
    return () => {
      clearTimeout(temporizador.current)
      releaseAll()
    }
  }, [])

  // Toca la nota y pone la bocina en celeste mientras suena.
  const pararSonar = useRef(null)
  const escuchar = (sonido, retraso = 0) => {
    pararSonar.current?.()
    setSonando(false)
    const dura = reproducir(sonido, { retraso }) ?? 1.5
    const a = setTimeout(() => {
      setSonando(true)
      setSono(true)
    }, retraso * 1000)
    const b = setTimeout(() => setSonando(false), (retraso + dura) * 1000)
    pararSonar.current = () => {
      clearTimeout(a)
      clearTimeout(b)
    }
  }
  useEffect(() => () => pararSonar.current?.(), [])

  const nueva = () => {
    const d = datosModo(modo.id)
    const ajustes = rapido && partidaRef.current ? { ...d.ajustes, notas: partidaRef.current.notas } : d.ajustes
    // El sorteo pesa lo que más se falla y lo nuevo del nivel (en Rápido no hay nivel que aprobar).
    const p = modo.generar(d.nivel, ajustes, pregunta, { items: d.items, nuevos: rapido ? [] : (modo.elementosNuevos?.(d.nivel) ?? []) })
    contador.current += 1
    setPregunta({ ...p, n: contador.current, nivel: d.nivel, opciones: modo.opciones(d.nivel, ajustes) })
    setRespuesta(null)
    setResultado(null)
    setSono(false)
    setExplicar(false)
    window.scrollTo(0, 0)
    clearTimeout(temporizador.current)
    // Modos sin referencia (oído absoluto): entre pregunta y pregunta suena un
    // "borrador" (notas al azar + ruido) para que la nota anterior no ayude.
    let retraso = 0
    if (modo.limpiar && pregunta) {
      retraso = limpiarOido()
      setLimpiando(true)
      temporizador.current = setTimeout(() => setLimpiando(false), retraso * 1000)
    } else {
      setLimpiando(false)
    }
    // «Toca el acorde» no suena al preguntar (se lee y se toca): suena al responder.
    if (!modo.sinBocina) escuchar(p.sonido, retraso)
    if (segundosPorNota) {
      const desde = performance.now() + retraso * 1000
      setReloj({ desde, hasta: desde + segundosPorNota * 1000 })
    } else setReloj(null)
  }

  const empezar = () => {
    empezarSesion()
    const inicio = rapido ? notasInicialesRapido(multiplicador) : null
    if (rapido) cambiarPartida({ notas: inicio, aciertos: 0 })
    // Vidas de la partida (pedido del usuario). `alcanzados`: niveles a los que ya se subió en esta partida (solo
    // la primera vez que se sube a cada uno se gana una vida). En la Escalada (Rápido con 0) las vidas son las notas
    // que llevas por encima de las del inicio.
    // Desde una meta de una ruta o del curso no hay vidas: ahí se aprende, no se compite.
    const v = metaGuiada()?.practica === 'oido' ? VIDAS_INFINITAS : vidasDe(datosModo(modo.id).ajustes, rapido)
    const escalada = rapido && v === VIDAS_ESCALADA
    cambiarVidas({
      infinitas: v === VIDAS_INFINITAS,
      escalada,
      actual: escalada ? 0 : v,
      max: escalada ? 0 : v,
      inicio: inicio?.length ?? null,
      alcanzados: [rapido ? inicio.length : datosModo(modo.id).nivel],
    })
    marcador.empezar(rapido ? inicio.length : datosModo(modo.id).nivel, rapido ? 'Notas' : 'Nivel')
    xp.empezar()
    setJugando(true)
    nueva()
  }

  // Sin vidas: la pantalla de fin de partida (desde ahí, al panel o a otra partida).
  const terminar = () => {
    setFin({ ...marcador.resumen(), xp: { total: xp.total, partes: xp.partes } })
    clearTimeout(temporizador.current)
    pararSonar.current?.()
    releaseAll()
    setJugando(false)
    setPregunta(null)
    setRespuesta(null)
    setResultado(null)
    setReloj(null)
    window.scrollTo(0, 0)
  }

  const responder = (id, tecla = null, teclas = []) => {
    if (limpiando) return
    if (respuesta) {
      // Con el piano, la tecla ya suena sola. Con botones: tocar una opción la hace sonar para comparar
      // (y se ve en el teclado de repaso).
      if (conPiano) return
      const sonido = pregunta.sonidoDe(id)
      reproducir(sonido)
      cancelarSenal.current?.()
      cancelarSenal.current = seguirNotas(sonido, (notas) => setSenal((s) => ({ notas, n: (s?.n ?? 0) + 1 })))
      return
    }
    const bien = id === pregunta.item
    setRespuesta(id)
    setPulsada(tecla)
    setTeclasTocadas(teclas)
    const superadoAntes = datosModo(modo.id).superado?.[pregunta.nivel] ?? 0
    const r = registrarRespuesta(modo.id, {
      item: pregunta.item,
      elemento: pregunta.elemento,
      bien,
      niveles: abiertos,
      nuevos: modo.elementosNuevos?.(pregunta.nivel) ?? [],
      dificultad,
      sinNivel: rapido,
    })
    if (rapido) {
      // Cada `cadaAciertos` aciertos se suman N notas (el multiplicador); cada fallo quita una al azar.
      const antes = partidaRef.current
      const aciertos = antes.aciertos + (bien ? 1 : 0)
      let cambio = { notas: antes.notas, sumadas: [], quitada: null }
      if (bien && aciertos % cadaAciertos === 0) cambio = { ...cambio, ...sumarNotas(antes.notas, multiplicador) }
      if (!bien) cambio = { ...cambio, ...quitarNotaAlAzar(antes.notas) }
      cambiarPartida({ notas: cambio.notas, aciertos })
      // `ronda`: se completaron los aciertos de la ronda (la barra se llena aunque ya no queden notas por sumar).
      r.partida = { sumadas: cambio.sumadas, quitada: cambio.quitada, ronda: bien && aciertos % cadaAciertos === 0 }
    }
    // Vidas: cada fallo (también por tiempo) quita una; subir a un nivel nuevo en la partida da una (si no están
    // llenas). En la Escalada, las vidas son las notas por encima del inicio y un fallo al volver al inicio acaba.
    const vv = vidasRef.current
    if (vv && !vv.infinitas) {
      let { actual, max, alcanzados } = vv
      let fin = false
      if (vv.escalada) {
        const arriba = partidaRef.current.notas.length - vv.inicio
        actual = Math.max(0, arriba)
        max = Math.max(max, actual)
        fin = !bien && arriba <= 0
      } else {
        if (!bien) actual -= 1
        const nuevoNivel = rapido ? (r.partida.sumadas.length ? partidaRef.current.notas.length : null) : r.subio ? r.nuevoNivel : null
        if (nuevoNivel != null && !alcanzados.includes(nuevoNivel)) {
          alcanzados = [...alcanzados, nuevoNivel]
          if (actual < max) actual += 1
        }
        fin = actual <= 0
      }
      cambiarVidas({ ...vv, actual, max, alcanzados })
      if (actual < vv.actual) setGolpes((g) => g + 1) // perder una vida: los vidrios de arriba brillan en rojo y tiemblan
      r.vidas = { antes: vv.actual, despues: actual, fin }
    }
    // «Toca el acorde»: al responder suena el acorde entero (bien o mal: así se oye cómo era).
    if (modo.tocarAcorde) escuchar(pregunta.sonido, 0.35)
    marcador.apuntar(bien, rapido ? partidaRef.current.notas.length : r.nuevoNivel)
    apuntarXP(bien, r, superadoAntes)
    setResultado(r)
  }

  /**
   * XP de la respuesta (sistema de experiencia): 4 por acierto × dificultad × modo (Rápido ×1,5 y +1 por nota de más;
   * Contrarreloj ×1,3 y hasta +50 % si respondes pronto) × vidas (×1,2; Escalada ×1,5) × combo, con cansancio y «ya lo
   * dominas» (menos dificultad de la que ya aprobaste en ese nivel). Aprobar un nivel sale en el desglose.
   */
  const apuntarXP = (bien, r, superadoAntes) => {
    const vv = vidasRef.current
    const extras = rapido ? [{ nombre: 'Notas en juego', xp: Math.max(0, partidaRef.current.notas.length - (vv?.inicio ?? partidaRef.current.notas.length)) }] : []
    const factores = [{ nombre: 'Dificultad', f: XP.dificultad[dificultad - 1] ?? 1 }]
    if (rapido) factores.push({ nombre: 'Modo Rápido', f: XP.rapido })
    if (segundosPorNota) {
      factores.push({ nombre: 'Contrarreloj', f: XP.contrarreloj })
      if (reloj) factores.push({ nombre: 'Respuesta rápida', f: factorTiempo((performance.now() - reloj.desde) / Math.max(1, reloj.hasta - reloj.desde)) })
    }
    if (vv?.escalada) factores.push({ nombre: 'Escalada', f: XP.escalada })
    else if (vv && !vv.infinitas) factores.push({ nombre: 'Con vidas', f: XP.vidas })
    if (!rapido && superadoAntes > dificultad) factores.push({ nombre: 'Ya lo dominas', f: XP.dominado })
    xp.apuntar({
      bien,
      clave: modo.id,
      area: areaDeAcento(modo.acento),
      base: XP.base.oido,
      extras,
      factores,
      metaCumplida: r.metaCumplida,
      racha: tiendaOido.rachaActual(),
    })
    // Aprobar un nivel (la XP fija ya lo cuenta: aquí solo sale en el desglose).
    if (r.aprobado?.mejora) {
      const d = r.aprobado.dificultad
      const ganado = superadoAntes ? XP.dificultadEntrenador * (d - superadoAntes) : XP.nivelEntrenador + XP.dificultadEntrenador * (d - 1)
      xp.logro(`Nivel ${r.aprobado.nivel} aprobado`, ganado, { area: areaDeAcento(modo.acento) })
    }
  }

  // Contrarreloj: si se acaba el tiempo sin responder, cuenta como fallo.
  const responderRef = useRef(responder)
  responderRef.current = responder
  useEffect(() => {
    if (!reloj || respuesta) return
    const t = setTimeout(() => responderRef.current(SIN_TIEMPO), Math.max(0, reloj.hasta - performance.now()))
    return () => clearTimeout(t)
  }, [reloj, respuesta])

  let accion
  if (!jugando) {
    accion = { label: 'Empezar', onClick: empezar, flotante: true }
  } else if (limpiando) {
    accion = { label: 'Continuar', disabled: true, onClick: () => {}, ayuda: 'Borrando la referencia… escucha: ahora viene la nota' }
  } else if (!respuesta) {
    accion = {
      label: 'Continuar',
      disabled: true,
      onClick: () => {},
      ayuda: modo.tocarAcorde ? 'Toca sus notas en el piano' : conPiano ? 'Toca la nota en el piano' : 'Toca tu respuesta arriba',
    }
  } else {
    const fin = Boolean(resultado?.vidas?.fin)
    const bien = respuesta === pregunta.item
    const sinTiempo = respuesta === SIN_TIEMPO
    let texto =
      bien || sinTiempo || modo.tocarAcorde ? pregunta.explicacion : `Elegiste ${modo.nombreItem(respuesta, datos.ajustes)}. ${pregunta.explicacion}`
    if (!bien && !modo.tocarAcorde) texto += conPiano ? ' Toca las teclas para compararlas.' : ' Toca las opciones para compararlas.'
    const cambio = resultado?.partida
    if (cambio?.sumadas.length) {
      texto += ` **¡+${cambio.sumadas.length} ${cambio.sumadas.length === 1 ? 'nota' : 'notas'}!** ${cambio.sumadas.map((c) => nombreClase(c, datos.ajustes.cifrado)).join(', ')}.`
    }
    if (cambio?.quitada) texto += ` Se fue ${nombreClase(cambio.quitada, datos.ajustes.cifrado)}.`
    texto += textoAprobado(modo, resultado, { abiertos, nombreDificultad: modo.nombreDificultad })
    if (resultado?.metaCumplida) texto += ' **¡Cumpliste tus 5 minutos de hoy!**'
    if (resultado?.vidas?.despues > resultado?.vidas?.antes && !vidas?.escalada) texto += ' **¡+1 vida!**'
    if (fin) texto += vidas?.escalada ? ' **Volviste al inicio: se acabó la escalada.**' : ' **¡Se acabaron las vidas!**'
    // «Toca el acorde»: botón «¿Por qué?» en la tarjeta (la receta del acorde y la lección donde se ve).
    const boton = modo.tocarAcorde ? { etiqueta: '¿Por qué?', onClick: () => setExplicar(true) } : undefined
    // Dinámica: la curva del compresor que sonó, en la tarjeta (`feedback.compresor`, BarraAccion de Leccion.jsx).
    const compresor = pregunta.compresor ?? undefined
    // Espacio: la reverb que sonó, dibujada en el mismo sitio.
    const espacio = pregunta.espacio ?? undefined
    const ecos = pregunta.ecos ?? undefined
    // Dinámica, nivel 7: la curva de la saturación.
    const color = pregunta.color ?? undefined
    // Dinámica, nivel 8: el volumen que se agacha.
    const respira = pregunta.respira ?? undefined
    // Espacio, nivel 7: la copia o los huecos que se mueven.
    const modula = pregunta.modula ?? undefined
    // Timbre: la onda y su receta.
    const onda = pregunta.onda ?? undefined
    // Mezcla: lo que se movió en el escenario. Forma: la silueta de lo que sonó.
    const mezcla = pregunta.mezcla ?? undefined
    // Funciones, nivel 10: el mini piano con lo que cambió de la casa.
    const piano = pregunta.piano ?? undefined
    accion = {
      label: 'Continuar',
      onClick: fin ? terminar : nueva,
      feedback: bien
        ? { tipo: 'bien', titulo: '¡Correcto!', texto, boton, compresor, espacio, ecos, color, respira, modula, onda, mezcla, piano }
        : {
            tipo: 'mal',
            titulo:
              pregunta.tituloFallo && !sinTiempo
                ? pregunta.tituloFallo(respuesta)
                : `${sinTiempo ? 'Se acabó el tiempo. ' : ''}${modo.tocarAcorde ? '' : `Era ${modo.nombreItem(pregunta.item, datos.ajustes)}.`}`.trim(),
            texto,
            boton,
            compresor,
            espacio,
            ecos,
            color,
            respira,
            modula,
            onda,
            mezcla,
            piano,
          },
    }
  }

  // Barra de arriba (pedido del usuario): se llena con lo que falta para aprobar el nivel con esta dificultad (8 de las
  // últimas 10 y lo nuevo bien 2 veces); llena si ya lo aprobaste con esta dificultad o más. Rápido: los aciertos
  // para sumar notas.
  const avance = rapido
    ? ((partida?.aciertos ?? 0) % cadaAciertos) / cadaAciertos
    : avanceNivel(datos, { nuevos: modo.elementosNuevos?.(datos.nivel) ?? [], dificultad })
  // Al aprobar (o al sumar notas en Rápido) la barra se llena del todo y vuelve a empezar.
  const lleno = Boolean(resultado?.aprobado || resultado?.partida?.ronda)
  const nivelVisto = rapido ? multiplicador : jugando && pregunta ? (resultado?.subio ? resultado.nuevoNivel : pregunta.nivel) : datos.nivel

  // Color de la dificultad (la barra de aciertos lo toma; en Contrarreloj, mientras corre el tiempo, va en amarillo).
  const colorDif = `var(--color-dificultad-${dificultad})`
  // Solo jugando (pedido del usuario): mientras se configura, la barra sigue igual de delgada.
  const vidasVista = jugando && vidas && !vidas.infinitas && { actual: vidas.actual, max: Math.max(1, vidas.max) }

  // Gesto del botón (pedido del usuario): en el entrenador solo pasa a la SIGUIENTE pregunta (nunca atrás) y solo
  // cuando el botón ya dice «Continuar» (respondida); mientras se borra la referencia o falta responder, no pasa.
  const navegacion = jugando
    ? {
        invertido: sentidoGesto === 'invertido',
        puede: (dir) => dir > 0 && Boolean(respuesta) && !limpiando,
        ir: (dir) => {
          if (dir > 0) (resultado?.vidas?.fin ? terminar : nueva)()
        },
      }
    : null

  if (fin) {
    return (
      <FinPartida
        resumen={fin}
        titulo={modo.titulo}
        Icono={Oreja}
        acento={colorDif}
        volver={rutas.practicar('oido')}
        etiquetaVolver="Volver a Entrenar"
        onOtra={() => setFin(null)}
      />
    )
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <CabeceraEntrenador
        volver={rutas.practicar('oido')}
        etiquetaVolver="Volver a Entrenar"
        golpes={golpes}
        barra={{ clave: `${modo.id}-${jugando}`, avance, lleno, reloj: jugando ? reloj : null, parado: Boolean(respuesta), acento: colorDif }}
        vidas={vidasVista || null}
        // «Toca el acorde»: la bocina sale ya respondida (para oír otra vez el acorde).
        bocina={jugando && (!modo.sinBocina || respuesta) ? { onClick: () => escuchar(pregunta.sonido), disabled: limpiando, sonando } : null}
      />

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-5 px-5 pb-64 pt-4">
        {!jugando ? (
          <ArranqueOido modo={modo} datos={datos} />
        ) : (
          <motion.div
            key={pregunta.n}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ ...RESORTE.pantalla, opacity: { duration: 0.2 } }}
            className="flex flex-col gap-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex min-w-0 items-center gap-1.5 text-sm font-semibold" style={{ color: tinta(modo.acento) }}>
                <Oreja className="size-[18px] shrink-0" />
                <span className="truncate">
                  {modo.titulo}
                  {juego && ` · ${juego.nombre}`}
                </span>
              </span>
              <span className="ml-auto" />
              <PildoraXP sesion={xp} acento={modo.acento} />
              {/* Indicador del nivel (sin el círculo: el avance va en la barra de arriba). */}
              <motion.span
                key={nivelVisto}
                initial={resultado?.subio ? { scale: 0.6, opacity: 0 } : false}
                animate={{ scale: 1, opacity: 1 }}
                transition={RESORTE.pulsar}
                data-nivel={nivelVisto}
                className="font-juego text-lg font-semibold tracking-wide"
                style={{ color: tinta(modo.acento) }}
              >
                Nivel {nivelVisto}
              </motion.span>
            </div>

            {!modo.tocarAcorde && (
              <h1 className="font-titulo text-2xl font-bold leading-tight tracking-tight sm:text-4xl">{modo.preguntaNivel?.(pregunta.nivel) ?? modo.pregunta}</h1>
            )}

            {modo.tocarAcorde ? (
              <PianoAcorde
                key={pregunta.n}
                pregunta={pregunta}
                respuesta={respuesta}
                inactivo={limpiando}
                pista={admin}
                acento={modo.acento}
                onResponder={responder}
              />
            ) : conPiano ? (
              <PianoRespuesta
                pregunta={pregunta}
                respuesta={respuesta}
                pulsada={pulsada}
                octavas={octavasDe(ajusteAbsoluto(datos.ajustes, 'octavas'))}
                vista={octavaVista}
                onVista={setOctavaVista}
                inactivo={limpiando}
                pista={admin && sono}
                onResponder={responder}
              />
            ) : modo.bandas || pregunta.opciones.some((o) => o.dir) ? (
              <OpcionesBandas
                opciones={pregunta.opciones}
                clase={(id) => claseOpcion(id, pregunta.item, respuesta)}
                pista={admin && sono && !respuesta ? pregunta.item : null}
                disabled={limpiando}
                onResponder={responder}
              />
            ) : (
              <div className={`grid gap-3 ${pregunta.opciones.length > 4 || pregunta.opciones[0].enFila ? 'grid-cols-3' : 'grid-cols-2'}`}>
                {pregunta.opciones.map((op) => (
                  <Pulsable
                    key={op.id}
                    data-opcion={op.id}
                    onClick={() => responder(op.id)}
                    disabled={limpiando}
                    // La correcta da un pequeño "salto" al revelarse.
                    animate={respuesta && op.id === pregunta.item ? { scale: [1, 1.05, 1] } : { scale: 1 }}
                    data-pista={admin && sono && !respuesta && op.id === pregunta.item ? true : undefined}
                    className={`min-h-16 rounded-2xl border-2 ${pregunta.opciones.length > 4 ? 'px-1 text-base' : 'px-2 text-lg'} py-3 text-center font-semibold leading-tight transition-colors duration-200 disabled:opacity-50 ${
                      admin && sono && !respuesta && op.id === pregunta.item ? 'border-fijate bg-fijate-suave text-fijate-tinta' : claseOpcion(op.id, pregunta.item, respuesta)
                    }`}
                  >
                    {op.label}
                    {/* Forma, niveles 4 y 5: la silueta (P5.1) o el arco (P5.2) de cada canción. */}
                    {op.silueta && <Silueta mapa={op.silueta} alto={36} />}
                    {op.arco && <ArcoChico altos={op.arco} alto={36} />}
                    {op.linea && <LineaChica gs={op.linea} color="currentColor" alto={40} />}
                    {op.detalle && <span className="mt-0.5 block text-sm font-medium opacity-70">{op.detalle}</span>}
                  </Pulsable>
                ))}
              </div>
            )}

            {!conPiano && !modo.tocarAcorde && !modo.sinTeclado && respuesta && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={RESORTE.suave}
                className="flex flex-col gap-2"
              >
                <p className="text-sm text-zinc-500">En el teclado (puedes tocarlo):</p>
                <Piano
                  key={pregunta.n}
                  tecladoArriba
                  compacto
                  startOctave={octavaInicial(pregunta.notas)}
                  octaves={2}
                  marcadas={pregunta.notas}
                  senalar={senal}
                  sinEstado
                />
              </motion.div>
            )}
          </motion.div>
        )}
      </main>

      <BarraAccion accion={accion} navegacion={navegacion} />
      {modo.tocarAcorde && pregunta && (
        <Hoja abierta={explicar} onCerrar={() => setExplicar(false)} etiqueta={`Receta de ${pregunta.acorde.simbolo}`}>
          <ExplicacionAcorde
            pregunta={pregunta}
            tecla={respuesta?.startsWith?.('nota:') ? respuesta.slice(5) : null}
            teclas={teclasTocadas}
            acento={modo.acento}
            onCerrar={() => setExplicar(false)}
          />
        </Hoja>
      )}
    </div>
  )
}

/**
 * Oído absoluto: se responde tocando una tecla (pedido del usuario). Una octava, la de la nota que sonó; las notas
 * que aún no se desbloquean van con candado. Al responder: la correcta en verde con ✓ y la elegida (si no era) en
 * oro con bombilla; después las teclas suenan para comparar.
 */
function PianoRespuesta({ pregunta, respuesta, pulsada, octavas, vista, onVista, inactivo, pista, onResponder }) {
  const nota = pregunta.notas[0]
  const octava = parseNota(nota).octava
  const libres = new Set(pregunta.opciones.map((o) => o.id))
  const estados = {}
  if (respuesta) {
    if (respuesta !== pregunta.item && pulsada) estados[pulsada] = 'fijate'
    estados[`${pregunta.item}${octava}`] = 'bien'
  }
  // Las octavas de la dificultad, con su barra (pedido del usuario): se cambian a mano; el teclado NO va solo a la
  // octava que sonó (solo en modo administrador, con la pista, o ya respondida, para ver la correcta).
  return (
    <Piano
      startOctave={octavas[0]}
      octaves={octavas.length}
      octavaInicial={vista}
      onOctava={onVista}
      bloqueada={(n) => !libres.has(claseDe(n))}
      inactivo={inactivo}
      estados={estados}
      // Modo administrador: al sonar, el teclado va a la nota y la resalta en oro (sin tocarla).
      marcadas={pista && !respuesta ? [nota] : []}
      ir={pista || respuesta ? nota : undefined}
      sinEstado
      onNoteOn={(n) => onResponder(claseDe(n), n)}
    />
  )
}

function octavaInicial(notas) {
  return Math.min(...notas.map((n) => parseNota(n).octava))
}

function claseOpcion(id, correcta, respuesta) {
  if (!respuesta) return 'border-zinc-200 bg-white text-zinc-800'
  if (id === correcta) return 'border-bien bg-bien-suave text-bien-tinta'
  if (id === respuesta) return 'border-fijate bg-fijate-suave text-fijate-tinta'
  return 'border-zinc-200 bg-white text-zinc-500'
}
