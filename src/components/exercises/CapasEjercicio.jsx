import { useEffect, useRef, useState } from 'react'
import { acentoLeccion } from '../../content/index.js'
import { ZONAS_CAPAS, fallaBajo, queSuena } from '../../theory/capas.js'
import { frecuencia } from '../../theory/notas.js'
import { FORMAS_ONDA, LINEA, NOMBRES_ONDA, dibujoOnda } from '../../theory/ondas.js'
import { claro, tinta } from '../../ui/color.js'
import Pulsable from '../../ui/Pulsable.jsx'
import { DibujoLatido } from '../DibujoVoces.jsx'
import Perilla from '../Perilla.jsx'
import Rich from '../Rich.jsx'
import { useOscilador } from '../useOscilador.js'
import CasillasZona from './CasillasZona.jsx'
import { useAvisarRonda } from './rondaActual.js'
import { BotonBucle } from './SubidaEjercicio.jsx'

const OIR_ZONA = 1200
/** Una casilla de la melodía a 90 BPM (ms). */
const PASO = 60000 / 90 / 4
const VUELTA = 16
const OCTAVAS = [-1, 0, 1]
const VOCES = [1, 3, 7]

/**
 * Paso `capas` (S19 «Arma las capas», P3.2): varios osciladores tocando una melodía en bucle, cada uno en su tarjeta.
 *  - objetivo { tipo: 'explorar', instruccion, capas, zonas: [{ nombre, suena: 'piso' | 'brillo' | 'lleno' }], tituloBien,
 *    mensaje }: onda, octava (−1 · 0 · +1) y volumen de cada uno. No puntúa.
 *  - objetivo { tipo: 'arreglar', instruccion, linea, capas: [arriba, abajo], solucion: [voces, voces], avisos: { falla:
 *    [título, texto] }, tituloBien, tituloMal, explicacion }: cuántas voces lleva cada uno, con su latido a la vista. PUNTÚA.
 */
export default function CapasEjercicio(props) {
  return props.paso.objetivo.tipo === 'arreglar' ? <Arreglar {...props} /> : <Explorar {...props} />
}

/** Un tono que recorre la melodía en bucle, sin cortar la nota. `alSonar(dt)` en cada cuadro. */
function useMelodia(onda, linea, alSonar) {
  const [nota, setNota] = useState(linea[0][0])
  const reloj = useRef(0)
  const osc = useOscilador(onda, nota, (dt) => {
    reloj.current += dt
    const casilla = (reloj.current / PASO) % VUELTA
    setNota(linea.findLast(([, inicio]) => inicio <= casilla)[0])
    alSonar?.(dt)
  })
  useEffect(() => {
    if (osc.sonando) return
    reloj.current = 0
    setNota(linea[0][0])
  }, [osc.sonando, linea])
  return { ...osc, nota }
}

const TRAZOS = Object.fromEntries(FORMAS_ONDA.map((f) => [f, dibujoOnda({ forma: f }, 1.5, 60).map((y, i) => `${i ? 'L' : 'M'}${(2 + (i * 24) / 60).toFixed(1)} ${(9 - y * 6.5).toFixed(1)}`).join('')]))

function Grupo({ nombre, opciones, elegida, onElegir, color, dibujo, disabled }) {
  return (
    <div className="grid gap-1 rounded-2xl bg-zinc-100 p-1" style={{ gridTemplateColumns: `repeat(${opciones.length}, minmax(0, 1fr))` }} role="group" aria-label={nombre}>
      {opciones.map((o) => (
        <Pulsable
          key={o.valor}
          data-opcion-capa={o.valor}
          aria-label={o.nombre}
          aria-pressed={elegida === o.valor}
          disabled={disabled}
          onClick={() => onElegir(o.valor)}
          className={`grid min-h-11 place-items-center rounded-xl font-dato text-base font-medium transition-colors duration-200 ${elegida === o.valor ? 'bg-white shadow-sm' : 'text-zinc-600'}`}
          style={elegida === o.valor ? { color: tinta(color) } : undefined}
        >
          {dibujo ? (
            <svg viewBox="0 0 28 18" className="w-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
              <path d={TRAZOS[o.valor]} />
            </svg>
          ) : (
            o.texto
          )}
        </Pulsable>
      ))}
    </div>
  )
}

function Explorar({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const { zonas } = objetivo
  const color = acentoLeccion(leccionId)
  const [capas, setCapas] = useState(objetivo.capas)
  const [oidas, setOidas] = useState([])
  const tiempo = useRef(zonas.map(() => 0))
  const q = queSuena(capas)
  const { sonando, alternar, empezar } = useMelodia({ capas }, LINEA, (dt) =>
    zonas.forEach((z, i) => {
      if (!ZONAS_CAPAS[z.suena](q)) return
      tiempo.current[i] += dt
      if (tiempo.current[i] >= OIR_ZONA) setOidas((o) => (o.includes(i) ? o : [...o, i]))
    }),
  )
  const listo = oidas.length === zonas.length
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : oidas.length ? `Busca cada sonido (${oidas.length}/${zonas.length})` : 'Dale a Reproducir y súbele al 2 o al 3',
      feedback: listo ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje } : null,
      onClick: siguiente,
    })
  }, [listo, oidas.length, zonas.length, objetivo, setAccion, siguiente])
  const poner = (i, cambio) => {
    setCapas((c) => c.map((x, k) => (k === i ? { ...x, ...cambio } : x)))
    empezar()
  }
  return (
    <div className="flex flex-col gap-3" data-capas={listo ? 'listo' : 'jugando'}>
      <p className="text-lg font-semibold leading-snug">
        <Rich>{objetivo.instruccion}</Rich>
      </p>
      <CasillasZona zonas={zonas} oidas={oidas} />
      <BotonBucle sonando={sonando} onClick={alternar} />
      {capas.map((c, i) => {
        const apagado = c.nivel < 0.05
        return (
          <section key={i} data-capa={i + 1} aria-label={`Oscilador ${i + 1}`} className="flex items-center gap-2 rounded-3xl border border-zinc-200 bg-white p-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-xl font-dato text-base font-medium transition-colors duration-200" style={apagado ? { background: 'var(--color-zinc-100)', color: 'var(--color-zinc-500)' } : { background: claro(color), color: tinta(color) }}>
              {i + 1}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <Grupo nombre="Onda" dibujo color={color} opciones={FORMAS_ONDA.map((f) => ({ valor: f, nombre: NOMBRES_ONDA[f] }))} elegida={c.forma} onElegir={(forma) => poner(i, { forma })} />
              <Grupo
                nombre="Octava"
                color={color}
                opciones={OCTAVAS.map((o) => ({ valor: o, texto: o > 0 ? '+1' : o ? '−1' : '0', nombre: o > 0 ? 'Una octava arriba' : o ? 'Una octava abajo' : 'Misma octava' }))}
                elegida={c.octava}
                onElegir={(octava) => poner(i, { octava })}
              />
            </div>
            <div className="w-[7.25rem] shrink-0">
              <Perilla id={`volumen-${i + 1}`} etiqueta="Vol." valor={c.nivel} color={color} onCambio={(nivel) => poner(i, { nivel })} />
            </div>
          </section>
        )
      })}
    </div>
  )
}

function Arreglar({ paso, leccionId, setAccion, siguiente, completar, fallo }) {
  const { objetivo } = paso
  const color = acentoLeccion(leccionId)
  useAvisarRonda(0)
  const [capas, setCapas] = useState(objetivo.capas)
  const [aviso, setAviso] = useState(null)
  const [intentos, setIntentos] = useState(0)
  const [resultado, setResultado] = useState(null)
  const terminado = resultado !== null
  const { sonando, oido, alternar, empezar, nota } = useMelodia({ capas }, objetivo.linea)

  useEffect(() => {
    if (terminado) {
      return setAccion({
        label: 'Continuar',
        avanza: true,
        feedback: { tipo: resultado === 'bien' ? 'bien' : 'error', titulo: resultado === 'bien' ? objetivo.tituloBien : objetivo.tituloMal, texto: objetivo.explicacion },
        onClick: () => {
          completar?.({ aciertos: resultado === 'bien' && intentos === 1 ? 1 : 0, total: 1 })
          siguiente()
        },
      })
    }
    setAccion({
      label: 'Comprobar',
      disabled: !oido,
      ayuda: oido || aviso ? null : sonando ? 'Escúchalo un momento' : 'Dale a Reproducir',
      feedback: aviso ? { tipo: 'mal', titulo: objetivo.avisos[aviso][0], texto: objetivo.avisos[aviso][1] } : null,
      onClick: () => {
        const falla = fallaBajo(capas)
        setIntentos(intentos + 1)
        if (!falla) {
          setAviso(null)
          setResultado('bien')
        } else if (intentos === 0) setAviso(falla)
        else {
          fallo?.(0)
          setAviso(null)
          setCapas((c) => c.map((x, i) => ({ ...x, voces: objetivo.solucion[i] })))
          setResultado('rojo')
        }
      },
    })
  }, [terminado, resultado, oido, sonando, aviso, intentos, capas, objetivo, setAccion, siguiente, completar, fallo])

  const trazo = resultado === 'rojo' ? 'var(--color-mal)' : resultado === 'bien' ? 'var(--color-bien)' : color
  return (
    <div className="flex flex-col gap-3" data-arreglar={resultado ?? (aviso ? `aviso-${aviso}` : 'jugando')}>
      <p className="text-lg font-semibold leading-snug">
        <Rich>{objetivo.instruccion}</Rich>
      </p>
      {capas.map((c, i) => (
        <section key={i} data-capa={i + 1} className="flex flex-col gap-2 rounded-3xl border border-zinc-200 bg-white p-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-titulo text-lg font-bold leading-tight">{i ? 'Una octava abajo' : 'Arriba'}</h2>
            <div className="w-40 shrink-0">
              <Grupo
                nombre="Voces"
                color={color}
                disabled={terminado}
                opciones={VOCES.map((n) => ({ valor: n, texto: n, nombre: n === 1 ? '1 voz' : `${n} voces` }))}
                elegida={c.voces}
                onElegir={(voces) => {
                  setAviso(null)
                  setCapas((l) => l.map((x, k) => (k === i ? { ...x, voces } : x)))
                  empezar()
                }}
              />
            </div>
          </div>
          <DibujoLatido capa={c} hz={frecuencia(nota) * 2 ** (c.octava ?? 0)} sonando={sonando} color={trazo} alto={56} />
        </section>
      ))}
      <BotonBucle sonando={sonando} onClick={alternar} />
    </div>
  )
}
