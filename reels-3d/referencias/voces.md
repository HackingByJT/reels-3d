# Voces

`reel.sh voces` lista los acentos. Cada uno tiene voz de hombre y de mujer.

| Motor | Qué es | Necesita |
|---|---|---|
| `edge` (normal) | Las voces en línea de lectura en voz alta de Microsoft Edge, por medio de la herramienta libre `edge-tts`. Gratis, sin cuenta, con acentos y tiempo exacto por palabra. | Internet hacia `speech.platform.bing.com` |
| `piper` (respaldo) | Voz que corre en la máquina. Suena menos natural y el tiempo por palabra es estimado. La mexicana (de hombre) viene dentro de la skill. | Nada. La argentina y la de España se bajan una vez de `huggingface.co` (60 a 115 MB) |
| `propia` | La persona graba el guion. | Bajar un transcriptor la primera vez |
| `muda` | Sin sonido, para probar la animación (`reel.sh voz <carpeta> --muda`). No es para entregar. | Nada |

Si `edge` no responde, el sistema pasa a `piper` y avisa. **Díselo a la persona**: no será el acento ni la voz que eligió, y en claude.ai suele arreglarse permitiendo `speech.platform.bing.com` (ver `problemas.md`). Si prefiere la voz elegida, espera a que lo active antes de renderizar. `edge` no es un servicio con contrato: puede cambiar o dejar de funcionar. Para una marca grande o uso intensivo, recomienda voz propia y que revise los términos del servicio.

## Ajustes

`config velocidad=12` (de −10 a 25; normal 8) · `config tono=-3` (más grave) · `config voz=es-MX-DaliaNeural` (una voz exacta). Si una palabra suena mal, agrega `decir` a la escena con la frase escrita como suena; en pantalla se sigue viendo `texto`. Procura el mismo número de palabras en ambos, para que los subtítulos cuadren.

## Su propia voz

Es lo que más distingue a un canal. Pídele que lea **el guion exacto**, de corrido, en un cuarto sin eco, y que suba el audio.

1. Guárdalo en la carpeta del proyecto como `voz.m4a`, `voz.mp3` o `voz.wav`.
2. En su `reel.json`: `"voz": { "motor": "propia" }` (o `config motor=propia` para siempre).
3. `reel.sh voz <carpeta>`. Si avisa que la grabación no se parece al guion, corrige el texto para que diga lo que dijo.

Usa solo la voz de la persona o de alguien que dio permiso. No imites la voz de gente conocida.
