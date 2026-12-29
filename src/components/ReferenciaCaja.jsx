import { useEffect, useRef, useState } from 'react'
import { escucharSalida, pararReferencia, rodarReferencia, turno } from '../audio/salida.js'
import { CAJA_REF, guardarAudio, leerAudio, nuevoAudio } from '../progress/audios.js'
import { SR } from '../theory/cortes.js'
import { fuerte, igualada, medir, nuevaCuenta, sumarVentana, VENTANA } from '../theory/referencias.js'
import { Carpeta, Cerrar } from '../ui/Iconos.jsx'
import Pulsable from '../ui/Pulsable.jsx'
import Siluetas from './Siluetas.jsx'
import TraerAudio from './TraerAudio.jsx'
import { TUYA_REF } from './exercises/AlLadoEjercicio.jsx'
import { Segmentado } from './exercises/PuntoFiltro.jsx'

/** Cada cuánto se mide tu ritmo (ms) y cada cuántas veces se vuelve a dibujar. */
const [CADA, DIBUJA] = [50, 8]
/** Lo que se le deja de techo (dB por debajo del máximo) y lo fuerte que sale si tu ritmo aún no se ha oído. */
const [TECHO, SIN_OIR] = [0.95, 0.35]

/**
 * TU REFERENCIA en la Caja de ritmos (P4.6): una canción de tu dispositivo, tan fuerte como tu ritmo; un toque cambia entre las dos.
 *  - nombre: el de la guardada (null = no hay) · audio: su id · activa: la vista «Mezcla» está abierta · suena(): ¿va el ritmo?
 * El ritmo sigue corriendo, callado, mientras suena la referencia (audio/salida.js).
 */
export function useReferencia({ nombre, audio, activa, suena, onPerdida }) {
  const [quien, setQuien] = useState('tuya')
  const [ella, setElla] = useState(null) // { d, barras, pico }
  const [mia, setMia] = useState(null) // las 30 barras de tu ritmo
  const rueda = useRef(false)
  const cuenta = useRef(nuevaCuenta())
  const poner = (d) => {
    pararReferencia()
    rueda.current = false
    setElla(d && { d, barras: medir(d), pico: d.reduce((m, x) => Math.max(m, Math.abs(x)), 0.01) })
  }
  const perdida = useRef(onPerdida)
  perdida.current = onPerdida
  useEffect(() => {
    if (!nombre || ella) return
    let vive = true
    leerAudio(audio ?? CAJA_REF).then((d) => vive && (d ? poner(d) : perdida.current()))
    return () => {
      vive = false
    }
  }, [nombre]) // eslint-disable-line react-hooks/exhaustive-deps

  // Tu ritmo, medido mientras suena.
  const vaRitmo = useRef(suena)
  vaRitmo.current = suena
  const escucha = activa && Boolean(ella)
  useEffect(() => {
    if (!escucha) return
    let n = 0
    const reloj = setInterval(() => {
      if (!vaRitmo.current()) return
      const { d, sr } = escucharSalida(VENTANA)
      sumarVentana(cuenta.current, d, sr)
      if (++n % DIBUJA === 0 && fuerte(cuenta.current.barras) > -50) setMia([...cuenta.current.barras])
    }, CADA)
    return () => clearInterval(reloj)
  }, [escucha])

  const oyeRef = escucha && quien === 'ref'
  // La ganancia se decide al cambiar: si se midiera a cada rato, la referencia subiría y bajaría sola.
  const nivel = () => Math.min(TECHO / ella.pico, mia ? 10 ** ((fuerte(mia) - fuerte(ella.barras)) / 20) : SIN_OIR)
  const rodar = () => {
    if (!oyeRef || rueda.current) return
    rodarReferencia(ella.d, SR)
    rueda.current = true
  }
  useEffect(() => {
    if (!oyeRef) return turno(null)
    if (vaRitmo.current()) rodar()
    turno(nivel())
  }, [oyeRef, ella]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!activa) setQuien('tuya')
  }, [activa])

  return {
    quien: oyeRef ? 'ref' : 'tuya',
    setQuien,
    ella,
    mia,
    /** En cada paso del ritmo: la referencia arranca con él. */
    alPaso: rodar,
    alParar: () => {
      pararReferencia()
      rueda.current = false
    },
    /** La guarda y dice con qué id. */
    guardar: (d) => {
      const id = nuevoAudio(CAJA_REF)
      guardarAudio(id, d)
      poner(d)
      setQuien('tuya')
      return id
    },
    quitar: () => {
      poner(null)
      setQuien('tuya')
    },
  }
}

/** Lo que se ve: el botón para abrirla o, ya abierta, las dos siluetas y a quién oyes. `empezar`/`parar`: el ritmo. */
export default function ReferenciaCaja({ referencia, nombre, onNombre, lugar, color, empezar, parar }) {
  const { quien, setQuien, ella, mia, guardar, quitar } = referencia
  const [abierta, setAbierta] = useState(false)
  const abrir = () => {
    setQuien('tuya')
    parar()
    setAbierta(true)
  }
  const barras = { tuya: mia && igualada(mia, lugar), ref: ella && igualada(ella.barras, lugar) }
  const ve = quien === 'tuya' && !mia ? 'ref' : quien
  return (
    <div className="flex w-full max-w-md flex-col gap-3" data-referencia={ella ? quien : 'vacia'}>
      {ella ? (
        <>
          <Siluetas barras={barras[ve]} quien={ve} otra={barras[ve === 'tuya' ? 'ref' : 'tuya']} />
          <Segmentado
            nombre="Qué suena"
            opciones={TUYA_REF}
            elegido={quien}
            onElegir={(q) => {
              setQuien(q)
              empezar()
            }}
          />
          <div className="flex items-center gap-2">
            <Pulsable onClick={abrir} data-cambiar-referencia aria-label={`Referencia: ${nombre}. Cambiarla`} className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-full bg-zinc-100 px-4 text-left text-base font-semibold text-zinc-700">
              <Carpeta className="size-5 shrink-0" />
              <span className="truncate">{nombre}</span>
            </Pulsable>
            <Pulsable
              onClick={() => {
                quitar()
                onNombre(null)
              }}
              aria-label="Quitar la referencia"
              data-quitar-referencia
              className="grid size-11 shrink-0 place-items-center rounded-full bg-zinc-100 text-zinc-700"
            >
              <Cerrar className="size-5" />
            </Pulsable>
          </div>
        </>
      ) : (
        <Pulsable onClick={abrir} data-abrir-referencia className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-zinc-300 px-4 text-base font-semibold text-zinc-700">
          <Carpeta className="size-5 shrink-0" />
          Tu referencia
        </Pulsable>
      )}
      <TraerAudio
        abierta={abierta}
        onCerrar={() => setAbierta(false)}
        titulo="Tu referencia"
        soloAbrir
        color={color}
        onListo={(d, como) => {
          onNombre(como, guardar(d))
          setAbierta(false)
          empezar()
        }}
      />
    </div>
  )
}
