import { useEffect, useRef, useState } from 'react'
import { soloCanales } from '../audio/canales.js'
import { cargarDinamicaFina } from '../audio/dinamicaFina.js'
import { PERILLAS, aPerilla, aValor, ponerCadena, quitarCadenas } from '../audio/efectos.js'
import { bucleSonido } from '../audio/sonido.js'
import { FORMAS, loopModula, modula } from '../theory/modulacion.js'
import { claro, tinta } from '../ui/color.js'
import Pulsable from '../ui/Pulsable.jsx'
import { IconoPlay } from './BotonSonido.jsx'
import { OndaLFO } from './DibujoModula.jsx'
import Perilla from './Perilla.jsx'

const MUEVE = [
  ['tremolo', 'Volumen'],
  ['vibrato', 'Tono'],
  ['filtro', 'Brillo'],
  ['lado', 'Lado'],
]

/**
 * UNA MANO QUE NO SE CANSA (L20, P2.11; paso `texto` con `mano: true`): un LFO gira una perilla sin parar. Se elige cuál
 * (Volumen, Tono, Brillo o Lado) y se oye moverse un acorde; dos perillas: Velocidad y Profundidad.
 */
export default function ManoSola({ color }) {
  const [valores, setValores] = useState(() => modula('tremolo'))
  const [sonando, setSonando] = useState(false)
  const cadena = useRef(null)
  const bucle = useRef(null)
  const dibujo = useRef(null)
  const reloj = useRef(0)
  useEffect(() => {
    cargarDinamicaFina()
    return () => bucle.current?.parar()
  }, [])

  const empezar = (v) => {
    quitarCadenas()
    soloCanales(null)
    const c = ponerCadena([{ ...v }], { canal: 'acordes' })
    cadena.current = c
    const b = bucleSonido(loopModula('pad'), {
      alParar: () => {
        if (bucle.current === b) bucle.current = null
        cancelAnimationFrame(reloj.current)
        c.quitar()
        cadena.current = null
        dibujo.current?.reiniciar()
        setSonando(false)
      },
    })
    bucle.current = b
    setSonando(true)
    const cuadro = () => {
      dibujo.current?.pintar({ fina: c.estadoDinamica() })
      reloj.current = requestAnimationFrame(cuadro)
    }
    reloj.current = requestAnimationFrame(cuadro)
  }
  const poner = (v) => {
    setValores((x) => ({ ...x, ...v }))
    cadena.current?.poner(0, v)
  }
  const elegir = (forma) => {
    const v = modula(forma)
    if (bucle.current) poner(v)
    else {
      setValores(v)
      empezar(v)
    }
  }

  return (
    <section className="flex flex-col gap-3" data-mano-sola={valores.forma} data-sonando={sonando || undefined}>
      <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Qué perilla mueve">
        {MUEVE.map(([forma, nombre]) => {
          const si = valores.forma === forma
          return (
            <Pulsable
              key={forma}
              role="radio"
              aria-checked={si}
              data-mueve={forma}
              onClick={() => elegir(forma)}
              className="min-h-12 rounded-2xl border-2 px-1 text-base font-semibold transition-colors duration-200"
              style={si ? { background: claro(color), borderColor: color, color: tinta(color) } : { background: 'var(--color-white)', borderColor: 'var(--color-zinc-200)', color: 'var(--color-zinc-700)' }}
            >
              {nombre}
            </Pulsable>
          )
        })}
      </div>
      <div className="flex flex-col gap-4 rounded-3xl border border-zinc-200 bg-white p-4">
        <div className="flex items-center justify-between gap-3">
          <Pulsable
            onClick={() => (sonando ? bucle.current?.parar() : empezar(valores))}
            data-panel-play
            aria-pressed={sonando}
            className={`flex min-h-12 items-center gap-3 rounded-2xl border py-1.5 pl-2 pr-4 text-base font-medium transition-colors duration-200 ${
              sonando ? 'border-sky-300 bg-sky-50 text-sky-900' : 'border-zinc-200 bg-white text-zinc-800'
            }`}
          >
            <IconoPlay sonando={sonando} />
            {sonando ? 'Parar' : 'Reproducir'}
          </Pulsable>
          <span className="font-titulo text-xl font-bold" style={{ color: tinta(color) }} data-nombre-mano>
            {FORMAS[valores.forma].nombre}
          </span>
        </div>
        <OndaLFO ref={dibujo} valores={valores} color={color} />
        <div className="flex flex-wrap justify-center gap-x-8 gap-y-3">
          {['velocidad', 'profundidad'].map((clave) => {
            const id = `modula.${clave}`
            return (
              <Perilla
                key={clave}
                id={clave}
                etiqueta={PERILLAS[id].nombre}
                valor={aPerilla(id, valores[clave])}
                texto={PERILLAS[id].texto(valores[clave])}
                paso={0.01}
                onCambio={(x) => poner({ [clave]: aValor(id, x) })}
                color={color}
              />
            )
          })}
        </div>
      </div>
    </section>
  )
}
