import { motion } from 'motion/react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { programar } from '../audio/engine.js'
import { HojaCasilla, HojaPropositos } from '../components/HojasBingo.jsx'
import SelectorAnio from '../components/SelectorAnio.jsx'
import TarjetaBingo from '../components/TarjetaBingo.jsx'
import { anioDeHoy, guardarTarjeta, tarjetaDe, useTarjetas } from '../progress/bingo.js'
import { hoy, useBeats } from '../progress/jarron.js'
import { rutas } from '../router.js'
import { NOMBRE_AREA, eventosMelodia, eventosPremio, limpiarCelda, lineasDe, lugar, nueva, sumar, textoBingos, ver } from '../theory/bingo.js'
import { Lapiz, Reproducir } from '../ui/Iconos.jsx'
import { itemLista, lista } from '../ui/movimiento.js'
import Pulsable from '../ui/Pulsable.jsx'
import { VIDRIO } from '../ui/vidrio.js'
import { BotonInicio } from '../ui/Volver.jsx'

const fechaLarga = (f) => {
  const [a, m, d] = f.split('-').map(Number)
  return new Date(a, m - 1, d).toLocaleDateString('es-MX', { day: 'numeric', month: 'long' })
}

/**
 * BINGO DEL AÑO (#/bingo; propuesta aprobada: https://claude.ai/artifact/VCxBqx2W8MFyckZ18ZGDVd, con la tarjeta de solo
 * beats): 24 propósitos en 5 × 5 con el centro gratis. Cada uno destapa una nota de una melodía. Sin racha, sin fecha
 * límite y sin XP; cualquier casilla sin cumplir se cambia todo el año. En enero empieza otra y las de antes se quedan.
 */
export default function PaginaBingo() {
  const tarjetas = useTarjetas()
  const beats = useBeats()
  const ahora = anioDeHoy()
  const [anio, setAnio] = useState(ahora)
  const celdas = tarjetaDe(tarjetas, anio)
  const vistas = useMemo(() => ver(celdas, anio, beats), [celdas, anio, beats])
  const lineas = useMemo(() => lineasDe(vistas), [vistas])
  const anios = [...new Set([...Object.keys(tarjetas).map(Number), ahora])].sort()

  const [elegida, setElegida] = useState(null)
  const [cae, setCae] = useState(null)
  const [hoja, setHoja] = useState(null)
  const [pegando, setPegando] = useState(false)
  const [deshacer, setDeshacer] = useState(null)
  const [suena, setSuena] = useState(null)
  const [tocando, setTocando] = useState(false)
  const sonido = useRef(null)
  useEffect(() => () => sonido.current?.parar(), [])

  const x = elegida === null ? null : vistas[elegida]
  const hechas = vistas.filter((c) => c.f).length - 1
  const cerrar = useCallback(() => setHoja(null), [])

  const tocar = (eventos, melodia) => {
    sonido.current?.parar()
    const yo = programar(eventos, {
      alSonar: (e) => {
        if (e.i === undefined) return
        setSuena(e.i)
        setTimeout(() => setSuena((s) => (s === e.i ? null : s)), 260)
      },
      alParar: () => {
        sonido.current = null
        setSuena(null)
        setTocando(false)
      },
    })
    sonido.current = yo
    setTocando(melodia)
  }
  const elegir = (i) => {
    setElegida(i)
    setCae(null)
    setDeshacer(null)
  }
  const poner = (celda) => {
    guardarTarjeta(anio, celdas.map((c, k) => (k === lugar(elegida) ? celda : c)))
    setCae(null)
    cerrar()
  }
  const mover = (d) => {
    const celda = sumar(celdas[lugar(elegida)], d, hoy())
    const otras = celdas.map((c, k) => (k === lugar(elegida) ? celda : c))
    guardarTarjeta(anio, otras)
    if (!celda.f) {
      setCae(null)
      return
    }
    const nuevas = lineasDe(ver(otras, anio, beats)).filter((l) => !lineas.includes(l))
    setCae({ i: elegida, lineas: nuevas })
    tocar(eventosPremio(elegida, nuevas[0]), false)
  }

  return (
    <motion.main variants={lista} initial="oculta" animate="visible" className="mx-auto flex min-h-dvh max-w-md flex-col gap-3.5 px-4 pt-4 pb-6 sm:pt-7" data-pagina-bingo>
      <motion.header variants={itemLista} className="flex items-center gap-2">
        <BotonInicio />
        <SelectorAnio actual="bingo" />
        <Pulsable
          onClick={() => {
            setPegando(false)
            setHoja('lista')
          }}
          data-ver-lista
          className={`min-h-11 rounded-full px-4 text-base font-medium text-zinc-700 ${VIDRIO}`}
        >
          Lista
        </Pulsable>
      </motion.header>

      <motion.div variants={itemLista} className="flex h-9 items-end justify-between px-1">
        <h1 className="font-titulo text-3xl leading-none font-bold tracking-tight">Bingo {anio}</h1>
        <p className="text-right font-dato text-sm leading-tight font-medium text-zinc-500" aria-live="polite" data-cuenta>
          {lineas.length > 0 && <span className="block text-fijate-tinta">{textoBingos(lineas.length)}</span>}
          {hechas} de 24
        </p>
      </motion.div>

      {anios.length > 1 && (
        <motion.div variants={itemLista} className="flex gap-2 overflow-x-auto" role="group" aria-label="Tus años" data-anios>
          {anios.map((a) => (
            <Pulsable
              key={a}
              onClick={() => {
                sonido.current?.parar()
                setAnio(a)
                elegir(null)
              }}
              aria-pressed={a === anio}
              className={`min-h-11 shrink-0 rounded-full px-4 font-dato text-base font-medium ${a === anio ? 'bg-zinc-900 text-white' : 'bg-white text-zinc-600'}`}
            >
              {a}
            </Pulsable>
          ))}
        </motion.div>
      )}

      <motion.div variants={itemLista} className="mx-auto w-full max-w-[22.5rem]">
        <TarjetaBingo key={anio} vistas={vistas} lineas={lineas} elegida={elegida} onElegir={(i) => elegir(i === elegida ? null : i)} suena={suena} cae={cae} />
      </motion.div>

      <motion.div variants={itemLista} className="flex h-38 flex-col rounded-3xl bg-white px-4 py-3" aria-live="polite" data-ficha>
        {deshacer ? (
          <div className="flex flex-1 items-center">
            <span className="flex-1 font-titulo text-lg font-bold text-zinc-900">Tarjeta cambiada</span>
            <Pulsable
              onClick={() => {
                guardarTarjeta(deshacer.anio, deshacer.celdas)
                elegir(null)
              }}
              data-deshacer
              className="min-h-11 px-2 text-base font-semibold text-produccion-tinta"
            >
              Deshacer
            </Pulsable>
          </div>
        ) : x ? (
          <>
            <div className="flex h-6 items-center text-sm font-semibold" style={{ color: `var(--color-${x.a}-tinta)` }}>
              {x.libre ? 'Gratis' : NOMBRE_AREA[x.a]}
              {!x.f && (
                <Pulsable onClick={() => setHoja('casilla')} aria-label="Cambiar este propósito" data-editar className="-mr-2 ml-auto grid size-11 place-items-center text-zinc-500">
                  <Lapiz className="size-5" />
                </Pulsable>
              )}
            </div>
            <p className="line-clamp-3 flex-1 text-base leading-snug font-semibold text-zinc-900" data-que>
              {x.q || x.c}
            </p>
            {!x.libre && (
              <div className="flex min-h-11 items-center gap-2 text-sm text-zinc-500">
                {x.f ? (
                  <>
                    <span className="flex-1">Cumplido el {fechaLarga(x.f)}</span>
                    {!x.s && (
                      <Pulsable onClick={() => mover(-1)} data-desmarcar className="min-h-11 px-2 text-base font-semibold text-zinc-600">
                        Desmarcar
                      </Pulsable>
                    )}
                  </>
                ) : x.s ? (
                  <>
                    <span className="flex-1">
                      Llevas {x.v} de {x.n}, según Tu jarrón
                    </span>
                    {anio === ahora && (
                      <Pulsable href={rutas.jarron(true)} data-al-jarron className="grid min-h-11 place-items-center rounded-2xl bg-produccion-relleno px-4 text-base font-semibold text-blanco">
                        Terminé uno
                      </Pulsable>
                    )}
                  </>
                ) : (
                  <>
                    <Pulsable onClick={() => mover(1)} data-cumplir className="min-h-11 flex-1 rounded-2xl text-base font-semibold text-blanco" style={{ backgroundColor: `var(--color-${x.a}-relleno)` }}>
                      {x.n > 1 ? `Uno más · ${x.v} de ${x.n}` : 'Lo cumplí'}
                    </Pulsable>
                    {x.v > 0 && (
                      <Pulsable onClick={() => mover(-1)} aria-label="Uno menos" data-uno-menos className="min-h-11 min-w-11 text-base font-semibold text-zinc-600">
                        −1
                      </Pulsable>
                    )}
                  </>
                )}
              </div>
            )}
          </>
        ) : (
          <p className="m-auto text-base text-zinc-500">Toca una casilla</p>
        )}
      </motion.div>

      <motion.div variants={itemLista}>
        <Pulsable tipo="tarjeta" onClick={() => (tocando ? sonido.current?.parar() : tocar(eventosMelodia(vistas), true))} aria-pressed={tocando} data-melodia className="flex min-h-14 w-full items-center gap-3 rounded-3xl bg-white px-4 text-base font-semibold text-zinc-900">
          {tocando ? <span aria-hidden className="m-1 size-4 rounded-[3px] bg-current" /> : <Reproducir className="size-6" />}
          Tu melodía
          <span className="ml-auto font-dato text-sm font-medium text-zinc-500">{hechas + 1} de 25 notas</span>
        </Pulsable>
      </motion.div>

      <HojaCasilla
        abierta={hoja === 'casilla' && Boolean(x)}
        onCerrar={cerrar}
        celda={x}
        celdas={celdas}
        onGuardar={(d) => {
          const antes = celdas[lugar(elegida)]
          // Con menos veces de las que ya van, queda cumplida hoy.
          poner(limpiarCelda({ ...antes, ...d, f: antes.v >= d.n ? hoy() : null }))
        }}
        onIdea={(i) => poner(nueva(i))}
      />
      <HojaPropositos
        abierta={hoja === 'lista'}
        onCerrar={cerrar}
        pegando={pegando}
        setPegando={setPegando}
        vistas={vistas}
        celdas={celdas}
        anio={anio}
        onElegir={(i) => {
          cerrar()
          elegir(i)
        }}
        onPegar={(t) => {
          cerrar()
          elegir(null)
          setDeshacer({ anio: t.anio, celdas: tarjetaDe(tarjetas, t.anio) })
          guardarTarjeta(t.anio, t.celdas)
          setAnio(t.anio)
        }}
      />
    </motion.main>
  )
}
