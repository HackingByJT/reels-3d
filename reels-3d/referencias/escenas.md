# Escribir escenas.js (3D)

Para un reel en 2D la guía es `2d.md`; de esta página te sirven [tiempo](#tiempo), [textos](#textos-en-pantalla), [sonidos](#efectos-de-sonido) y [reel.json](#campos-de-reeljson).

Contenido: [forma](#forma) · [tiempo](#tiempo) · [cámara](#cámara) · [cielo](#cielo-y-piso) · [textos](#textos-en-pantalla) · [sonidos](#efectos-de-sonido) · [reel.json](#campos-de-reeljson) · [trampas](#trampas-comunes)

## Forma

Una función por escena, con el mismo `id` de `reel.json`. Se ejecuta una vez para construir y devuelve la función que corre en cada cuadro.

```js
import * as M from 'motor/modelos.js';
import { PALETA as P, G, pieza, grupo, halo, suave, lineal, rebote, golpe, entre, onda, mezcla } from 'motor/nucleo.js';

export default {
  peligro(e) {
    e.cielo('noche'); e.piso(); e.pon(M.calle());               // decorado
    const c = e.pon(M.carro({ pos: [-6, 0, 0] }));              // personajes
    const t1 = e.cuando('frena');                               // segundo en que se dice
    return (t, ui) => {                                         // t = segundos de esta escena
      c.position.x = mezcla(-6, 0, suave(t, 0, t1)); c.rodar(c.position.x); c.frenos(t > t1);
      e.tiembla(t, t1);
      e.tomas(t, [[0, ...e.vista({ centro: [-1, 1, 0], ancho: 8 })], [e.dur, ...e.vista({ centro: [0, 1, 0], ancho: 5, giro: 12 })]]);
      ui.titular('¡FRENA!', { t, desde: t1 });
    };
  },
};
```

La imagen tiene que depender **solo de `t`**: el video se dibuja por trozos en paralelo, así que no acumules valores entre cuadros (`x += 0.1`) ni uses `Date` o `Math.random`. Para azar al construir: `azar(min, max)` y `elige([..])`. Si necesitas una simulación, calcúlala completa la primera vez y consulta por tiempo (ver `ola` en `ejemplos/tapon-fantasma`).

## Tiempo

- `e.cuando('palabra', n = 1)`: segundo en que empieza esa palabra. Ignora tildes y signos. Úsalo para **todo** lo que deba coincidir con la voz. Adelanta el movimiento 0.1 a 0.3 s para que el golpe caiga sobre la palabra.
- `e.dur`: duración de la escena. En los fundidos `t` pasa un poco de `e.dur` y empieza un poco antes de 0.

| Curva | Da |
|---|---|
| `suave(t, a, b)` | 0→1 con arranque y frenado suaves |
| `lineal(t, a, b)` | 0→1 constante |
| `rebote(t, a, dur=.45)` | 0→1 pasándose un poco; para que algo aparezca: `obj.scale.setScalar(rebote(t, t1))` |
| `golpe(t, a, dur=.4)` | 1 en `a` y se apaga; impactos y brincos |
| `entre(t, a, b, f=.25)` | 1 entre a y b, con orillas suaves |
| `onda(t, hz, fase=0)` | vaivén −1 a 1 |
| `mezcla(x, y, k)` | de x a y según k |

## Cámara

`e.vista({ centro:[x,y,z], ancho, giro, alza })` calcula la cámara para que **`ancho` metros llenen el ancho** de la pantalla; de alto se ve 1.78 veces eso. Úsala dentro de `e.tomas(t, [[segundo, ...e.vista({})], ...])`, que se desliza entre tomas.

| Quiero ver | ancho | centro y |
|---|---|---|
| cara de una persona | 1.2 a 1.6 | 1.5 |
| persona completa | 2.4 a 3 | 1.0 |
| dos o tres personas | 3 a 3.6 | 1.0 |
| perro | 1.7 a 2.2 | 0.6 |
| moto con piloto | 3 a 3.6 | 1.0 |
| carro | 5.5 a 7 | 1.2 |
| habitación | 3 a 5 | 1.2 |
| calle con casas | 7 a 9 | 2.5 |

El cuadro es angosto: lo que mide más de `ancho` se corta por los lados. `giro` entre −20 y 20 da volumen; `alza` 4 a 10 es normal, 40 a 60 es vista aérea. **Siempre mueve algo la cámara**, aunque sea un acercamiento lento: una toma fija se siente muerta. `e.tiembla(t, t1, fuerza=.08)` para golpes.

## Cielo y piso

`e.cielo(nombre, {estrellas, luz, niebla})`: `noche` (el del estilo), `azulnoche`, `escenario`, `interior`, `atardecer`, `amanecer`, `dia`, `rosa`, `rojo`, `verde`, o `[arriba, medio, abajo]` en colores. `luz`: `noche`, `dia`, `calida`. Cambia de cielo entre escenas para que cada idea tenga su clima: rojo para peligro, amanecer para la solución.
`e.piso(color, altura=0)`. `e.pon(obj, ...)` agrega y devuelve el primero.

## Textos en pantalla

La pantalla mide 1080×1920. Todos reciben `{ t, desde, hasta, x, y, color }`. Los subtítulos ocupan y = 250 a 400. Pon los textos entre **y = 1300 y 1580**: más abajo los tapan los botones y la descripción de TikTok o Instagram.

| Función | Para |
|---|---|
| `ui.titular('TEXTO', {tam:118, giro})` | la palabra que remata; mayúsculas, máximo 3 o 4 palabras |
| `ui.etiqueta('texto', {icono, tachar})` | pastilla corta. icono: `check x mas flecha alerta reloj corazon` o `null` |
| `ui.sello('SIN PRUEBAS', {giro, tam})` | sello de goma que cae; veredictos |
| `ui.contador(1100, 'pares', {dur, prefijo, decimales})` | número que sube |
| `ui.letrero('CHICAGO', '2008')` | lugar o estudio + año (va arriba, y ≈ 520) |
| `ui.barras(titulo, sub, [{texto, valor:0..1, color, cifra, unidad, desde, tachar}], {y:760})` | encuesta en tarjeta de papel |
| `ui.cuadricula(10, 9, {cols, tam, dur})` | "9 de cada 10" con figuritas |
| `ui.papel('"Fue un accidente"', {giro})` | mito u opinión citada |
| `ui.globo('¡JAU!', {x, y, px, py})` | diálogo; la cola apunta a (px, py) |
| `ui.flecha([x0,y0], [x1,y1], {curva})` · `ui.circulo([x,y], radio)` | señalar |

`e.aPantalla(objeto, subir=0)` da el `[x, y]` en pantalla de un objeto; llámalo **después** de `e.tomas`. Para algo que no está en la tabla, `ui.ctx` es un lienzo 2D normal (cierra con `save` y `restore`), y `lamina(ancho, alto, (ctx, w, h) => ...)` de `nucleo.js` hace un cartel o dibujo dentro del mundo 3D.

Uno o dos textos por escena. No repitas la frase del subtítulo: el texto **agrega** (el chiste, el número, el veredicto).

## Efectos de sonido

`whoosh pop ding golpe sello tic conteo brillo subida motor pasa bocina freno ladrido loro vibra notifica pasos puerta latido error teclado lluvia viento bate publico aplausos silbato flash`

De 1 a 3 por escena, sobre la palabra del movimiento. Los barridos y el cierre ya traen su `whoosh`. `subida` va antes de un golpe; `conteo` con `ui.contador`; `sello` con `ui.sello`.

## Campos de reel.json

`titulo` (da nombre al archivo), `estilo`: "3d" o "2d", `duracion`: "corto" (45 a 65 s) o "largo" (65 a 150 s), `escenas`, `caption`, `hashtags`, `fuentes: [{dato, url}]`. Opcionales: `voz: {id, velocidad, tono, motor}` solo para este video; `musica: "no" | "misterio" | "alegre"` (muchos creadores prefieren ponerle el audio de moda en la app); `cierre: false` quita la pantalla final del canal.
Por escena: `id`, `texto`, `decir`, `resaltar`, `transicion`, `pausa`, `sfx`.

## Trampas comunes

- **Rotar un modelo de la librería**: `obj.girar(grados)` o la opción `giro`, no `rotation.y` en radianes, salvo para animar.
- **Escala 0** rompe matrices: usa `+ 1e-4`, o `obj.visible = false`.
- Para agrandar al aparecer un objeto que tiene `esc`, multiplica: `scale.setScalar(0.5 * rebote(...))`.
- `.pose()` empieza de cero cada vez: llama primero `caminar`, `correr` o `quieto` y luego `.cara()` y `.mirarA()`.
- Un objeto pequeño junto a uno grande desaparece en un teléfono: exagera el tamaño, es caricatura.
- El error `no se dice 'X'` significa que cambiaste el texto y no la animación. Mira las palabras con `reel.sh voz`.
