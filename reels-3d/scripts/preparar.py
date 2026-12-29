"""Instala lo necesario una sola vez en ~/.reels-3d (Windows, Mac y Linux). Las piezas de Python van por versión, para quien tiene varias. No toca el sistema, salvo ffmpeg por apt si falta y se puede."""
import os, shutil, subprocess, sys
from pathlib import Path
AQUI = Path(__file__).resolve().parent; HOGAR = Path(os.environ.get("REELS_HOME", Path.home() / ".reels-3d")); PY = HOGAR / "py{}.{}".format(*sys.version_info); WIN = os.name == "nt"; FALLAS = []
# sin internet: fallar pronto y decirlo
os.environ.update(npm_config_fetch_retries="1", npm_config_fetch_retry_mintimeout="1000", npm_config_fetch_retry_maxtimeout="5000", npm_config_fetch_timeout="30000", PIP_RETRIES="1", PIP_DEFAULT_TIMEOUT="20", REELS_HOME=str(HOGAR), PYTHONPATH=str(PY), PYTHONUTF8="1", PYTHONDONTWRITEBYTECODE="1")
def di(m): print(m, flush=True)
def ok(m): di("  ✔ " + m)
def mal(m): di("  ✘ " + m); FALLAS.append(m)
def abre(log, *a): return subprocess.Popen([str(x) for x in a], cwd=HOGAR, stdin=subprocess.DEVNULL, stdout=open(HOGAR / log, "w"), stderr=subprocess.STDOUT)
def corre(log, *a): return abre(log, *a).wait() == 0
def cola(log): return " ".join((HOGAR / log).read_text("utf-8", "replace").strip().splitlines()[-2:])[-300:]
def pip(*p): return [sys.executable, "-m", "pip", "install", "-q", "--disable-pip-version-check", "--upgrade", "--target", PY, *p]

def main():
    try: HOGAR.mkdir(parents=True, exist_ok=True); (HOGAR / ".prueba").touch(); (HOGAR / ".prueba").unlink()
    except OSError: mal(f"no hay permiso para escribir en {HOGAR} (en Codex: writable_roots; ver INSTALAR.md)"); return 1
    di(f"Preparando reels-3d en {HOGAR}")
    node, npm = shutil.which("node"), shutil.which("npm")
    if not node or not npm: mal("falta Node.js 18+ (https://nodejs.org)"); return 1
    if sys.version_info < (3, 9): mal("falta Python 3.9+"); return 1
    if not (HOGAR / "package.json").exists(): (HOGAR / "package.json").write_text('{"private":true,"name":"reels-3d-local"}')
    a = None if (HOGAR / "node_modules/three/build/three.module.js").exists() else abre("npm.log", npm, "i", "--loglevel=error", "--no-audit", "--no-fund", "three@0.188.0")
    b = None if corre("pip.log", sys.executable, "-c", "import numpy, edge_tts") else abre("pip.log", *pip("numpy", "edge-tts==7.4.3"))
    ok("motor 3D (three.js)") if not a or a.wait() == 0 else mal("no se pudo instalar three.js: " + cola("npm.log"))
    ok("voces con acento (edge-tts)") if not b or b.wait() == 0 else mal("no se pudieron instalar las voces: " + cola("pip.log"))
    p = lambda: corre("piper.log", sys.executable, "-c", "import piper")
    if p() or (corre("piper.log", *pip("piper-tts==1.9.3")) and p()): ok("voz de respaldo sin internet (piper)")
    else: di("  ! la voz de respaldo no se pudo instalar en Python {}.{}; los acentos funcionan igual con internet".format(*sys.version_info))

    ff = HOGAR / ("ffmpeg.exe" if WIN else "ffmpeg"); hay = lambda: shutil.which("ffmpeg") or ff.exists()
    if not hay() and shutil.which("apt-get"): corre("ff.log", "apt-get", "install", "-y", "-q", "ffmpeg") or (shutil.which("sudo") and corre("ff.log", "sudo", "-n", "apt-get", "install", "-y", "-q", "ffmpeg"))
    if not hay() and corre("ff.log", *pip("imageio-ffmpeg")):
        r = subprocess.run([sys.executable, "-c", "import imageio_ffmpeg as f; print(f.get_ffmpeg_exe())"], capture_output=True, text=True, encoding="utf-8").stdout.strip()
        if r: shutil.copy2(r, ff)
    ok("ffmpeg") if hay() else mal("falta ffmpeg")

    nav = lambda: corre("nav.log", node, AQUI / "navegador.mjs")
    if not nav():
        n = lambda *p: corre("npm2.log", npm, "i", "--silent", "--no-audit", "--no-fund", *p)
        n("playwright-core"); nav() or (corre("npm2.log", node, "node_modules/playwright-core/cli.js", "install", "chromium") and nav()) or (sys.platform == "linux" and n("@sparticuz/chromium") and nav())
    ok(f"navegador ({cola('nav.log')})") if nav() else mal("no hay un navegador utilizable: " + cola("nav.log"))
    if FALLAS: di("Faltan cosas; mira arriba y referencias/problemas.md (lo más común: no hay acceso a internet)"); return 1
    subprocess.run([sys.executable, str(AQUI / "voz.py"), "--probar"], env={**os.environ, "PATH": os.environ["PATH"] + os.pathsep + str(HOGAR)})
    (HOGAR / "listo").write_text("listo"); di("Listo."); return 0
if __name__ == "__main__":
    for s in (sys.stdout, sys.stderr): s.reconfigure(encoding="utf-8", errors="replace")
    sys.exit(main())
