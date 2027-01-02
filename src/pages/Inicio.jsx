import { motion } from 'motion/react'
import AvisoInstalar from '../components/AvisoInstalar.jsx'
import BotonNovedades from '../components/Novedades.jsx'
import TarjetaSigue from '../components/TarjetaSigue.jsx'
import { BotonCamino, TarjetaDelBingo, TarjetaHoy, TarjetaJarron } from '../components/Tarjetas.jsx'
import { InsigniaNivel } from '../components/XP.jsx'
import { useCaminoActual } from '../components/caminoActual.js'
import { rutas } from '../router.js'
import { itemLista, lista } from '../ui/movimiento.js'

/**
 * INICIO más corto (fase 3 del rediseño; maqueta aprobada: https://claude.ai/artifact/6EWwNQ4puh3mtiT1T8Pfne):
 * logo y nombre en una línea, «Sigue aquí» (el siguiente paso de TU camino —el último módulo, ruta o Curso completo en el
 * que hiciste algo; al terminarlo, el que sigue: components/caminoActual.js—, un solo botón grande), «Hoy» (racha y
 * minutos de las prácticas; lleva a Practicar) y ese camino con su avance. Rutas y módulos viven en Aprender, las prácticas en
 * Practicar, «Tu jarrón» (un puñito de arena por beat terminado: pages/Jarron.jsx) y el bingo del año (pages/Bingo.jsx) van debajo de «Hoy» y las herramientas en Herramientas (la barra de pestañas de abajo: components/BarraPestanas.jsx).
 */
export default function Inicio() {
  const camino = useCaminoActual()
  return (
    <motion.main
      variants={lista}
      initial="oculta"
      animate="visible"
      className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-6 px-5 pt-4 pb-36 sm:pt-8"
    >
      {/* Opciones ya no va aquí: es la pestaña Configuración de la barra de abajo. */}
      <motion.header variants={itemLista} className="flex items-center gap-3">
        <BotonNovedades />
        {/* Tu nivel de jugador (experiencia): abre la hoja con la XP, las áreas y los títulos. */}
        <span className="ml-auto">
          <InsigniaNivel />
        </span>
      </motion.header>
      <motion.div variants={itemLista} className="-mt-2 flex items-center justify-center gap-3">
        {/* Insignia del juego: el ícono de la app, entra con rebote. */}
        <motion.img
          src={`${import.meta.env.BASE_URL}iconos/icono.svg`}
          alt=""
          initial={{ scale: 0.6, rotate: -8 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 380, damping: 14, delay: 0.1 }}
          className="size-14 rounded-2xl"
          style={{ boxShadow: '0 4px 0 var(--color-zinc-300)' }}
        />
        <h1 className="font-titulo text-4xl font-extrabold leading-none tracking-tight">Teoría Musical</h1>
      </motion.div>

      {/* Solo en iPhone sin instalar: Safari borra los datos tras 7 días sin abrirla. */}
      <motion.div variants={itemLista} className="empty:hidden">
        <AvisoInstalar />
      </motion.div>
      <motion.div variants={itemLista}>
        <TarjetaSigue sigue={camino.sigue} termino={camino.termino} titulo="Terminaste todas las lecciones que hay. Llegan más pronto." href={camino.href} />
      </motion.div>
      <motion.div variants={itemLista}>
        <TarjetaHoy href={rutas.practicar()} />
      </motion.div>
      <motion.div variants={itemLista}>
        <TarjetaJarron />
      </motion.div>
      <motion.div variants={itemLista}>
        <TarjetaDelBingo />
      </motion.div>
      <motion.div variants={itemLista}>
        <BotonCamino camino={camino} />
      </motion.div>
    </motion.main>
  )
}
