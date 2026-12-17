// LA NUBE del progreso (Supabase, plan gratis; se configura una sola vez: docs/NUBE.md).
// `url` = la «Project URL» del proyecto y `clave` = su clave PÚBLICA (publishable / anon): está hecha para ir en la app
// y no abre nada por sí sola (la tabla no se puede leer; solo las dos funciones de docs/NUBE.md, que piden el código
// secreto de cada quien). Mientras estén vacías, la app no enseña «Sincronizar».
export const NUBE = {
  url: '',
  clave: '',
}
