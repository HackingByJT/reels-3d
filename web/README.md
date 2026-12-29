# La web de reels-3d en tu computadora

Escribes una idea, apruebas el guion y recibes el video, todo en una página que corre en tu propia computadora.

## Abrirla

1. Descarga el proyecto (en GitHub: **Code → Download ZIP**) y **descomprímelo** en una carpeta tuya, por ejemplo Documentos.
2. En Windows, haz doble clic en **`Iniciar.bat`**. En Mac o Linux, corre `bash iniciar.sh`.
3. Se abre `http://localhost:3210`. La primera vez prepara sus herramientas, de 1 a 5 minutos.

Necesita Node.js y Python. Si te falta alguno en Windows, `Iniciar.bat` te ofrece instalarlo. Si Windows avisa que el archivo es de origen desconocido, toca **Más información → Ejecutar de todas formas**.

Deja abierta la ventana negra mientras la uses. Para cerrar la web, ciérrala.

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
- El modelo recibe tu idea y el guion, y trabaja sobre la carpeta del video. La voz se genera con el servicio en línea de Microsoft Edge.
- Usa cada motor con tu propia cuenta. No publiques esta web en internet para que otros usen la tuya: las reglas de Anthropic no lo permiten.

## Dónde queda todo

Los videos, en la carpeta `reels-3d-videos` de tu usuario. Las herramientas y ajustes, en `.reels-3d`.

## Si algo falla

| Qué ves | Qué hacer |
|---|---|
| Se detuvo a la mitad | Toca **Continuar**; sigue donde iba |
| Llegaste al límite de tu plan | Espera a que se renueve y toca **Continuar**, o haz el video con otro motor |
| Salió con otra voz | El servicio de acentos no respondió. Revisa tu internet y pide un cambio |
| La página dice que se cerró | Abre `Iniciar.bat` otra vez; tus videos siguen ahí |
