import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { acentoLeccion } from '../../content/index.js'
import { textoHz } from '../../audio/efectos.js'
import { Bombilla, Check } from '../../ui/Iconos.jsx'
import { POP } from '../../ui/movimiento.js'
import PanelEfecto from '../PanelEfecto.jsx'
import Rich from '../Rich.jsx'

/** Tiempo sonando dentro de una zona para que cuente como escuchada (ms). */
const OIR_ZONA = 1000
/** Ventana en la que se mide el pico al ajustar (ms): más de un compás del loop. */
const VENTANA = 2500
/** Tras mover el fader, lo que se ignora mientras el volumen llega (ms). */
const GRACIA = 200
/** Encontrar: tiempo sonando con la campana sobre la resonancia (ms) y lo cerca que cuenta (octavas). */
const OIR_PITIDO = 700
const CERCA = 1 / 3

/**
 * Paso `efecto` (Producción 2 «Efectos»: el PANEL DE EFECTO, components/PanelEfecto.jsx). Un loop suena a través de un
 * efecto con sus perillas.
 *
 * paso: { fuente (sonido con groove), efectos: [{ tipo, …valores }], perillas: ['frecuencia'], comparar, igualar, objetivo }
 * paso.objetivo:
 *  - { tipo: 'explorar', instruccion, zonas: [{ nombre, clave: 'frecuencia', hasta: 400 } | { nombre, desde: 8000 } |
 *      { nombre: 'Sin efecto', ab: 'sin' }], mensaje }
 *      → oír cada zona (1 s sonando con la perilla ahí, o con «Sin efecto»): casillas que se llenan en verde.
 *  - { tipo: 'ajustar', instruccion, zona: [-6, -3], mensaje }
 *      → que los picos de un compás entero queden dentro de la zona del medidor (dB).
 *  - { tipo: 'encontrar', resonancia: 1600 | [1000, 1600, 2500], instruccion, mensaje } (S5 «Barrer y cortar»)
 *      → efectos: [la resonancia escondida (filtro peaking), la campana del usuario (filtro peaking)], efecto: 1.
 *        Barrer con la campana SUBIDA hasta pasar por encima de la resonancia (a ⅓ de octava, +6 dB o más, 0,7 s)
 *        = «Encuéntralo» en oro con la frecuencia; luego bajarla ahí (−6 dB o menos, 0,7 s) = «Córtalo» en verde.
 * No puntúa (como explorar en el resto de la app).
 */
export default function EfectoEjercicio({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const color = acentoLeccion(leccionId)
  if (objetivo.tipo === 'ajustar') return <Ajustar paso={paso} color={color} setAccion={setAccion} siguiente={siguiente} />
  if (objetivo.tipo === 'encontrar') return <Encontrar paso={paso} color={color} setAccion={setAccion} siguiente={siguiente} />
  return <Explorar paso={paso} color={color} setAccion={setAccion} siguiente={siguiente} />
}

function Instruccion({ texto }) {
  if (!texto) return null
  return (
    <p className="text-lg font-semibold leading-snug">
      <Rich>{texto}</Rich>
    </p>
  )
}

const valoresDe = (paso) => ({ ...paso.efectos[paso.efecto ?? 0] })

/** ¿La zona suena ahora? (con la perilla en su rango y el efecto puesto, o «Sin efecto»). */
function enZona(z, valores, conEfecto) {
  if (z.ab) return z.ab === 'sin' ? !conEfecto : conEfecto
  if (!conEfecto) return false
  const v = valores[z.clave]
  return (z.desde === undefined || v >= z.desde) && (z.hasta === undefined || v <= z.hasta)
}

// ---------------------------------------------------------------------------
// Explorar: oír cada zona
// ---------------------------------------------------------------------------

function Explorar({ paso, color, setAccion, siguiente }) {
  const { objetivo } = paso
  const zonas = objetivo.zonas ?? []
  const [oidas, setOidas] = useState([])
  const estado = useRef({ valores: valoresDe(paso), conEfecto: true, antes: null, tiempo: zonas.map(() => 0) })
  const listo = zonas.every((_, i) => oidas.includes(i))

  const alPico = (_, t) => {
    const e = estado.current
    const dt = e.antes === null ? 0 : Math.min(100, t - e.antes)
    e.antes = t
    zonas.forEach((z, i) => {
      if (!enZona(z, e.valores, e.conEfecto)) return
      e.tiempo[i] += dt
      if (e.tiempo[i] >= OIR_ZONA) setOidas((o) => (o.includes(i) ? o : [...o, i]))
    })
  }

  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : oidas.length === 0 ? 'Dale a Reproducir y gira la perilla' : `Escucha cada casilla (${oidas.length}/${zonas.length})`,
      feedback: listo ? { tipo: 'bien', titulo: objetivo.tituloBien ?? '¡Eso hace!', texto: objetivo.mensaje } : null,
      onClick: siguiente,
    })
  }, [listo, oidas.length, zonas.length, objetivo, setAccion, siguiente])

  return (
    <div className="flex flex-col gap-4">
      <Instruccion texto={objetivo.instruccion} />
      {/* Las casillas, arriba del panel: se ven encenderse mientras se gira la perilla. */}
      <ul className={`grid gap-2 ${zonas.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`} aria-label="Lo que falta escuchar">
        {zonas.map((z, i) => {
          const ok = oidas.includes(i)
          return (
            <li key={z.nombre}>
              <motion.div
                initial={false}
                animate={ok ? POP : { scale: 1 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
                data-zona-efecto={z.nombre}
                data-oida={ok || undefined}
                className={`flex min-h-12 items-center justify-center gap-1.5 rounded-2xl border-2 px-2 text-center text-base font-semibold transition-colors duration-200 ${
                  ok ? 'border-bien-relleno bg-bien-relleno text-blanco' : 'border-zinc-200 bg-white text-zinc-700'
                }`}
              >
                {ok && <Check className="size-4 shrink-0" />}
                {z.nombre}
              </motion.div>
            </li>
          )
        })}
      </ul>
      <PanelEfecto
        fuente={paso.fuente}
        efectos={paso.efectos}
        efecto={paso.efecto ?? 0}
        perillas={paso.perillas ?? []}
        comparar={paso.comparar}
        igualar={paso.igualar}
        color={color}
        onValores={(v) => (estado.current.valores = v)}
        onComparar={(si) => (estado.current.conEfecto = si)}
        onSonando={(si) => !si && (estado.current.antes = null)}
        onPico={alPico}
      />
    </div>
  )
}

// ---------------------------------------------------------------------------
// Ajustar: llevar los picos a una zona del medidor
// ---------------------------------------------------------------------------

function Ajustar({ paso, color, setAccion, siguiente }) {
  const { objetivo } = paso
  const [lo, hi] = objetivo.zona
  const [estado, setEstado] = useState('quieto') // quieto | midiendo | fuerte | bajo | listo
  // Los picos de los últimos VENTANA ms (ventana que corre): así, al bajar el fader, lo fuerte de antes sale solo.
  const ventana = useRef({ desde: null, picos: [] })
  const fijo = useRef(false)

  const alPico = (db, t) => {
    if (fijo.current) return
    const v = ventana.current
    if (v.desde === null) v.desde = t
    if (t - v.desde < GRACIA) return // el volumen aún se está moviendo
    v.picos.push([t, db])
    while (v.picos[0][0] < t - VENTANA) v.picos.shift()
    const max = v.picos.reduce((m, p) => Math.max(m, p[1]), -Infinity)
    let nuevo = 'midiendo'
    if (max > hi) nuevo = 'fuerte'
    else if (t - v.desde - GRACIA >= VENTANA) nuevo = max < lo ? 'bajo' : 'listo'
    if (nuevo === 'listo') fijo.current = true
    setEstado((e) => (e === nuevo ? e : nuevo))
  }
  // Al mover el fader se vuelve a medir desde cero.
  const reiniciar = () => {
    if (fijo.current) return
    ventana.current = { desde: null, picos: [] }
  }

  const listo = estado === 'listo'
  const ayuda = {
    quieto: 'Dale a Reproducir',
    midiendo: 'Escuchando los picos…',
    fuerte: 'Los picos se pasan: bájale',
    bajo: 'Muy bajito: súbele un poco',
  }[estado]

  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : ayuda,
      feedback: listo ? { tipo: 'bien', titulo: objetivo.tituloBien ?? '¡Con espacio!', texto: objetivo.mensaje } : null,
      onClick: siguiente,
    })
  }, [listo, ayuda, objetivo, setAccion, siguiente])

  return (
    <div className="flex flex-col gap-4" data-ajustar={estado}>
      <Instruccion texto={objetivo.instruccion} />
      <PanelEfecto
        fuente={paso.fuente}
        efectos={paso.efectos}
        efecto={paso.efecto ?? 0}
        perillas={paso.perillas ?? []}
        zona={objetivo.zona}
        color={color}
        onValores={reiniciar}
        onSonando={(si) => !si && reiniciar()}
        onPico={alPico}
      />
    </div>
  )
}

// ---------------------------------------------------------------------------
// Encontrar: barrer con la campana subida y cortar la resonancia (S5)
// ---------------------------------------------------------------------------

function Encontrar({ paso, color, setAccion, siguiente }) {
  const { objetivo } = paso
  // Una resonancia de la lista, al azar al abrir el paso (así repetirlo no es de memoria); va en el efecto 0.
  const [{ meta, efectos }] = useState(() => {
    const lista = [].concat(objetivo.resonancia)
    const f = lista[Math.floor(Math.random() * lista.length)]
    return { meta: f, efectos: paso.efectos.map((e, i) => (i === 0 ? { ...e, frecuencia: f } : e)) }
  })
  const [fase, setFase] = useState('buscar') // buscar | encontrado | cortado
  const estado = useRef({ valores: valoresDe(paso), antes: null, tiempo: 0, fase: 'buscar' })

  const alPico = (_, t) => {
    const e = estado.current
    const dt = e.antes === null ? 0 : Math.min(100, t - e.antes)
    e.antes = t
    if (e.fase === 'cortado') return
    const { frecuencia, realce = 0 } = e.valores
    const cerca = Math.abs(Math.log2(frecuencia / meta)) <= CERCA
    const bien = cerca && (e.fase === 'buscar' ? realce >= 6 : realce <= -6)
    e.tiempo = bien ? e.tiempo + dt : 0
    if (e.tiempo < OIR_PITIDO) return
    e.tiempo = 0
    e.fase = e.fase === 'buscar' ? 'encontrado' : 'cortado'
    setFase(e.fase)
  }

  const listo = fase === 'cortado'
  const ayuda = {
    buscar: 'Barre con la campana subida hasta que chille',
    encontrado: 'Ahora baja la ganancia ahí mismo',
  }[fase]

  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : ayuda,
      feedback: listo ? { tipo: 'bien', titulo: objetivo.tituloBien ?? '¡Limpio!', texto: objetivo.mensaje } : null,
      onClick: siguiente,
    })
  }, [listo, ayuda, objetivo, setAccion, siguiente])

  const encontrado = fase !== 'buscar'
  return (
    <div className="flex flex-col gap-4" data-encontrar={fase} data-resonancia={meta}>
      <Instruccion texto={objetivo.instruccion} />
      <ul className="grid grid-cols-2 gap-2" aria-label="Lo que falta">
        <li>
          <motion.div
            initial={false}
            animate={encontrado ? POP : { scale: 1 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            data-chip-encontrar={encontrado ? 'si' : 'no'}
            className={`flex min-h-12 items-center justify-center gap-1.5 rounded-2xl border-2 px-2 text-center text-base font-semibold transition-colors duration-200 ${
              encontrado ? 'border-fijate bg-fijate-suave text-fijate-tinta' : 'border-zinc-200 bg-white text-zinc-700'
            }`}
          >
            {encontrado && <Bombilla className="size-4 shrink-0" />}
            {encontrado ? `Aquí: ${textoHz(meta)}` : 'Encuéntralo'}
          </motion.div>
        </li>
        <li>
          <motion.div
            initial={false}
            animate={listo ? POP : { scale: 1 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            data-chip-cortar={listo ? 'si' : 'no'}
            className={`flex min-h-12 items-center justify-center gap-1.5 rounded-2xl border-2 px-2 text-center text-base font-semibold transition-colors duration-200 ${
              listo
                ? 'border-bien-relleno bg-bien-relleno text-blanco'
                : encontrado
                  ? 'border-zinc-300 bg-white text-zinc-800'
                  : 'border-dashed border-zinc-200 bg-white text-zinc-400'
            }`}
          >
            {listo && <Check className="size-4 shrink-0" />}
            {listo ? 'Cortado' : 'Córtalo'}
          </motion.div>
        </li>
      </ul>
      <PanelEfecto
        fuente={paso.fuente}
        efectos={efectos}
        efecto={paso.efecto ?? 1}
        perillas={paso.perillas ?? ['frecuencia', 'realce']}
        color={color}
        onValores={(v) => (estado.current.valores = v)}
        onSonando={(si) => !si && (estado.current.antes = null)}
        onPico={alPico}
      />
    </div>
  )
}
