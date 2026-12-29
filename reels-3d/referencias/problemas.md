# Si algo falla

Los registros de instalación quedan en `~/.reels-3d/*.log`. Repetir `reel.sh preparar` es seguro.

| Mensaje | Qué hacer |
|---|---|
| no se pudo instalar three.js / Python | La red no deja usar npm o PyPI. En claude.ai: Configuración → Capacidades → activar ejecución de código y acceso a la red. |
| no hay permiso para escribir en ~/.reels-3d, o la instalación falla en Codex | Codex limita internet y las carpetas donde escribe. Pide permiso para correr `reel.sh` fuera del sandbox, o que la persona siga la sección de Codex de `INSTALAR.md`. |
| voces con acento no disponibles en esta red | Falta permiso hacia `speech.platform.bing.com`. En claude.ai: Configuración → Capacidades, en el acceso a la red, agrega ese sitio a los permitidos o permite todos los dominios. En Team o Enterprise lo hace quien administra, en la configuración de la organización. Después hay que abrir un chat nuevo. Mientras tanto: la voz de respaldo incluida, o una grabación propia. |
| no hay Chromium utilizable | Si hay Chrome instalado, `export CHROMIUM_PATH=/ruta/a/chrome` y repite. En Linux pueden faltar bibliotecas: `npx playwright install-deps chromium`. |
| falta ffmpeg | `apt-get install ffmpeg`, `brew install ffmpeg` o `winget install ffmpeg`. |
| certificado / CERTIFICATE_VERIFY_FAILED | Red con proxy: pon `SSL_CERT_FILE` apuntando al certificado de esa red. Nunca desactives la verificación. |
| `PAUSA: 20/38 trozos listos` (código 3) | Es normal con `--limite`. Repite la misma orden. |
| El comando se corta por tiempo | Lo dibujado queda guardado: repite con `--limite` menor al tope del entorno. |
| La máquina se ahoga | `reel.sh render <carpeta> --obreros 2`. |
| ERROR ... (escenas.js:42:10) | El error está en esa línea de `escenas.js`. |
| imagen quieta más de 2.5 s | Dale movimiento a esa escena: cámara lenta, `.quieto(t)`, partículas. |

En Windows sin bash, usa `python scripts\reel.py <orden>` en lugar de `reel.sh <orden>`; hace lo mismo.
