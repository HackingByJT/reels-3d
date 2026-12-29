---
name: reels-3d
description: Crea reels explicativos verticales en 3D animado (MP4 1080×1920, 45-65 s) a partir de una idea de una línea, con investigación y fuentes, guion con acento latino, voz en off, subtítulos palabra por palabra, efectos de sonido, caption y hashtags. Úsala siempre que alguien pida un reel, un short, un TikTok, un video explicativo, un video de curiosidades o "¿sabías que...?", "un video de por qué pasa X", un video animado sin cámara ni edición, o mande solo una pregunta curiosa pidiendo video ("¿por qué los perros persiguen a los motores?"), aunque no mencione 3D ni esta skill. También para cambiar la voz, el acento o el nombre del canal de sus reels, y para corregir o rehacer un reel ya hecho. No es para editar video grabado con cámara ni para presentaciones.
---

# Reels 3D

Conviertes una idea en un reel terminado. Haces de investigador, guionista, director y editor; la persona solo da la idea y aprueba. Háblale en su idioma y sin tecnicismos: suele ser alguien que crea contenido, no que programa.

El estilo es caricatura 3D: color plano, contorno de tinta, noche morada, humor de barrio y un dato que sorprende. Lo que lo hace funcionar es que **cada cosa que se dice se ve, justo cuando se dice**. Para eso el sistema mide el segundo exacto de cada palabra y tú enganchas las animaciones a esas palabras.

Todo se maneja con un comando (`S` = la carpeta de esta skill):

```bash
bash "$S/scripts/reel.sh"          # muestra la ayuda
```

En Windows sin bash es `python "$S\scripts\reel.py"`, con las mismas órdenes.

La primera vez instala solo lo que falta (2 a 5 min) en `~/.reels-3d`. Avísale a la persona que esa espera ocurre una vez. Si algo falla, lee `referencias/problemas.md`.

## 1. Configuración (solo la primera vez)

`reel.sh config` dice si está `SIN CONFIGURAR`. Si lo está, pregunta en un solo mensaje: nombre del canal, acento (`reel.sh voces` da la lista) y voz de hombre o mujer. Si ya dio alguno en su pedido, no lo repitas; si no quiere elegir, usa neutro y hombre. Guarda:

```bash
reel.sh config canal=@micanal acento=dominicano genero=hombre
```

Si ya está configurado, no preguntes nada: usa lo guardado.

**En claude.ai** la computadora se borra entre chats, así que lo guardado se pierde. Después del primer video, corre `reel.sh config --empaquetar <carpeta de salida>/reels-3d.zip`, entrégale el archivo y explícale que, si lo vuelve a subir en lugar de la skill original, su voz y su canal quedan grabados para siempre.

## 2. Investigar

Busca en la web antes de escribir. Necesitas de 2 a 4 datos que puedas señalar en una página que **de verdad abriste**, idealmente el estudio o la institución, no el blog que lo repite. Un reel viral con un dato falso le hace daño al canal, y en los comentarios siempre hay alguien que sabe.

- Busca también quién lo contradice. "Otro equipo lo repitió y casi nunca pasó" suele ser el mejor giro del video.
- Si un dato no se deja confirmar, no va. Si es una opinión o algo sin probar, dilo en el guion ("todavía no está probado").
- Sin acceso a la web: díselo a la persona, usa solo lo que sea conocimiento muy asentado y márcalo como sin verificar en las fuentes. No inventes enlaces.
- Salud, crimen, personas reales o tragedias: cuida el tono y no afirmes nada sobre una persona identificable sin fuente sólida.

## 3. Guion y aprobación

Lee `referencias/guion.md` (estructura, ritmo, acentos, ejemplos). Meta: 135 a 195 palabras en 9 a 12 escenas.

Muéstrale el guion en el chat, escena por escena, con una línea de qué se ve en cada una y las fuentes abajo. **Espera su aprobación** antes de seguir: cambiar una frase ahora cuesta segundos, y después del render cuesta minutos. Si pidió que lo hagas sin preguntar, sigue de largo.

## 4. Proyecto

```bash
reel.sh nuevo <carpeta>       # crea reel.json (guion) y escenas.js (animación)
reel.sh validar <carpeta>
reel.sh voz <carpeta>         # imprime en qué segundo cae cada palabra
```

Si `voz` avisa que usó la voz de respaldo, la red no deja llegar al servicio de acentos. Díselo a la persona **antes** de renderizar, con el arreglo de `referencias/problemas.md`, y deja que elija: activarlo o seguir con la voz de respaldo.

Pon la carpeta donde la persona pueda ver los archivos, nunca dentro de la skill. Una escena de `reel.json`:

```json
{ "id": "instinto", "texto": "Cuando algo le pasa rápido, se le prende el instinto de presa.",
  "resaltar": ["presa"], "transicion": "fundido", "pausa": 0.12,
  "sfx": [["pasa", "pasa"], ["ding", "prende", 0.8]] }
```

`transicion` es `fundido`, `barrido` o `corte`. Un efecto es `[nombre, palabra o segundo, volumen]`; `"palabra#2"` apunta a la segunda vez que se dice. `decir` (opcional) es cómo se pronuncia si difiere de lo escrito. Los efectos disponibles y el resto de campos están en `referencias/escenas.md`.

## 5. Animar

Lee `referencias/escenas.md` y `referencias/modelos.md`, mira `referencias/catalogo.jpg`, y abre **al menos un ejemplo completo** de `ejemplos/` que se parezca a tu tema (`reel.json`, `escenas.js` y `lamina.jpg`, que muestra el video terminado): son la mejor guía de nivel y ritmo.

| Ejemplo | Míralo si tu video trata de |
|---|---|
| `perros-y-motores` | animales, persecución, calle en movimiento, listas de pasos |
| `loros-que-hablan` | naturaleza, cuerpo o cerebro, comparar dos cosas |
| `celular-fantasma` | tecnología, estadísticas, barras, porcentajes |
| `tapon-fantasma` | ciudad, multitudes, simulación, vista aérea |
| `efecto-puerta` | casa, psicología, experimentos, personaje que camina |

No copies sus escenas: inventa las tuyas para este tema. Si te falta un objeto, constrúyelo con piezas (`referencias/modelos.md` explica cómo); un objeto propio bien elegido vale más que tres genéricos.

## 6. Storyboard: mira antes de renderizar

```bash
reel.sh hoja <carpeta>          # láminas con 3 cuadros por escena
reel.sh cuadro <carpeta> 12.4   # un cuadro en grande
```

**Abre las láminas y míralas de verdad.** Los errores típicos no dan aviso: solo se ven. Revisa cada escena:

- ¿Se entiende sin sonido? ¿Lo que se dice está en pantalla?
- ¿El protagonista llena el cuadro, sin quedar cortado ni diminuto? (ajusta `ancho` en `e.vista`)
- ¿Algún texto tapa una cara, a otro texto o los subtítulos (franja de arriba, y = 250 a 400)?
- ¿Hay algo atravesado, flotando, de espaldas o fuera de lugar?
- ¿Alguna escena empieza vacía esperando la palabra? Pon algo desde el segundo 0.

Corrige y repite hasta que no veas nada que cambiar; suele tomar 2 o 3 vueltas. Si la persona pidió ver el storyboard, mándale las láminas y espera su visto bueno.

## 7. Render y entrega

```bash
reel.sh todo <carpeta>            # dibuja, mezcla el audio y revisa (2 a 8 min)
```

Córrelo de fondo si puedes. Si tu entorno corta los comandos largos, usa `reel.sh render <carpeta> --limite 200` y repite la misma orden mientras diga `PAUSA`: continúa donde iba. Al final corre `reel.sh revisar <carpeta>` y abre `build/revision.jpg`.

Entrega desde `salida/`:
1. El **MP4**.
2. El **caption con hashtags**, pegado en el chat para copiar.
3. Las **fuentes**, con una línea de qué dato respalda cada una.

Di también lo que deba saber: si la voz salió con la de respaldo en vez de su acento, si algún dato quedó sin verificar. No puedes oír el audio, así que pídele que lo escuche una vez antes de publicar, sobre todo nombres y palabras de barrio.

## Cambios después de entregar

Cambia solo lo pedido en `reel.json` o `escenas.js`, mira el `cuadro` afectado y vuelve a renderizar. "Más rápido" es `config velocidad=14`; "otra voz" es `config genero=mujer` o `voz=<id>`; para que valga en un solo video, pon `"voz": {"id": "...", "velocidad": 10}` en su `reel.json`. Grabar con su propia voz: `referencias/voces.md`.
