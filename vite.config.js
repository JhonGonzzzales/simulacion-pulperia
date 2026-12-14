import { defineConfig } from 'vite';
import { cpSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

// La app lee los datos con fetch('/data/...'). En desarrollo Vite sirve la
// carpeta del proyecto, pero en la compilacion solo se copia lo que esta en
// public/. Este plugin copia data/ a dist/ para que `npm run preview` y
// cualquier servidor estatico funcionen sin pasos manuales. No toca los datos:
// data/ sigue siendo la unica fuente de verdad.
export default defineConfig({
  plugins: [
    {
      name: 'copiar-datos',
      closeBundle() {
        const origen = resolve('data');
        if (existsSync(origen)) {
          cpSync(origen, resolve('dist/data'), { recursive: true });
        }
      },
    },
  ],
});
