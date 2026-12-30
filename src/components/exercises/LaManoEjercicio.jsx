import { useEffect, useState } from 'react'
import { guardarToque, leerRearmonia, leerToque } from '../../progress/armonia.js'
import { notaDesdeMidi } from '../../theory/notas.js'
import { LIBRES, acordeDe, alturaMel, cifra, mano, tonicaDe } from '../../theory/rearmoniza.js'
import { GENEROS_TOQUE, TOQUES, TOQUE_MANO, VUELTA, conMano, fallaMano, fraseToque, hatDespues } from '../../theory/toques.js'
import LaMano from '../LaMano.jsx'
import { useMotivo } from '../Motivo.jsx'
import { Instruccion, Segmentado } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

/**
 * Paso `laMano` (R18 «La mano», A3.5): cuánto tarda un acorde y qué tan separadas caen sus notas, en milésimas de segundo.
 *  - objetivo { tipo: 'arreglar', rondas: [{ idea, desde: { tarde, abre }, bien, explicacion, es? | asi? }] }: PUNTÚA.
 *    Con `es`, de oído («Original · El tuyo», vale a un paso); con `asi`, cualquiera que llegue tarde sin sonar a error (`fallaMano`).
 *  - { tipo: 'libre', tituloBien, mensaje }: la tuya, con un género y los acordes que elegiste antes; se guarda (progress/armonia.js). No puntúa.
 */
export default function LaManoEjercicio(props) {
  const Modo = props.paso.objetivo.tipo === 'libre' ? Libre : Rondar
  return <Modo {...props} />
}

const AVISOS = {
  masTarde: ['Más tarde.', 'La original **empieza después**: mueve la nota de abajo.'],
  antes: ['Más temprano.', 'La original **empieza antes**: mueve la nota de abajo.'],
  masSeparadas: ['Más separadas.', 'En la original caen **una por una**: mueve la de arriba.'],
  masJuntas: ['Más juntas.', 'En la original caen **casi a la vez**: mueve la de arriba.'],
  error: ['Todavía suena a error.', 'La primera nota tarda demasiado: **acércala** al bombo.'],
  choca: ['La última casi choca.', 'Cae sobre el **siguiente golpe**: junta un poco las notas.'],
  maquina: ['Ahora está exacta.', 'Déjala llegar **un poquito** tarde.'],
}
const frase = (v) => fraseToque({ toque: conMano(TOQUE_MANO, v), acordes: VUELTA })

function Rondar({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [i, setI] = useState(0)
  const [v, setV] = useState(rondas[0].desde)
  const [otro, setOtro] = useState(false)
  const [cambio, setCambio] = useState(false)
  const [oro, setOro] = useState([])
  const [corregidas, setCorregidas] = useState([])
  const { idea, desde, es } = rondas[i]
  const vista = otro ? (es ?? desde) : v
  const suena = useMotivo(frase(vista))
  const { r, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: cambio,
    ayuda: 'Mueve una nota de color',
    falla: (y) => {
      const f = fallaMano(y, v)
      setOtro(false)
      setOro(f ? [f.en] : [])
      return f
    },
    aviso: (f) => [...AVISOS[f.que], true],
    respuesta: (res, y) => [res === 'bien' ? y.bien : es ? 'Era así.' : 'Una salida: óyela.', y.explicacion, true],
    resolver: (y) => {
      const asi = y.es ?? y.asi
      setCorregidas(['tarde', 'abre'].filter((a) => asi[a] !== v[a]))
      setOro([])
      setV(asi)
    },
    pasar: (y) => {
      suena.parar()
      setI((k) => k + 1)
      setV(y.desde)
      setOtro(false)
      setCambio(false)
      setOro([])
      setCorregidas([])
    },
  })
  return (
    <div className="flex flex-col gap-3" data-mano-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={idea} />
      <div className="flex items-center gap-2">
        <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
        <div className="min-w-0 flex-1">
          <Segmentado
            nombre="Qué suena"
            opciones={[
              [true, es ? 'Original' : 'Antes', 'antes'],
              [false, es ? 'El tuyo' : 'Ahora', 'ahora'],
            ]}
            elegido={otro}
            onElegir={(x) => {
              setOtro(x)
              suena.empezar()
            }}
          />
        </div>
      </div>
      <LaMano
        v={vista}
        acorde={VUELTA[(suena.va ?? 0) % 2]}
        quieto={otro}
        tapado={otro && Boolean(es) && !resultado}
        oro={oro}
        estado={resultado}
        corregidas={corregidas}
        onPoner={(x) => {
          setV(x)
          setCambio(true)
          setOro([])
          limpiar()
        }}
        onSoltar={suena.empezar}
      />
    </div>
  )
}

const suMano = (id) => ({ genero: id, tarde: TOQUES[id].tarde, abre: TOQUES[id].abre })

function Libre({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [previo] = useState(leerToque)
  const [x, setX] = useState(() => previo ?? suMano('lofi'))
  const [tuyo, setTuyo] = useState(Boolean(previo))
  const [{ loop, ac }] = useState(() => leerRearmonia() ?? { loop: 'noche', ac: LIBRES.noche.grados })
  const t = tonicaDe(loop)
  const suena = useMotivo(fraseToque({ toque: conMano(TOQUES[x.genero], x), acordes: ac.map((g) => acordeDe(t, g, true)), mel: LIBRES[loop].mel.map((d) => notaDesdeMidi(alturaMel(t, d))) }))
  useEffect(() => {
    if (tuyo) guardarToque(x)
  }, [tuyo, x])
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !tuyo,
      ayuda: tuyo ? null : 'Mueve una nota de color',
      feedback: tuyo ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje, plegable: true } : null,
      onClick: siguiente,
    })
  }, [tuyo, objetivo, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-3" data-mano-paso={tuyo ? 'listo' : 'jugando'}>
      <Segmentado
        nombre="Género"
        columnas={3}
        opciones={GENEROS_TOQUE.map((id) => [id, TOQUES[id].nombre, id])}
        elegido={x.genero}
        onElegir={(id) => {
          setX(suMano(id))
          suena.empezar()
        }}
      />
      <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
      <LaMano
        v={x}
        acorde={{ cifrado: cifra(t, ac[suena.va ?? 0], true), notas: mano(t, ac[suena.va ?? 0], true) }}
        sigue={hatDespues(TOQUES[x.genero])}
        onPoner={(v) => {
          setX(v)
          setTuyo(true)
        }}
        onSoltar={suena.empezar}
      />
    </div>
  )
}
