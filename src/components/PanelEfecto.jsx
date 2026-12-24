import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { soloCanales } from '../audio/canales.js'
import { cargarDinamicaFina } from '../audio/dinamicaFina.js'
import { PERILLAS, aPerilla, aValor, cadenaActual, idPerilla, ponerCadena, quitarCadenas, respuestaFiltro, textoHz } from '../audio/efectos.js'
import { bucleCompases, latenciaAudio, tiempoAudio } from '../audio/engine.js'
import { formaGroove } from '../theory/bateria.js'
import { FIGURAS, tiempoEco } from '../theory/ecos.js'
import { golpesDe } from '../theory/sidechain.js'
import { claro, tinta } from '../ui/color.js'
import { RESORTE } from '../ui/movimiento.js'
import Pulsable from '../ui/Pulsable.jsx'
import { IconoPlay } from './BotonSonido.jsx'
import { DibujoCompresor, MedidorVolumen, pintarVolumen } from './Compresor.jsx'
import DibujoFina from './DinamicaFina.jsx'
import DibujoColor from './DibujoColor.jsx'
import DibujoEcos from './DibujoEcos.jsx'
import DibujoEspacio from './DibujoEspacio.jsx'
import DibujoModula, { OndaLFO } from './DibujoModula.jsx'
import DibujoRespira from './DibujoRespira.jsx'
import Perilla from './Perilla.jsx'

const ARRANQUE_MS = 1200
/** Cómo se llama en cada efecto oír solo lo que hace (`quita`). */
const NOMBRE_QUITA = { espacio: 'Solo la cola', delay: 'Solo ecos' }
/** Los efectos de dinámica fina (P2.6, audio/dinamicaFina.js): su dibujo y «Lo que quita». */
const FINA = { transitorio: true, puerta: true, deesser: true }

/**
 * PANEL DE EFECTO (Producción 2 «Efectos»; plan aprobado: https://claude.ai/artifact/QjZjc3snSWkmUaxRknYbgE): un loop
 * (`fuente`, un sonido con `groove`, p. ej. `con808` de theory/rack.js) que suena en bucle a través de una cadena de
 * efectos (audio/efectos.js), con sus PERILLAS (las del Channel rack) y un dibujo de lo que hace el efecto:
 *  - filtro → la curva sobre las frecuencias (se arrastra de lado con el dedo, como en un EQ de verdad)
 *  - fader / ganancia → el medidor de picos (verde, oro, rojo = pasa del techo) con la zona que se pide
 *  - reverb → el golpe seco y la cola (alto = mezcla, largo = decay)
 *  - compresor (P2.4) → la curva con la bolita de lo que suena o la línea de tiempo (`vista`: 'curva' | 'tiempo' |
 *    'ambas'), siempre con el medidor de reducción (components/Compresor.jsx)
 *  - transitorio, puerta, deesser (P2.6) → lo que entra y lo que sale en el tiempo, el umbral (en la puerta se arrastra)
 *    y su lectura (components/DinamicaFina.jsx)
 *  - espacio (P2.7) → el sonido directo, el pre-delay en oro y la cola real (components/DibujoEspacio.jsx).
 *    Su `quita` es «Solo la cola»
 *  - delay (P2.8) → el golpe y sus ecos sobre los 16 pasos (components/DibujoEcos.jsx). Su `quita` es «Solo los ecos»
 *  - color (P2.9) → la curva y los armónicos que agrega, o la onda en escalones (components/DibujoColor.jsx)
 *  - sidechain (P2.10) → el volumen que se agacha en cada bombo a lo largo del compás (components/DibujoRespira.jsx)
 *  - modula (P2.11) → la copia que va y viene (con `forma: 'copia'` se arrastra), los huecos del phaser o la onda del LFO
 *    (components/DibujoModula.jsx)
 * Arriba, «Reproducir» y, con `comparar`, «Con efecto · Sin efecto» (con `igualar`, al mismo volumen). Con `original`
 * (S7 «Iguala de oído»), «Original · El tuyo»: el original suena con esos valores en el efecto. Con `quita` (P2.6), una
 * tercera opción: «Lo que quita» (solo lo que el efecto le saca al sonido).
 *
 * Props:
 *  - fuente: sonido con `groove` (se repite entero) · efectos: [{ tipo, …valores }]
 *  - canal: 'caja' = la cadena va solo en ese canal (audio/canales.js, P2.5: el compresor en el canal de la caja);
 *    sin canal, en la salida general (todo el loop pasa por ella, como un bus)
 *  - perillas: ['frecuencia'] (claves de los valores del efecto `efecto`, por defecto el 0; ids de PERILLAS)
 *  - comparar, igualar · zona: [-6, -3] (medidor de picos; con `medidor: 'reduccion'`, dB de reducción: [3, 6]) · color
 *  - medidor: 'picos' (fader y ganancia) | 'reduccion' | 'volumen' (dos barras, Sin y Con) · vista (compresor)
 *  - original: { ataque: 0.04 } · fijar: { n, valores } (cambia las perillas desde fuera: cada `n` nuevo las pone)
 *  - quita: «Lo que quita» en el control · marcas: [{ db, nombre, tono }] (líneas en el dibujo de la puerta, S9)
 *  - aislar: { nombre: 'Solo el bajo', canal: '808' } (P2.10) → «Todo · Solo el bajo»: los demás canales en silencio (la
 *    llave de un sidechain los sigue escuchando); onAislar(sí)
 *  - soloVer: las perillas no se giran · colorPerillas: el color del arco (rojo al enseñar la respuesta)
 *  - onValores(valores) al girar · onPico(db, t, info) en cada cuadro mientras suena (info = { reduccion, entrada,
 *    niveles }) · onSonando(sí) · onComparar(conEfecto) · onOriginal(sí)
 */
export default function PanelEfecto({
  fuente,
  efectos,
  efecto = 0,
  canal = null,
  perillas = [],
  comparar = false,
  igualar = false,
  zona = null,
  medidor: tipoMedidor = 'picos',
  vista = 'curva',
  original = null,
  fijar = null,
  soloVer = false,
  colorPerillas = null,
  color = 'var(--color-produccion)',
  onValores,
  onPico,
  onSonando,
  onComparar,
  onOriginal,
  quita = false,
  marcas = [],
  onQuita,
  aislar = null,
  onAislar,
}) {
  const [aislado, setAislado] = useState(false)
  const [valores, setValores] = useState(() => ({ ...efectos[efecto] }))
  const [sonando, setSonando] = useState(false)
  const [conEfecto, setConEfecto] = useState(true)
  const [oyendoOriginal, setOyendoOriginal] = useState(false)
  const [oyendoQuita, setOyendoQuita] = useState(false)
  const cadena = useRef(null)
  const bucle = useRef(null)
  const reloj = useRef(0)
  const medidor = useRef(null)
  const dibujo = useRef(null)
  const volumen = useRef(null)
  const actual = useRef({})
  actual.current = { valores, conEfecto, onPico, igualar, oyendoOriginal, original, oyendoQuita, aislado }
  const tipo = efectos[efecto].tipo
  const fina = FINA[tipo]

  // El worklet de la dinámica fina se carga antes de dar a Reproducir (si no, los primeros golpes pasan sin efecto).
  useEffect(() => {
    if (fina || tipo === 'color' || tipo === 'sidechain' || tipo === 'modula') cargarDinamicaFina()
  }, [fina, tipo])

  // Desde fuera (S7: ronda nueva o la respuesta en rojo): las perillas toman esos valores, y el efecto también.
  useEffect(() => {
    if (!fijar) return
    const nuevos = { ...actual.current.valores, ...fijar.valores }
    actual.current.valores = nuevos
    setValores(nuevos)
    if (!actual.current.oyendoOriginal) cadena.current?.poner(efecto, fijar.valores)
  }, [fijar?.n]) // eslint-disable-line react-hooks/exhaustive-deps
  // Otro original (S7: ronda nueva) mientras suena el original: que suene el nuevo.
  const claveOriginal = JSON.stringify(original)
  useEffect(() => {
    if (actual.current.oyendoOriginal && original) cadena.current?.poner(efecto, original)
  }, [claveOriginal]) // eslint-disable-line react-hooks/exhaustive-deps

  const parar = () => bucle.current?.parar()
  useEffect(() => () => parar(), [])

  const empezar = () => {
    const propios = actual.current.oyendoOriginal ? { ...actual.current.valores, ...actual.current.original } : actual.current.valores
    const lista = efectos.map((e, i) => (i === efecto ? { ...e, ...propios } : { ...e }))
    // Solo esta cadena (en la salida general): fuera las de los canales que hubieran quedado, y todos los canales abiertos.
    quitarCadenas()
    soloCanales(aislar && actual.current.aislado ? [aislar.canal] : null)
    const c = ponerCadena(lista, canal ? { canal } : undefined)
    c.conEfecto(actual.current.conEfecto)
    if (actual.current.oyendoQuita) c.soloQuita(true)
    cadena.current = c
    const forma = formaGroove(fuente.groove, fuente)
    const bpm = fuente.bpm ?? 90
    const paso = 60 / bpm / forma.porTiempo
    const eventos = forma.eventos.map((e) => ({
      nota: e.nota,
      t: e.inicio / forma.porTiempo,
      duracion: Math.max(0.1, (e.duracion ?? 1) * paso * 0.95),
      velocity: e.velocity ?? 0.8,
      ...(e.inst ? { inst: e.inst, slide: e.slide, saturado: e.saturado, limpio: e.limpio, silaba: e.silaba } : {}),
    }))
    const b = bucleCompases(() => eventos, {
      bpm,
      tiempos: forma.casillas / forma.porTiempo,
      alParar: () => {
        if (bucle.current === b) bucle.current = null
        cancelAnimationFrame(reloj.current)
        if (cadenaActual(canal ?? '') === c) c.quitar()
        cadena.current = null
        setSonando(false)
        onSonando?.(false)
        pintarMedidor(-Infinity)
        if (aislar) soloCanales(null)
        dibujo.current?.reiniciar()
        pintarVolumen(volumen.current, { entrada: -Infinity, efecto: -Infinity })
      },
    })
    bucle.current = b
    setSonando(true)
    onSonando?.(true)
    const arranque = performance.now()
    const cuadro = () => {
      const db = c.pico()
      if (actual.current.igualar) c.igualar()
      pintarMedidor(db)
      // Al arrancar, el compresor del navegador marca una reducción que no es (su detector empieza de cero): 1,2 s en 0.
      const reduccion = performance.now() - arranque < ARRANQUE_MS ? 0 : c.reduccion()
      const info = { reduccion, entrada: c.picoEntrada(), niveles: c.niveles(), fina: c.estadoDinamica(), pos: (tiempoAudio() - latenciaAudio() - b.inicio) / b.compas }
      dibujo.current?.pintar({ ...info, salida: db }, actual.current.conEfecto)
      pintarVolumen(volumen.current, info.niveles)
      actual.current.onPico?.(db, performance.now(), info)
      reloj.current = requestAnimationFrame(cuadro)
    }
    reloj.current = requestAnimationFrame(cuadro)
  }

  // El medidor se pinta directo (sin renders): la barra cae despacio, el pico se queda un momento.
  const caida = useRef({ nivel: -Infinity, pico: -Infinity, hasta: 0, clip: 0 })
  const pintarMedidor = (db) => {
    const el = medidor.current
    if (!el) return
    const k = caida.current
    const ahora = performance.now()
    k.nivel = Math.max(db, (k.nivel === -Infinity ? -60 : k.nivel) - 0.6)
    if (db >= k.pico || ahora > k.hasta) {
      k.pico = db
      k.hasta = ahora + 900
    }
    if (db > 0.05) k.clip = ahora + 1200
    el.style.setProperty('--nivel', `${posMedidor(k.nivel) * 100}%`)
    el.style.setProperty('--pico', `${posMedidor(k.pico) * 100}%`)
    el.dataset.clip = ahora < k.clip ? 'si' : 'no'
    const txt = el.querySelector('[data-pico-texto]')
    if (txt) txt.textContent = k.pico === -Infinity || k.pico < -60 ? '−∞' : `${k.pico > 0 ? '+' : k.pico < 0 ? '−' : ''}${Math.abs(k.pico).toFixed(1)} dB`
  }

  const alternar = () => (sonando ? parar() : empezar())

  const cambiar = (clave, valor) => {
    // Desde lo último puesto (no desde el render): la curva cambia frecuencia y ganancia en el mismo gesto.
    const nuevos = { ...actual.current.valores, [clave]: valor }
    actual.current.valores = nuevos
    setValores(nuevos)
    // Girar mientras suena el original = volver al tuyo.
    if (actual.current.oyendoOriginal) elegirOriginal(false)
    else cadena.current?.poner(efecto, { [clave]: valor })
    onValores?.(nuevos)
  }

  const elegirAB = (si) => {
    setConEfecto(si)
    cadena.current?.conEfecto(si)
    onComparar?.(si)
  }

  // «Con efecto · Sin efecto · Lo que quita» (P2.6): 'con' | 'sin' | 'quita'.
  const elegirEscucha = (cual) => {
    const q = cual === 'quita'
    actual.current.oyendoQuita = q
    setOyendoQuita(q)
    cadena.current?.soloQuita(q)
    if (q !== oyendoQuita) onQuita?.(q)
    elegirAB(cual !== 'sin')
  }

  const elegirAislar = (si) => {
    setAislado(si)
    if (bucle.current) soloCanales(si ? [aislar.canal] : null)
    onAislar?.(si)
  }

  const elegirOriginal = (si) => {
    actual.current.oyendoOriginal = si
    setOyendoOriginal(si)
    cadena.current?.poner(efecto, si ? actual.current.original : actual.current.valores)
    onOriginal?.(si)
  }

  return (
    <div className="flex flex-col gap-3" data-panel-efecto={tipo} data-sonando={sonando || undefined} data-con-efecto={conEfecto ? 'si' : 'no'}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Pulsable
          onClick={alternar}
          data-panel-play
          aria-pressed={sonando}
          className={`flex min-h-12 items-center gap-3 rounded-2xl border py-1.5 pl-2 pr-4 text-base font-medium transition-colors duration-200 ${
            sonando ? 'border-sky-300 bg-sky-50 text-sky-900' : 'border-zinc-200 bg-white text-zinc-800'
          }`}
        >
          <IconoPlay sonando={sonando} />
          {sonando ? 'Parar' : 'Reproducir'}
        </Pulsable>
        {aislar ? (
          <ConSin conEfecto={!aislado} onElegir={(todo) => elegirAislar(!todo)} nombres={['Todo', aislar.nombre]} orden="aislar" />
        ) : original ? (
          <ConSin conEfecto={!oyendoOriginal} onElegir={(tuyo) => elegirOriginal(!tuyo)} nombres={['El tuyo', 'Original']} orden="original" />
        ) : quita ? (
          <Escucha nombreQuita={NOMBRE_QUITA[tipo] ?? 'Lo que quita'} actual={oyendoQuita ? 'quita' : conEfecto ? 'con' : 'sin'} onElegir={elegirEscucha} />
        ) : (
          comparar && <ConSin conEfecto={conEfecto} onElegir={elegirAB} />
        )}
      </div>

      <div className="flex flex-col gap-4 rounded-3xl border border-zinc-200 bg-white p-4">
        {tipo === 'filtro' && (
          <CurvaFiltro valores={valores} color={color} apagada={!conEfecto} onCambio={cambiar} />
        )}
        {(tipo === 'fader' || tipo === 'ganancia') && <Medidor refMedidor={medidor} zona={zona} color={color} />}
        {tipo === 'reverb' && <ColaReverb mezcla={valores.mezcla ?? 0.3} decay={valores.decay ?? 2.5} color={color} apagada={!conEfecto} />}
        {tipo === 'espacio' && (
          <DibujoEspacio valores={valores} color={color} apagada={!conEfecto} soloCola={oyendoQuita} />
        )}
        {tipo === 'delay' && (
          <DibujoEcos
            valores={perillas.includes('figura') ? { ...valores, tiempo: tiempoEco(FIGURAS[valores.figura].id, fuente.bpm) } : valores}
            color={color}
            apagada={!conEfecto}
            soloEcos={oyendoQuita}
          />
        )}
        {tipo === 'color' && !zona && <DibujoColor valores={valores} color={color} apagada={!conEfecto} />}
        {tipo === 'color' && zona && <Medidor refMedidor={medidor} zona={zona} color={color} />}
        {tipo === 'sidechain' && (
          <DibujoRespira ref={dibujo} valores={valores} golpes={golpesDe(fuente)} bpm={fuente.bpm} color={colorPerillas ?? color} apagada={!conEfecto} quien={canal} />
        )}
        {tipo === 'modula' && (['tremolo', 'vibrato', 'filtro', 'lado'].includes(valores.forma) ? (
          <OndaLFO ref={oyendoOriginal ? null : dibujo} valores={valores} color={colorPerillas ?? color} />
        ) : (
          <DibujoModula
            ref={dibujo}
            valores={valores}
            color={colorPerillas ?? color}
            apagada={!conEfecto}
            quieto={oyendoOriginal}
            onMs={valores.forma === 'copia' && !soloVer ? (ms) => cambiar('ms', ms) : null}
          />
        ))}
        {tipo === 'compresor' && (
          <DibujoCompresor ref={dibujo} valores={valores} color={color} apagada={!conEfecto} vista={vista} zona={tipoMedidor === 'reduccion' ? zona : null} />
        )}
        {fina && (
          <DibujoFina
            ref={dibujo}
            tipo={tipo}
            valores={valores}
            color={color}
            apagada={!conEfecto}
            marcas={marcas}
            zona={tipoMedidor === 'reduccion' ? zona : null}
            onUmbral={tipo === 'puerta' && !soloVer && perillas.includes('umbral') ? (db) => cambiar('umbral', db) : null}
          />
        )}
        {tipoMedidor === 'volumen' && <MedidorVolumen refMedidor={volumen} color={color} />}

        {perillas.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
            {perillas.map((clave) => {
              const id = idPerilla(tipo, clave)
              const p = PERILLAS[id]
              return (
                <Perilla
                  key={clave}
                  id={clave}
                  etiqueta={p.nombre}
                  valor={aPerilla(id, valores[clave])}
                  texto={p.texto(valores[clave])}
                  paso={p.paso ? p.paso / (p.max - p.min) : 0.01}
                  onCambio={soloVer ? undefined : (x) => cambiar(clave, aValor(id, x))}
                  color={colorPerillas ?? color}
                />
              )
            })}
          </div>
        )}
        {/* Con medidor, la curva va al final: en el celular el medidor y la perilla tienen que verse sin bajar. */}
        {tipo === 'color' && zona && <DibujoColor valores={valores} color={color} apagada={!conEfecto} />}
      </div>
    </div>
  )
}

/** «Con efecto · Sin efecto» (o «Original · El tuyo»): control segmentado con la píldora que se desliza. */
function ConSin({ conEfecto, onElegir, nombres = ['Con efecto', 'Sin efecto'], orden = 'con' }) {
  const opciones = [
    [true, nombres[0]],
    [false, nombres[1]],
  ]
  // «Original · El tuyo»: el original primero (se escucha antes de girar).
  if (orden === 'original') opciones.reverse()
  return (
    <div role="radiogroup" aria-label="Comparar" className="grid grid-cols-2 gap-1 rounded-2xl bg-zinc-100 p-1">
      {opciones.map(([si, nombre]) => {
        const activa = conEfecto === si
        return (
          <button
            key={nombre}
            type="button"
            role="radio"
            aria-checked={activa}
            data-ab={orden === 'aislar' ? (si ? 'todo' : 'solo') : orden === 'original' ? (si ? 'tuyo' : 'original') : si ? 'con' : 'sin'}
            onClick={() => onElegir(si)}
            className={`relative min-h-11 rounded-xl px-3 text-sm font-bold whitespace-nowrap transition-colors duration-200 ${activa ? 'text-zinc-900' : 'text-zinc-500'}`}
          >
            {activa && <motion.span layoutId="ab-efecto" transition={RESORTE.pulsar} className="absolute inset-0 rounded-xl bg-white shadow-sm" />}
            <span className="relative">{nombre}</span>
          </button>
        )
      })}
    </div>
  )
}

/** «Con efecto · Sin efecto · Lo que quita» (P2.6): el mismo control segmentado, con tres. */
function Escucha({ actual, onElegir, nombreQuita }) {
  const opciones = [
    ['con', 'Con'],
    ['sin', 'Sin'],
    ['quita', nombreQuita],
  ]
  return (
    <div role="radiogroup" aria-label="Escuchar" className="grid grid-cols-[auto_auto_auto] gap-1 rounded-2xl bg-zinc-100 p-1">
      {opciones.map(([id, nombre]) => {
        const activa = actual === id
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={activa}
            data-ab={id}
            onClick={() => onElegir(id)}
            className={`relative min-h-11 rounded-xl px-3 text-sm font-bold whitespace-nowrap transition-colors duration-200 ${activa ? (id === 'quita' ? 'text-fijate-tinta' : 'text-zinc-900') : 'text-zinc-500'}`}
          >
            {activa && <motion.span layoutId="ab-efecto" transition={RESORTE.pulsar} className={`absolute inset-0 rounded-xl shadow-sm ${id === 'quita' ? 'bg-fijate-suave' : 'bg-white'}`} />}
            <span className="relative">{nombre}</span>
          </button>
        )
      })}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Curva del filtro
// ---------------------------------------------------------------------------

const F_MIN = 20
const F_MAX = 20000
const xDe = (hz) => Math.log(hz / F_MIN) / Math.log(F_MAX / F_MIN)
const hzDe = (x) => F_MIN * Math.pow(F_MAX / F_MIN, Math.max(0, Math.min(1, x)))
const DB_ABAJO = -36
/** Las formas que cortan (pasa-bajos, pasa-altos, pasa-banda) se dibujan hacia abajo; las que suben o bajan, alrededor de 0 dB. */
const CORTA = { lowpass: true, highpass: true, bandpass: true }
const NOMBRE_FILTRO = { lowpass: 'Pasa-bajos', highpass: 'Pasa-altos', bandpass: 'Pasa-banda', peaking: 'Campana', lowshelf: 'Estantería de graves', highshelf: 'Estantería de agudos' }
const DB_CAMPANA = 18

/**
 * La curva de un filtro o una banda de EQ, calculada como la que suena (`respuestaFiltro`). Se arrastra de lado (la
 * frecuencia) y, en una campana o una estantería, también arriba y abajo (la ganancia). Sin `onCambio` solo se ve
 * (`chica`: más baja, para las tarjetas de components/CurvasFiltro.jsx).
 */
export function CurvaFiltro({ valores, color, apagada = false, onCambio, chica = false }) {
  const { modo = 'lowpass', frecuencia, realce = 0 } = valores
  const svg = useRef(null)
  const arrastre = useRef(null)
  const W = chica ? 200 : 300
  const H = chica ? 100 : 120
  const arriba = 18
  const piso = chica ? H - 8 : H - 22
  const corta = CORTA[modo]
  // Cortes: 0 dB arriba y DB_ABAJO en el piso. Campana y estanterías: 0 dB en medio, ±DB_CAMPANA a los bordes.
  const y0 = corta ? arriba + 6 : (arriba - 6 + piso) / 2
  const yDe = corta ? (db) => y0 - db * ((piso - y0) / -DB_ABAJO) : (db) => y0 - (db * (piso - arriba + 6)) / 2 / DB_CAMPANA
  const dbEn = (hz) => {
    if (apagada) return 0
    const db = respuestaFiltro(valores, hz)
    return corta ? Math.max(DB_ABAJO, db) : Math.max(-DB_CAMPANA, Math.min(DB_CAMPANA, db))
  }
  const puntos = []
  for (let i = 0; i <= 150; i++) {
    const x = i / 150
    puntos.push([x * W, yDe(dbEn(hzDe(x)))])
  }
  const linea = puntos.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
  const area = corta ? `${linea} L${W} ${piso} L0 ${piso} Z` : `${linea} L${W} ${y0} L0 ${y0} Z`
  const xc = xDe(frecuencia) * W
  const yc = yDe(modo === 'peaking' ? realce : modo === 'lowshelf' || modo === 'highshelf' ? realce / 2 : dbEn(frecuencia))
  const conGanancia = !corta

  const desdeDedo = (e) => {
    const r = svg.current.getBoundingClientRect()
    const hz = hzDe((e.clientX - r.left) / r.width)
    onCambio('frecuencia', Math.max(PERILLAS.frecuencia.min, Math.min(PERILLAS.frecuencia.max, hz)))
    if (conGanancia) {
      const y = ((e.clientY - r.top) / r.height) * H
      const db = ((y0 - y) * 2 * DB_CAMPANA) / (piso - arriba + 6) / (modo === 'peaking' ? 1 : 0.5)
      onCambio('realce', Math.round(Math.max(PERILLAS.realce.min, Math.min(PERILLAS.realce.max, db))))
    }
  }
  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${W} ${H}`}
      className={`${chica ? 'h-auto' : 'h-32'} w-full select-none`}
      style={onCambio ? { touchAction: conGanancia ? 'none' : 'pan-y' } : undefined}
      role="img"
      aria-label={`${NOMBRE_FILTRO[modo]} en ${textoHz(frecuencia)}${conGanancia ? `, ${realce > 0 ? '+' : ''}${realce} dB` : ''}`}
      data-curva-filtro={Math.round(frecuencia)}
      data-modo={modo}
      onPointerDown={(e) => {
        if (!onCambio) return
        arrastre.current = e.pointerId
        e.currentTarget.setPointerCapture?.(e.pointerId)
        desdeDedo(e)
      }}
      onPointerMove={(e) => arrastre.current === e.pointerId && desdeDedo(e)}
      onPointerUp={() => (arrastre.current = null)}
      onPointerCancel={() => (arrastre.current = null)}
    >
      {[100, 1000, 10000].map((hz) => (
        <g key={hz}>
          <line x1={xDe(hz) * W} x2={xDe(hz) * W} y1={arriba - 6} y2={piso} style={{ stroke: 'var(--color-zinc-200)' }} strokeDasharray="3 4" />
          {!chica && <text x={xDe(hz) * W} y={H - 6} textAnchor="middle" className="font-dato" style={{ fill: 'var(--color-zinc-500)', fontSize: 11 }}>
            {textoHz(hz)}
          </text>}
        </g>
      ))}
      {!corta && <line x1={0} x2={W} y1={y0} y2={y0} style={{ stroke: 'var(--color-zinc-300)' }} strokeWidth="1.5" />}
      <path d={area} style={{ fill: apagada ? 'var(--color-zinc-100)' : claro(color), transition: 'fill 200ms' }} />
      <path d={linea} fill="none" strokeWidth="3" strokeLinejoin="round" style={{ stroke: apagada ? 'var(--color-zinc-400)' : tinta(color) }} />
      {!apagada && (
        <>
          <line x1={xc} x2={xc} y1={arriba - 6} y2={piso} strokeWidth="2" style={{ stroke: tinta(color) }} />
          <circle cx={xc} cy={yc} r="9" style={{ fill: 'var(--color-white)', stroke: tinta(color) }} strokeWidth="3" />
        </>
      )}
    </svg>
  )
}

// ---------------------------------------------------------------------------
// Medidor de picos
// ---------------------------------------------------------------------------

const M_MIN = -30
const M_MAX = 6
const posMedidor = (db) => (db === -Infinity ? 0 : Math.max(0, Math.min(1, (db - M_MIN) / (M_MAX - M_MIN))))

function Medidor({ refMedidor, zona, color }) {
  const p0 = posMedidor(0)
  const p3 = posMedidor(-3)
  return (
    <div ref={refMedidor} data-medidor data-clip="no" className="group flex flex-col gap-2" style={{ '--nivel': '0%', '--pico': '0%' }}>
      <div className="flex items-baseline justify-between">
        <span className="text-sm font-semibold uppercase tracking-wider text-zinc-500">Pico</span>
        <span className="flex items-center gap-2">
          <span className="rounded-full bg-mal-relleno px-2 py-0.5 text-xs font-bold text-blanco opacity-0 transition-opacity duration-150 group-data-[clip=si]:opacity-100" aria-hidden>
            Clip
          </span>
          <span data-pico-texto className="font-dato text-xl font-medium tabular-nums text-zinc-900">
            −∞
          </span>
        </span>
      </div>
      <div className="relative h-7 overflow-hidden rounded-lg bg-zinc-100">
        {zona && (
          <span
            data-zona
            className="absolute inset-y-0 border-x-2"
            style={{ left: `${posMedidor(zona[0]) * 100}%`, width: `${(posMedidor(zona[1]) - posMedidor(zona[0])) * 100}%`, background: `color-mix(in oklab, ${color} 30%, transparent)`, borderColor: tinta(color) }}
          />
        )}
        {/* La barra: verde hasta −3, oro hasta 0 y rojo pasando el techo (recortada al nivel). */}
        <span
          className="absolute inset-y-1.5 left-0 right-0 rounded-md"
          style={{
            background: `linear-gradient(90deg, var(--color-bien-relleno) ${p3 * 100}%, var(--color-fijate) ${p3 * 100}% ${p0 * 100}%, var(--color-mal) ${p0 * 100}%)`,
            clipPath: 'inset(0 calc(100% - var(--nivel)) 0 0 round 6px)',
          }}
        />
        <span className="absolute inset-y-0 w-[3px] -translate-x-1/2 rounded-full bg-zinc-900" style={{ left: 'var(--pico)' }} />
        <span className="absolute inset-y-0 w-0.5 bg-mal" style={{ left: `${p0 * 100}%` }} aria-hidden />
      </div>
      <div className="relative h-4 font-dato text-xs text-zinc-500" aria-hidden>
        {[-24, -12, -6, 0, 6].map((db) => (
          <span key={db} className="absolute -translate-x-1/2" style={{ left: `${posMedidor(db) * 100}%` }}>
            {db > 0 ? `+${db}` : db}
          </span>
        ))}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Reverb: el golpe seco y su cola
// ---------------------------------------------------------------------------

function ColaReverb({ mezcla, decay, color, apagada }) {
  const W = 300
  const H = 110
  const base = H - 18
  const m = apagada ? 0 : mezcla
  const seco = 1 - m * 0.85
  const largo = Math.min(1, Math.log(decay / 0.3) / Math.log(8 / 0.3)) * (W - 40) + 20
  const barras = 26
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-28 w-full" role="img" aria-label={`Reverb: mezcla ${Math.round(m * 100)} %, decay ${decay.toFixed(1)} s`} data-cola-reverb={Math.round(m * 100)}>
      <line x1="0" x2={W} y1={base} y2={base} style={{ stroke: 'var(--color-zinc-200)' }} />
      {/* El golpe (lo seco). */}
      <rect x="6" width="12" rx="3" y={base - seco * (base - 8)} height={seco * (base - 8)} style={{ fill: 'var(--color-zinc-900)', transition: 'all 150ms' }} />
      {/* La cola (lo mojado): barras que se apagan a lo largo del decay. */}
      {Array.from({ length: barras }, (_, i) => {
        const x = 24 + (i / barras) * largo
        const h = m * (base - 8) * 0.75 * Math.exp(-3.2 * (i / barras))
        return <rect key={i} x={x} width={Math.max(2, largo / barras - 3)} rx="2" y={base - h} height={h} style={{ fill: tinta(color), opacity: 0.35 + 0.65 * (1 - i / barras), transition: 'all 150ms' }} />
      })}
      <text x="12" y={H - 3} textAnchor="middle" className="font-dato" style={{ fill: 'var(--color-zinc-500)', fontSize: 11 }}>
        seco
      </text>
      <text x={24 + largo / 2} y={H - 3} textAnchor="middle" className="font-dato" style={{ fill: 'var(--color-zinc-500)', fontSize: 11 }}>
        cola
      </text>
    </svg>
  )
}
