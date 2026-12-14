# Entrega final — Pulpería FDTEULP

## Qué entregar / mostrar

1. **Informe final en Word:** `Proyecto_Final_Borrador_actualizado.docx`
   (raíz del proyecto). Es el **único** Word que se entrega; incluye portada,
   índice, secciones 1 a 5, referencias y anexos con las dos fotos del local.
   Los borradores anteriores están en `docs/respaldo/` y no se entregan.
2. **Aplicación publicada:** `https://simulacion-pulperia.jhonherbertgonzaleshurtado.workers.dev/`
   (Cloudflare Workers con assets estáticos en `dist/`).
3. **Código y documentación:** este repositorio. El `README.md` explica cómo
   correrlo, la estructura de archivos y las decisiones.

## Para la defensa

- `docs/simulacro_defensa.md`: preguntas y respuestas de ensayo, chuleta de
  números, apertura y cierre.
- `docs/defensa.md`: explicación archivo por archivo y preguntas ampliadas.
- Números para recordar: 219 tickets, AS-IS 16,34 m, TO-BE B 16,10 m (+1,5%),
  54 pruebas y validación externa pendiente.

## Cómo ejecutarlo en local

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # 54 pruebas
npm run build    # compila en dist/
npm run preview  # sirve dist/ en http://localhost:4173
```

## Datos actuales

- **AS-IS:** 26 estantes reales, incluidos L1, L2, L4, L5, R5 y mascotas en R1;
  T2 es refri pequeño. Fotos del local en `docs/evidencias/`.
- **Canastas:** 219 ventas reales por ticket del 1 al 14 de diciembre de 2026
  (`data/canastas.csv`, generadas con `analisis/canastas_ventas.py`).
- **Resultados:** AS-IS 16,34 m / 33,13 s; TO-BE A 16,61 m / 33,40 s
  (−1,6% / −0,8%); TO-BE B 16,10 m / 32,89 s (+1,5% / +0,7%).
- **Conclusión:** el local actual ya funciona bien para compras pequeñas
  (85,8% de los tickets son de una sola categoría); TO-BE B mejora poco y
  TO-BE A empeora. Se recomienda no hacer una reubicación completa y, si se
  prueba, pilotear solo cuidado personal cerca de I5B.

## Pendiente académico

- La validación externa con 10 a 15 recorridos observados sigue pendiente; la
  sección 3.4 mantiene la tabla marcada como **DATOS SIMULADOS**. La plantilla
  para medirlos está en `docs/recorridos_observados.csv`.

## Publicación (Cloudflare)

El repositorio tiene `wrangler.jsonc` con `name = simulacion-pulperia` y
`assets.directory = ./dist`, `.nvmrc` con Node 22 y `vite.config.js` que copia
`data/` a `dist/`. En Cloudflare Workers Builds usar:

- Comando de compilación: `npm run build`
- Comando de despliegue: `npx wrangler deploy`
- Directorio raíz: `/` (no hay que escribir `dist` en la pantalla; lo usa
  `wrangler.jsonc`)
- Variable opcional si se pide: `NODE_VERSION` = `22`

`workers.dev` es la URL normal de Cloudflare Workers; `pages.dev` corresponde a
Cloudflare Pages, que sirve el mismo `dist/` con la misma compilación.
