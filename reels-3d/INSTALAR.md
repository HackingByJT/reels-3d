# Cómo instalar reels-3d

## En claude.ai o la app de escritorio

1. Descarga `reels-3d.zip`. **No lo descomprimas.**
2. En Claude abre **Configuración → Capacidades** y enciende la **ejecución de código y creación de archivos**.
3. Ahí mismo, enciende el **acceso a la red**. Para tener las voces con acento, agrega `speech.platform.bing.com` a los sitios permitidos (o permite todos los dominios). En cuentas Team o Enterprise lo hace quien administra. Sin este permiso el video sale igual, pero con una sola voz: hombre, mexicano.
4. Sube la skill. Según tu versión de Claude está en uno de estos lugares:
   - **[Complementos (Plugins)](https://claude.ai/plugins) → Agregar → Cargar complemento**
   - **[Personalizar (Customize) → Habilidades (Skills)](https://claude.ai/customize/skills) → + → Crear habilidad → Cargar una habilidad**
5. Elige `reels-3d.zip` y déjala encendida. Si ya tenías una versión anterior, bórrala primero o reemplázala con esta.
6. Abre un chat nuevo y escribe tu idea: *"Hazme un reel de por qué los gatos amasan"*.

La primera vez te pregunta el nombre de tu canal, tu acento, si quieres voz de hombre o de mujer y si prefieres 3D o 2D, e instala lo que necesita (2 a 5 minutos).

**Para que recuerde tu configuración**: en claude.ai cada chat empieza con una computadora limpia. Por eso, tras tu primer video, Claude te da un `reels-3d.zip` con tu voz y tu canal adentro. Súbelo en lugar del original y no vuelve a preguntar. Lo que se instala sí se repite en cada chat nuevo.

Los nombres de los botones pueden variar un poco según tu versión de Claude. Tu plan de Claude sigue teniendo su límite normal de uso.

## En Claude Code

```bash
unzip reels-3d.zip -d ~/.claude/skills/
```

Abre Claude Code y pide tu video. Aquí la instalación y tu configuración se quedan guardadas en `~/.reels-3d`. Necesita Node 18+, Python 3.9+ y, si no los tienes, instala ffmpeg y un navegador por su cuenta. En Windows no hace falta bash: Claude usa `python scripts\reel.py`.

## En Codex

La skill también funciona en Codex, en tu computadora.

1. Descomprime el zip en la carpeta de skills y crea la carpeta de herramientas:

   ```bash
   mkdir -p ~/.agents/skills ~/.reels-3d
   unzip reels-3d.zip -d ~/.agents/skills/
   ```

2. Codex bloquea internet y solo deja escribir en tu proyecto. La skill necesita internet para instalarse y para las voces, así que abre `~/.codex/config.toml` y agrega esto, con tu ruta (en Mac empieza con `/Users/`, en Linux con `/home/`):

   ```toml
   sandbox_mode = "workspace-write"

   [sandbox_workspace_write]
   network_access = true
   writable_roots = ["/Users/TU_USUARIO/.reels-3d"]
   ```

   Si alguna de esas líneas ya está en tu archivo, cámbiala en vez de repetirla. `sandbox_mode` va arriba, antes de cualquier línea entre corchetes. Esto le da internet a Codex en todos tus proyectos. Si prefieres no hacerlo, déjalo como está y aprueba el permiso cuando Codex lo pida.

3. Cierra y abre Codex, y **llama a la skill por su nombre**: *"$reels-3d hazme un reel de por qué los gatos amasan"*. Codex puede no activarla sola si solo le escribes la idea.

Para que investigue con fuentes, Codex necesita tener activa la búsqueda web. Tu voz y tu canal quedan guardados en `~/.reels-3d`, igual que en Claude Code.

## Qué puedes pedirle

- *"Hazme un reel de por qué bostezamos cuando otro bosteza, con acento mexicano"*
- *"Hazme un reel en 2D de cuánto tarda un bateador en reaccionar"*
- *"Hazlo largo, de 2 minutos, contando la historia completa"*
- *"Hazlo en 2D y usa estas fotos"* (adjúntalas en el mismo mensaje)
- *"Desde ahora todos mis videos en 2D"*
- *"Enséñame el storyboard antes de hacerlo"*
- *"Cambia la voz a mujer y hazla más rápida"*
- *"En la escena 4 pon una jeepeta en vez de un carro"*
- *"Quiero usar mi propia voz"*

## Antes de publicar

Si usas fotos o clips que no son tuyos (una transmisión, una agencia, una película), pueden tener dueño y la plataforma puede bloquear el video.

Escucha el video una vez completo. Las voces automáticas a veces tropiezan con nombres y palabras de barrio, y Claude no puede oírlas. Revisa también las fuentes que te entrega.
