# Skill para Claude: reels explicativos en 3D

Escribe una idea en una línea y recibe un MP4 vertical (1080×1920, 45 a 65 s) listo para TikTok, Reels o Shorts, con investigación y fuentes, guion con tu acento, voz en off, escenas 3D animadas, subtítulos palabra por palabra y efectos de sonido.

> "Hazme un reel de por qué los perros persiguen a los motores"

- **Instalar** en claude.ai, Claude Code o Codex: [reels-3d/INSTALAR.md](reels-3d/INSTALAR.md)
- **Armar el zip para subirlo a Claude**: `bash reels-3d/scripts/reel.sh config --empaquetar reels-3d.zip --limpio`

## Qué trae `reels-3d/`

| Carpeta | Contenido |
|---|---|
| `SKILL.md` | Lo que sigue Claude, de la idea al video |
| `motor/` | Mundo 3D (three.js), unos 45 modelos propios, textos y subtítulos animados |
| `scripts/` | Instalación, voz, sonido, render y control de calidad |
| `ejemplos/` | 5 reels completos: guion, fuentes, animación y lámina |
| `referencias/` | Guías de guion, escenas, modelos, voces y problemas |
| `voces/` | Voz de respaldo que funciona sin internet |
| `evals/` | Casos de prueba de la skill (no van en el zip) |

Para ver un ejemplo en video: `bash reels-3d/scripts/reel.sh todo reels-3d/ejemplos/perros-y-motores`.

## Lo que conviene saber

- Las voces con acento salen del servicio en línea de Microsoft Edge por medio de `edge-tts`. Son gratis, pero no hay contrato que garantice que sigan. Si fallan, la skill trae una voz mexicana que no necesita internet ([origen y licencia](reels-3d/voces/ORIGEN.txt)), o puedes usar tu propia grabación.
- Los 24 efectos y la música opcional se generan por código, sin grabaciones de nadie. La letra es Figtree (licencia OFL, incluida).
- Three.js, Chromium, ffmpeg, edge-tts y piper se descargan al instalar; cada uno conserva su propia licencia.
