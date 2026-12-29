<p align="center"><img src=".github/recursos/banner.jpg" alt="reels-3d: escribe una idea y recibe un reel 3D o 2D listo para publicar" width="100%"></p>

<p align="center">
<a href="LICENSE"><img alt="Licencia MIT" src="https://img.shields.io/badge/licencia-MIT-2fae74?style=flat-square&labelColor=4a3a78"></a>
<a href="reels-3d/INSTALAR.md"><img alt="Funciona con Claude" src="https://img.shields.io/badge/Claude-skill-d97757?style=flat-square&labelColor=4a3a78&logo=claude&logoColor=white"></a>
<a href="reels-3d/INSTALAR.md#en-codex"><img alt="Funciona con Codex" src="https://img.shields.io/badge/Codex-skill-4b7be5?style=flat-square&labelColor=4a3a78"></a>
<a href="web/README.md"><img alt="Web local en Windows, Mac y Linux" src="https://img.shields.io/badge/web-localhost-35c274?style=flat-square&labelColor=4a3a78"></a>
<a href="reels-3d/referencias/voces.md"><img alt="11 acentos en español" src="https://img.shields.io/badge/acentos-11-ff5fa2?style=flat-square&labelColor=4a3a78"></a>
<a href="reels-3d/referencias/modelos.md"><img alt="42 modelos 3D" src="https://img.shields.io/badge/modelos_3D-42-8a57d6?style=flat-square&labelColor=4a3a78&logo=threedotjs&logoColor=white"></a>
<a href="reels-3d/referencias/2d.md"><img alt="Estilo 3D o 2D" src="https://img.shields.io/badge/estilos-3D_y_2D-e5484d?style=flat-square&labelColor=4a3a78"></a>
<img alt="Video de 1080 por 1920" src="https://img.shields.io/badge/video-1080×1920-ffc62e?style=flat-square&labelColor=4a3a78">
</p>

# reels-3d: skill de Claude y Codex para crear reels en 3D y 2D

Escribe una idea en una línea y recibe un video vertical para TikTok, Reels o Shorts. La skill investiga el tema con fuentes, escribe el guion con tu acento, lo narra, lo anima en 3D o en 2D y le pone subtítulos y sonido. Sin cámara y sin editar.

> **Tú escribes:** *"Hazme un reel de por qué los perros persiguen a los motores, con acento dominicano"*

<p align="center"><img src=".github/recursos/demo.webp" alt="Fragmentos animados de los cinco reels de ejemplo" width="100%"></p>

## Cómo funciona

```mermaid
flowchart LR
  A([Tu idea]) --> B[Investiga<br>con fuentes] --> C[Escribe<br>el guion] --> D{¿Lo<br>apruebas?}
  D -- cambios --> C
  D -- sí --> E[Voz con<br>tu acento] --> F[Escenas 3D o 2D<br>y sonido] --> G([MP4, caption<br>y fuentes])
```

- **Datos con fuente**: busca de dónde sale cada dato y te entrega los enlaces para que los revises.
- **Tu acento**: dominicano, mexicano, colombiano, argentino, español, puertorriqueño, venezolano, chileno, peruano, cubano o neutro. También puedes usar tu propia voz.
- **Todo sincronizado**: cada movimiento cae en la palabra que lo nombra, con subtítulos palabra por palabra.
- **Listo para subir**: MP4 de 1080×1920 a 30 cuadros por segundo, de 45 a 65 segundos o largo de hasta 2 minutos y medio, con caption y hashtags.
- **Dos estilos**: caricatura 3D, o 2D con muñecos tipo sticker, uniformes, cifras doradas, mapas de países y espacio para tus propias fotos y clips.
- **42 modelos 3D propios**: personas, animales, vehículos, ciudad y objetos. Si falta uno, lo construye.
- **Recuerda tu canal**: guarda tu nombre, voz y acento.

## Úsala en una página, con Claude, Codex o DeepSeek

<img src=".github/recursos/web.jpg" alt="La web de reels-3d: escribes la idea, eliges motor, acento y voz" width="100%">

Descarga el proyecto, descomprímelo y haz doble clic en **`Iniciar.bat`** (en Mac o Linux, `bash iniciar.sh`). Se abre en `localhost`, solo para ti. Claude y Codex trabajan con tu cuenta, sin API; DeepSeek, con tu clave. Los pasos están en **[web/README.md](web/README.md)**.

## Instalación como skill

**Claude Code**

```bash
git clone https://github.com/HackingByJT/reels-3d.git
mkdir -p ~/.claude/skills && cp -r reels-3d/reels-3d ~/.claude/skills/
```

**claude.ai**: descarga `reels-3d.zip` desde [Releases](../../releases) y súbelo en [Complementos](https://claude.ai/plugins) → Agregar → Cargar complemento, sin descomprimirlo.

**Codex**: copia la carpeta a `~/.agents/skills/` y llámala con `$reels-3d`.

Los permisos y detalles de cada uno están en **[INSTALAR.md](reels-3d/INSTALAR.md)**. La primera vez instala sus herramientas sola, en 2 a 5 minutos.

## Ejemplos incluidos

| Reel | Acento | Duración | Mira |
|---|---|---|---|
| Cómo se batea una bola de 100 millas (**2D**) | Dominicano | 56 s | [guion](reels-3d/ejemplos/bola-de-100-millas/reel.json) · [lámina](reels-3d/ejemplos/bola-de-100-millas/lamina.jpg) |
| Por qué los perros persiguen a los motores | Dominicano | 52 s | [guion](reels-3d/ejemplos/perros-y-motores/reel.json) · [lámina](reels-3d/ejemplos/perros-y-motores/lamina.jpg) |
| Por qué hablan los loros | Mexicano | 56 s | [guion](reels-3d/ejemplos/loros-que-hablan/reel.json) · [lámina](reels-3d/ejemplos/loros-que-hablan/lamina.jpg) |
| La vibración fantasma del celular | Colombiano | 45 s | [guion](reels-3d/ejemplos/celular-fantasma/reel.json) · [lámina](reels-3d/ejemplos/celular-fantasma/lamina.jpg) |
| El tapón fantasma | Dominicano | 62 s | [guion](reels-3d/ejemplos/tapon-fantasma/reel.json) · [lámina](reels-3d/ejemplos/tapon-fantasma/lamina.jpg) |
| El efecto puerta | Neutro | 51 s | [guion](reels-3d/ejemplos/efecto-puerta/reel.json) · [lámina](reels-3d/ejemplos/efecto-puerta/lamina.jpg) |

Para generar uno: `bash reels-3d/scripts/reel.sh todo reels-3d/ejemplos/loros-que-hablan`

<details>
<summary><b>Ver los modelos 3D</b></summary>
<br>
<img src="reels-3d/referencias/catalogo.jpg" alt="Catálogo de personas, animales, vehículos, ciudad y objetos en 3D" width="100%">
</details>

<details>
<summary><b>Ver los personajes, objetos y fondos 2D</b></summary>
<br>
<img src="reels-3d/referencias/catalogo2d.jpg" alt="Catálogo de fondos, poses, caras, ropa, objetos y mapa en 2D" width="100%">
</details>

## Lo que conviene saber

- Usa fotos y clips tuyos o con permiso. Una transmisión de un juego o una foto de agencia suele tener dueño, y la plataforma puede bloquear el video. Los clips salen sin su sonido.
- Las voces con acento usan un servicio en línea gratuito de Microsoft Edge que puede cambiar. Si falla, la skill usa una voz mexicana que funciona sin internet y te avisa.
- Cada cambio se prueba en Windows, Mac y Linux, con un video corto de principio a fin.
- Escucha cada video antes de publicarlo: la voz puede tropezar con nombres y palabras de barrio.

## Colaborar y licencia

¿Tienes un modelo, un ejemplo o una corrección? Lee [CONTRIBUTING.md](CONTRIBUTING.md) o abre un [issue](../../issues).

Creado por **HackingByJT** con licencia [MIT](LICENSE). Las piezas de otros autores están en [TERCEROS.md](reels-3d/TERCEROS.md). Proyecto independiente, sin relación con Anthropic ni OpenAI.

<p align="center"><img src=".github/recursos/logo.svg" alt="Logo de reels-3d" width="72"></p>
