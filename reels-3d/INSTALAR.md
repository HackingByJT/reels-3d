# Cómo instalar reels-3d

## En claude.ai o la app de escritorio

1. Descarga `reels-3d.zip`. **No lo descomprimas.**
2. En Claude abre **Configuración → Capacidades** y enciende la **ejecución de código y creación de archivos**.
3. Ahí mismo, enciende el **acceso a la red**. Para tener las voces con acento, agrega `speech.platform.bing.com` a los sitios permitidos (o permite todos los dominios). En cuentas Team o Enterprise lo hace quien administra. Sin este permiso el video sale igual, pero con una sola voz: hombre, mexicano.
4. Sube la skill. Según tu versión de Claude está en uno de estos lugares:
   - **Configuración → Capacidades → Skills → Subir skill**
   - **Personalizar (Customize) → Skills → + → Subir una skill**
   - **Plugins → Agregar → Subir plugin**
5. Elige `reels-3d.zip` y déjala encendida.
6. Abre un chat nuevo y escribe tu idea: *"Hazme un reel de por qué los gatos amasan"*.

La primera vez te pregunta el nombre de tu canal, tu acento y si quieres voz de hombre o de mujer, e instala lo que necesita (2 a 5 minutos).

**Para que recuerde tu configuración**: en claude.ai cada chat empieza con una computadora limpia. Por eso, tras tu primer video, Claude te da un `reels-3d.zip` con tu voz y tu canal adentro. Súbelo en lugar del original y no vuelve a preguntar. Lo que se instala sí se repite en cada chat nuevo.

Los nombres de los botones pueden variar un poco según tu versión de Claude. Tu plan de Claude sigue teniendo su límite normal de uso.

## En Claude Code

```bash
unzip reels-3d.zip -d ~/.claude/skills/
```

Abre Claude Code y pide tu video. Aquí la instalación y tu configuración se quedan guardadas en `~/.reels-3d`. Necesita Node 18+, Python 3.9+ y, si no los tienes, instala ffmpeg y un navegador por su cuenta. En Windows, usa WSL o Git Bash.

## Qué puedes pedirle

- *"Hazme un reel de por qué bostezamos cuando otro bosteza, con acento mexicano"*
- *"Enséñame el storyboard antes de hacerlo"*
- *"Cambia la voz a mujer y hazla más rápida"*
- *"En la escena 4 pon una jeepeta en vez de un carro"*
- *"Quiero usar mi propia voz"*

## Antes de publicar

Escucha el video una vez completo. Las voces automáticas a veces tropiezan con nombres y palabras de barrio, y Claude no puede oírlas. Revisa también las fuentes que te entrega.
