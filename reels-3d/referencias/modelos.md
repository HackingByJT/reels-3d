# Modelos 3D

Todo se importa de `motor/modelos.js` (`M.`). Medidas en metros, piso en y = 0, **todos miran a la derecha**. Mira `catalogo.jpg` para ver cómo son.

Opciones comunes: `{ pos:[x,y,z], giro:grados, esc:n }`. Giro: `0` derecha, `-90` a cámara, `180` izquierda, `90` de espaldas. Para que se vea la cara y el volumen, `-30` a `-60`.

## Personas y animales

| Modelo | Opciones | Animación |
|---|---|---|
| `persona` | piel, pelo, camisa, pantalon, tenis, gorra (color), peinado: `corto largo afro calvo` | `.caminar(t, vel)` `.correr(t)` `.quieto(t, pose)` `.pose({...})` `.cara('normal feliz sorpresa preocupada')` `.mirarA(grados)` `.boca(0..1)` |
| `perro` | color, mancha, collar | `.correr(t)` `.caminar(t)` `.sentado(t)` `.ladrar(0..1)` `.cola(t)` |
| `loro` | cuerpo, ala, pecho, frente | `.quieto(t)` `.hablar(0..1)` `.aletear(t, hz)` |
| `oveja` | lana, cara | `.caminar(t)` |

`pose`: `brazoD brazoI codoD codoI piernaD piernaI rodillaD rodillaI` (grados, + adelante), `abreD abreI` (brazos hacia los lados), `torso`, `cabeza`, `ladeo`, `alto`. Señalar = `brazoD: 85`; celebrar = `brazoD: 160`; pensar = `brazoD: 118, codoD: 118`; brazos en cruz = `abreD: 78, abreI: 78`. Para poner algo en la mano: `p.manoD.add(objeto)`. Varía piel, pelo y ropa entre personajes.

## Vehículos y ciudad

| Modelo | Opciones | Animación |
|---|---|---|
| `carro` | color, tipo: `sedan taxi jeepeta` | `.rodar(distancia)` `.luces(bool)` `.frenos(bool)` |
| `moto` | color | `.rodar(d)` `.luces()` `.inclina(rad)` `.monta(persona)` |
| `guagua` | color | `.rodar(d)` |
| `calle` | largo, ancho, color | `.avanza(d)` mueve las rayas |
| `casa` | color, ancho, alto, letrero, prendida | |
| `barrio` | n, z, letrero | fila de casas de colores |
| `edificio` / `horizonte` | pisos, ancho, prendidas / n, z, colores | |
| `poste` | farol, alto, lado | `.luz(0..1)` |
| `semaforo` | | `.prende('rojo')` |
| `cable(a, b, comba)` `letrero(texto, {fondo})` `arbol` `palma` `luna` `sol` `nube` | | |

**Sensación de velocidad**: deja al personaje en el centro y mueve el fondo hacia atrás (`calleDeBarrio` en `ejemplos/perros-y-motores`).

## Interior y objetos

`habitacion({pared, piso, ventana: x o false, puerta: x o true})` (su puerta es `.puerta.abre(0..1)`), `puerta` `.abre`, `nevera` `.abre`, `lampara` `.luz`, `cama`, `sofa`, `mesa({ancho, alto})`.

`telefono` (`.pantalla(fn)`, `.vibrar(t, fuerza)`) con pantallas listas: `M.PANTALLAS.bloqueo('9:41', 'aviso')`, `.chat('Mi pana', ['Hola', '>Mira esto'])` (`>` = mensaje propio), `.vacia()`; o la tuya: `f.pantalla((ctx, w, h) => {...})`.

`cerebro` (`.late(t)`, `.zona(0..5, color)`), `corazon`, `bombillo` `.prende(0..1)`, `reloj` `.hora(h)`, `vela` `.arde(t)`, `signo` (?), `flecha3d`, `tenis`, `llaves`, `taza`, `libro`, `jaula`, `rama`.

## Efectos

`particulas('lluvia nieve polvo confeti', {n, area, centro})` `.cae(t)` · `humo` `.sopla(t, f)` · `ondas({color, r})` `.emite(t, f)` · `rayas` `.pasa(t, f)` · y de `nucleo.js`: `halo(color, tam, fuerza)` con `.fuerza(k)`, `rayo(color, alto, radio)`, `sombra(rx, rz)`.

## Construir lo que falta

De `motor/nucleo.js`: `pieza(geometría, color, { pos, rot, esc, linea })` crea una forma con su contorno; `grupo(...)` las junta.

| Geometría | |
|---|---|
| `G.caja(x, y, z, redondeo)` `G.bola(r)` `G.domo(r)` | `G.cil(rArriba, rAbajo, alto)` `G.cono(r, alto)` |
| `G.capsula(r, largo)` | `G.dona(r, grosor, lados, arco)` |
| `G.silueta([[x,y],...], fondo, bisel, curva)` | dibujas el perfil y le da volumen: lo más útil para objetos reconocibles |
| `G.tubo([[x,y,z],...], r)` | cables, asas, colas |

```js
// un cohete en 5 piezas
const cohete = grupo(
  pieza(G.silueta([[-.3,0],[-.34,.8],[0,1.7],[.34,.8],[.3,0]], .4, .08, true), '#f4f7ff'),
  pieza(G.bola(.14), P.azul, { pos: [0, .95, .27] }),
  ...[-1, 1].map((s) => pieza(G.silueta([[0,0],[.3*s,-.25],[.05*s,.5]], .1, .02), P.rojo, { pos: [.28*s, .05, 0] })),
  halo('#ffb04a', 1.6, .6));
```

Con 4 a 10 piezas y una silueta clara basta. `linea: 0` quita el contorno en detalles pegados a otra pieza; `luz: true` hace un color que brilla. Para que gire por un punto (una tapa, un brazo), mete la pieza en un `grupo` colocado en la bisagra y rota el grupo. Prefiere caricaturas propias a marcas, logos o personajes con dueño.
