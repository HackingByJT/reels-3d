# Cómo colaborar

Gracias por querer mejorar reels-3d. Ayudan mucho los modelos 3D y dibujos 2D nuevos, los ejemplos, las correcciones de acento y los reportes de errores.

## Reportar un problema

Abre un [issue](../../issues) con lo que pediste, el mensaje de error completo y dónde lo usaste (claude.ai, Claude Code o Codex; Linux, Mac o Windows). No pegues claves ni datos personales.

## Proponer un cambio

1. Haz un fork y crea una rama.
2. Haz el cambio y pruébalo:

   ```bash
   bash reels-3d/scripts/reel.sh validar reels-3d/ejemplos/loros-que-hablan
   bash reels-3d/scripts/reel.sh hoja reels-3d/ejemplos/loros-que-hablan
   ```

   Si tocaste la web: `node web/pruebas/completa.mjs` hace un video corto sin gastar nada.

3. Abre un pull request. Si cambia algo visual, incluye una captura.

## Reglas de la casa

- **Todo original**: nada de logos, personajes, voces ni música con dueño.
- **Todo dato lleva fuente** que se pueda abrir y que diga lo que el video dice.
- **La imagen depende solo del tiempo `t`**: sin `Math.random()` ni valores acumulados, porque el video se dibuja por partes.
- **Modelo nuevo**: va en `motor/modelos.js`, mira a la derecha, pisa en `y = 0`, mide en metros y se agrega a `referencias/modelos.md`.
- **Dibujo 2D nuevo**: va en `motor/objetos.js`, se dibuja en píxeles alrededor de (0, 0) y se agrega a `referencias/2d.md`.
- No subas las carpetas `build/` ni `salida/`.

Al colaborar aceptas que tu aporte se publique con la [licencia MIT](LICENSE).
