# La web de reels-3d en tu computadora

Escribes una idea, apruebas el guion y recibes el video, todo en una página que corre en tu propia computadora.

## Abrirla

1. Descarga el proyecto (en GitHub: **Code → Download ZIP**) y **descomprímelo** en una carpeta tuya, por ejemplo Documentos.
2. En Windows, haz doble clic en **`Iniciar.bat`**. En Mac o Linux, corre `bash iniciar.sh`.
3. Se abre `http://localhost:3210`. La primera vez prepara sus herramientas, de 1 a 5 minutos.

Necesita Node.js y Python. Si te falta alguno en Windows, `Iniciar.bat` te ofrece instalarlo. Si Windows avisa que el archivo es de origen desconocido, toca **Más información → Ejecutar de todas formas**.

Deja abierta la ventana negra mientras la uses. Para cerrar la web, ciérrala.

## Elegir cómo sale

- **3D o 2D**: el 2D trae muñecos tipo sticker, uniformes, cifras y mapas. Sirve mejor para historias y deportes.
- **Tus fotos y clips** (solo en 2D): agrégalos antes de escribir el guion o al aprobarlo. Hasta 20 por video; fotos de 30 MB y clips de 300 MB, de los que se usan los primeros 60 segundos, sin sonido. También puedes agregar uno al final y pedir dónde ponerlo.
- **Corto o largo**: de 45 a 65 segundos, o hasta 2 minutos y medio. El largo tarda más y gasta más de tu plan o de tu saldo.

## Los tres motores

| Motor | Cómo se conecta | Qué gasta |
|---|---|---|
| Claude | Claude Code, con tu cuenta | El uso de tu plan |
| Codex | Codex, con tu cuenta de ChatGPT | El uso de tu plan |
| DeepSeek | Su API, con tu clave | Tu saldo de DeepSeek |

**Solo DeepSeek usa API.** Aunque tengas claves de Anthropic u OpenAI guardadas en tu computadora, la web no se las pasa a Claude ni a Codex.

Si te falta Claude Code o Codex, la página lo instala con un botón y abre una ventana para que entres con tu cuenta. La app de escritorio sola no basta: hace falta el programa de línea de comandos, que es lo que instala ese botón.

## Privacidad y seguridad

- La página solo responde en tu computadora. Nadie de tu red ni de internet puede abrirla.
- La clave de DeepSeek se guarda en `.reels-3d/web.json`, en tu carpeta de usuario, sin cifrar. No la compartas ni subas ese archivo.
- El modelo recibe tu idea, el guion y, si agregas fotos o clips, una imagen de cada uno, y trabaja sobre la carpeta del video. La voz se genera con el servicio en línea de Microsoft Edge.
- Usa cada motor con tu propia cuenta. No publiques esta web en internet para que otros usen la tuya: las reglas de Anthropic no lo permiten.

## Dónde queda todo

Los videos, en la carpeta `reels-3d-videos` de tu usuario. Las herramientas y ajustes, en `.reels-3d`.

## Si algo falla

| Qué ves | Qué hacer |
|---|---|
| "Falta iniciar sesión" | Toca **Iniciar sesión** en esa tarjeta. Se abre una ventana negra y tu navegador: entra con tu cuenta y vuelve a la página. Si no se abre nada, abre **Símbolo del sistema** y escribe `claude auth login` (o `codex login`) |
| Se detuvo a la mitad | Toca **Continuar**; sigue donde iba |
| "No tiene memoria libre suficiente" | Cierra otros programas y pestañas del navegador y toca **Continuar**. Lo ya dibujado no se pierde ni gasta más de tu plan |
| Llegaste al límite de tu plan | Espera a que se renueve y toca **Continuar**, o haz el video con otro motor |
| Salió con otra voz | El servicio de acentos no respondió. Revisa tu internet y pide un cambio |
| La página dice que se cerró | Abre `Iniciar.bat` otra vez; tus videos siguen ahí |
