"""reels-3d: de guion a MP4 vertical.

  preparar                          instala todo (una vez)
  config [clave=valor ...]          ver o guardar: canal, acento, genero, voz, motor, velocidad, frase_cierre, musica, estilo (3d o 2d)
  config --empaquetar SALIDA.zip    crea una copia de la skill con tu configuración adentro (para claude.ai); con --limpio, sin ella (para repartir)
  voces [--muestra ID ARCHIVO.mp3]  acentos disponibles, o una muestra para oír uno
  nuevo CARPETA [--estilo 2d]       crea un proyecto (reel.json + escenas.js); sin --estilo usa el de tu configuración
  medios CARPETA                    lista las fotos y clips de medios/ y hace una vista de cada uno para mirarla
  validar CARPETA                   revisa guion, duración, efectos y fuentes
  voz CARPETA [--muda]              genera la voz y los tiempos por palabra
  hoja CARPETA [--por-escena N]     storyboard: una lámina con cuadros de todas las escenas
  cuadro CARPETA SEG [SEG ...]      cuadros sueltos a tamaño completo
  render CARPETA [--limite SEG]     dibuja, mezcla y entrega el MP4 (si se corta, repetir continúa)
  revisar CARPETA                   control de calidad del MP4 final
  todo CARPETA                      voz + render + revisar
"""
import json, os, re, shutil, signal, subprocess, sys, zipfile
if hasattr(signal, 'SIGPIPE'): signal.signal(signal.SIGPIPE, signal.SIG_DFL)
from pathlib import Path
AQUI = Path(__file__).resolve().parent; SKILL = AQUI.parent; HOGAR = Path(os.environ.get("REELS_HOME", Path.home() / ".reels-3d")); PY = HOGAR / "py{}.{}".format(*sys.version_info); sys.path[:0] = [str(AQUI), str(PY)]
os.environ.update(REELS_HOME=str(HOGAR), PATH=os.environ.get("PATH", "") + os.pathsep + str(HOGAR), PYTHONUTF8="1")
for _s in (sys.stdout, sys.stderr): _s.reconfigure(encoding="utf-8", errors="replace", line_buffering=True)  # la consola de Windows no es UTF-8
CFG = HOGAR / "config.json"
BASE = {"canal": "", "acento": "neutro", "genero": "hombre", "voz": {"motor": "edge", "velocidad": 8, "tono": 0}, "frase_cierre": "Sígueme para más", "musica": "no", "estilo": "3d", "subtitulos": {"tam": 62, "y": 330}}
ESTILOS = ("3d", "2d"); METAS = {"corto": (45, 65), "largo": (65, 150)}; FOTO, CLIP = (".jpg", ".jpeg", ".png", ".webp"), (".mp4", ".mov", ".webm", ".m4v")
def meta(reel): return METAS.get(reel.get("duracion") or "corto", METAS["corto"])
def morir(m): print("ERROR: " + str(m)); sys.exit(1)
def lee(p):
    try: return json.loads(Path(p).read_text("utf-8"))
    except FileNotFoundError: morir(f"no existe {p}")
    except json.JSONDecodeError as e: morir(f"{p} no es JSON válido: {e}")
def config():
    from voz import ACENTOS
    c = json.loads(json.dumps(BASE))
    for f in (SKILL / "config.json", CFG):  # la de la máquina manda sobre la que viene en la skill
        if f.exists(): d = lee(f); c["voz"].update(d.pop("voz", {})); c.update(d)
    if not c["voz"].get("id"): c["voz"]["id"] = ACENTOS[c["acento"]][0 if c["genero"] == "hombre" else 1]
    return c
def orden_config(a):
    from voz import ACENTOS
    if a[:1] == ["--empaquetar"]:
        if len(a) < 2: morir("di dónde guardar el .zip")
        sal = Path(a[1]).resolve(); c = config(); c["voz"].pop("id", None) if not (CFG.exists() and lee(CFG).get("voz", {}).get("id")) else None
        with zipfile.ZipFile(sal, "w", zipfile.ZIP_DEFLATED) as z:
            for f in sorted(SKILL.rglob("*")):
                r = f.relative_to(SKILL)
                if f.is_file() and f.resolve() != sal and not {"build", "salida", "__pycache__", "evals"} & set(r.parts) and str(r) not in ("config.json", ".gitignore"): z.write(f, Path("reels-3d") / r)
            if "--limpio" not in a: z.writestr("reels-3d/config.json", json.dumps(c, ensure_ascii=False, indent=1))
        return print(f"Listo: {sal}")
    d = lee(CFG) if CFG.exists() else {}
    for kv in a:
        k, s, v = kv.partition("="); v = v.strip()
        if not s: morir(f"usa clave=valor, no '{kv}'")
        if k == "acento" and v not in ACENTOS: morir(f"acento '{v}' no existe. Hay: {', '.join(ACENTOS)}")
        if k == "genero" and v not in ("hombre", "mujer"): morir("genero es hombre o mujer")
        if k == "musica" and v not in ("no", "misterio", "alegre"): morir("musica es no, misterio o alegre")
        if k == "estilo" and v not in ESTILOS: morir("estilo es 3d o 2d")
        if k == "motor" and v not in ("edge", "piper", "propia"): morir("motor es edge, piper o propia")
        if k == "canal" and v and not v.startswith("@"): v = "@" + v
        if k in ("motor", "velocidad", "tono", "voz"):
            try: d.setdefault("voz", {})[{"voz": "id"}.get(k, k)] = int(v) if k in ("velocidad", "tono") else v
            except ValueError: morir(f"{k} debe ser un número")
        elif k in BASE and k != "subtitulos": d[k] = v; (d.get("voz", {}).pop("id", None) if k in ("acento", "genero") else None)
        else: morir(f"clave desconocida: {k}")
    if a: HOGAR.mkdir(parents=True, exist_ok=True); CFG.write_text(json.dumps(d, ensure_ascii=False, indent=1), "utf-8")
    print(json.dumps(config(), ensure_ascii=False, indent=1)); print("Configurada" if CFG.exists() or (SKILL / "config.json").exists() else "SIN CONFIGURAR (primera vez)")

def proyecto(a):
    if not a or a[0].startswith("--"): morir("falta la carpeta del proyecto")
    p = Path(a[0]).resolve(); return p, lee(p / "reel.json")
def validar(p, reel, callado=False):
    from audio import SFX; from voz import norma
    E, mal, av = reel.get("escenas") or [], [], []; a, b = meta(reel); ids = [e.get("id") for e in E]
    if not E: morir("reel.json no tiene escenas")
    if reel.get("estilo", "3d") not in ESTILOS: mal.append("estilo debe ser 3d o 2d")
    if reel.get("duracion", "corto") not in METAS: mal.append("duracion debe ser corto (45 a 65 s) o largo (65 a 150 s)")
    if len(set(ids)) != len(ids): mal.append("hay ids de escena repetidos")
    pal = 0
    for e in E:
        if not e.get("id") or not (e.get("texto") or "").strip(): mal.append(f"escena sin id o texto: {e}"); continue
        ws = [norma(w) for w in e["texto"].split()]; pal += len(ws); i = e["id"]
        if len(ws) > 32: av.append(f"'{i}' tiene {len(ws)} palabras; pasa de ~10 s en una sola escena, divídela")
        for r in e.get("resaltar", []):
            if any(norma(x) not in ws for x in r.split()): mal.append(f"'{i}': resaltar '{r}' no está en el texto")
        for s in e.get("sfx", []):
            if s[0] not in SFX: mal.append(f"'{i}': efecto '{s[0]}' no existe. Hay: {', '.join(SFX)}")
            elif len(s) > 1 and isinstance(s[1], str) and norma(s[1].partition('#')[0]) not in ws: mal.append(f"'{i}': el efecto '{s[0]}' apunta a '{s[1]}', que no se dice")
        if e.get("transicion", "fundido") not in ("fundido", "corte", "barrido"): mal.append(f"'{i}': transicion debe ser fundido, corte o barrido")
    js = (p / "escenas.js").read_text("utf-8") if (p / "escenas.js").exists() else ""
    if js: mal += [f"escenas.js no define '{i}'" for i in ids if i and not re.search(rf"(^|[\s,{{'\"]){re.escape(i)}['\"]?\s*[(:]", js)]
    if js and reel.get("estilo") != "2d" and "motor/dos.js" in js: mal.append('escenas.js usa el motor 2D pero a reel.json le falta "estilo": "2d"')
    if js and reel.get("estilo") == "2d" and re.search(r"motor/modelos\.js", js): mal.append("escenas.js usa modelos 3D en un reel 2D; importa motor/dos.js")
    sin = re.sub(r"(?<!:)//.*|/\*.*?\*/", "", js)
    for n in sorted(set(re.findall(r"""['"`]([^'"`\n/]+\.(?:jpe?g|png|webp|mp4|mov|webm|m4v))['"`]""", sin, re.I))):
        if not (p / "medios" / n).exists(): mal.append(f"escenas.js usa '{n}' y no está en la carpeta medios/. Hay: {', '.join(medios(p)) or 'nada'}")
    seg = pal / 3.3 + sum(float(e.get("pausa", .12)) for e in E) + 2.4
    if seg < a or seg > b: av.append(f"con {pal} palabras saldría de ~{seg:.0f} s; la meta es {a} a {b} s (unas {135 if a == 45 else 205} a {195 if b == 65 else 460} palabras)")
    if len(E) and len(E[0]["texto"].split()) > 16: av.append("el gancho es largo; que la primera escena se diga en menos de 5 s")
    if not reel.get("fuentes"): av.append("no hay fuentes")
    if not reel.get("caption"): av.append("falta el caption")
    for m in mal: print("  ✘", m)
    if not callado:
        for m in av: print("  !", m)
        print(f"  {len(E)} escenas, {pal} palabras, ~{seg:.0f} s")
    if mal: sys.exit(1)
def orden_voz(p, reel, a=()):
    import voz
    validar(p, reel, True); c = config(); (p / "build").mkdir(exist_ok=True); (p / "build/config.json").write_text(json.dumps(c, ensure_ascii=False), "utf-8")
    try: L = voz.generar(p, reel, c, "muda" if "--muda" in a else None)
    except voz.SinVoz as e: morir(e)
    print(f"Voz: {L['voz'] if L['motor'] == 'edge' else L['motor']}   Duración: {L['dur']:.1f} s")
    for e in L["escenas"]: print(f"  {e['ini']:5.1f}-{e['fin']:5.1f}  {e['id']:<14} " + " ".join(f"{w['p']}·{w['ini'] - e['ini']:.1f}" for w in e["palabras"]))
    x, y = meta(reel)
    if not x <= L["dur"] <= y: print(f"  ! dura {L['dur']:.0f} s; la meta es {x} a {y}")
    return L
def medios(p): d = p / "medios"; return sorted(f.name for f in d.iterdir() if f.suffix.lower() in FOTO + CLIP) if d.is_dir() else []
def orden_medios(p):
    d = p / "build/vistas"; shutil.rmtree(d, ignore_errors=True); d.mkdir(parents=True)
    if not medios(p): return print("La carpeta medios/ está vacía")
    for n in medios(p):
        f, s = p / "medios" / n, d / f"{n}.jpg"; clip = f.suffix.lower() in CLIP; o = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(f)], capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
        t = re.search(r"Duration: (\d+):(\d+):([\d.]+)", o); dur = int(t[1]) * 3600 + int(t[2]) * 60 + float(t[3]) if clip and t else 0; tam = re.search(r"Video:.*?(\d{2,5})x(\d{2,5})", o); paso = max(min(dur, 60) / 12, .1)
        vf = f"fps=1/{paso:.3f}:round=up,scale=300:-2,tile=4x3:padding=6" if clip else "scale='min(1000,iw)':-2"
        r = subprocess.run(["ffmpeg", "-y", "-v", "error", *(["-t", "60"] if clip else []), "-i", str(f), "-vf", vf, "-frames:v", "1", "-q:v", "4", str(s)], capture_output=True, text=True, encoding="utf-8", errors="replace")
        if r.returncode or not s.exists(): morir(f"no pude abrir medios/{n}: el archivo está dañado o tiene un formato raro")
        print(f"  {n}  {tam[1] + 'x' + tam[2] if tam else ''}  " + (f"clip de {dur:.1f} s (la vista tiene un cuadro cada {paso:.1f} s, de izquierda a derecha)" if clip else "foto") + f"  vista: {s}")
def preparar_clips(p, L):
    """Pasa cada clip de medios/ a imágenes sueltas (30 por segundo, sin sonido), para dibujarlo exacto en cualquier cuadro"""
    import hashlib
    R = {}
    for n in medios(p):
        f = p / "medios" / n
        if f.suffix.lower() not in CLIP: continue
        h = hashlib.sha1(f"{n}{f.stat().st_size}{f.stat().st_mtime_ns}".encode()).hexdigest()[:12]; d = p / "build/clips" / h
        if not (d / "listo").exists():
            d.mkdir(parents=True, exist_ok=True); print(f"  preparando el clip {n}")
            r = subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(f), "-t", "60", "-an", "-vf", "fps=30,scale='min(1080,iw)':-2", "-q:v", "4", str(d / "%05d.jpg")], capture_output=True, text=True, encoding="utf-8", errors="replace")
            if r.returncode or not any(d.glob("*.jpg")): morir(f"no pude leer el clip medios/{n}: {r.stderr.strip()[-200:]}")
            (d / "listo").write_text("1")
        k = len(list(d.glob("*.jpg"))); R[n] = {"dir": h, "n": k, "dur": k / 30}
    if L.get("clips", {}) != R: L["clips"] = R; (p / "build/linea_tiempo.json").write_text(json.dumps(L, ensure_ascii=False, indent=1), "utf-8")
    return L
def al_dia(p, reel): return preparar_clips(p, _al_dia(p, reel))
def _al_dia(p, reel):
    """rehace la voz si el guion o la configuración cambiaron"""
    f = p / "build/linea_tiempo.json"; c = p / "build/config.json"
    if not f.exists() or f.stat().st_mtime < (p / "reel.json").stat().st_mtime or not c.exists() or lee(c) != config(): return orden_voz(p, reel)
    return lee(f)
def nodo(*a):
    r = subprocess.run(["node", str(AQUI / "render.mjs"), *map(str, a)])
    if r.returncode: sys.exit(r.returncode)
def lamina(imgs, salida, cols, ancho=270):
    alto = ancho * 16 // 9; fil = -(-len(imgs) // cols); inp = sum((["-i", str(i)] for i in imgs), []); n = len(imgs)
    esc = ";".join(f"[{i}:v]scale={ancho}:{alto},pad={ancho + 6}:{alto + 6}:3:3:0x333333[a{i}]" for i in range(n)); pos = "|".join(f"{(i % cols) * (ancho + 6)}_{(i // cols) * (alto + 6)}" for i in range(n))
    subprocess.run(["ffmpeg", "-y", "-v", "error", *inp, "-filter_complex", f"{esc};" + "".join(f"[a{i}]" for i in range(n)) + (f"xstack=inputs={n}:layout={pos}:fill=black" if n > 1 else "null") + "[o]", "-map", "[o]", "-frames:v", "1", "-q:v", "3", str(salida)], check=True)
def orden_hoja(p, reel, a):
    L = al_dia(p, reel); n = int(a[a.index("--por-escena") + 1]) if "--por-escena" in a else 3; ts = [round(e["ini"] + (e["fin"] - e["ini"]) * (k + .55) / n, 2) for e in L["escenas"] for k in range(n)]; d = p / "build/hoja"; shutil.rmtree(d, ignore_errors=True)
    if L["cierre"]: ts.append(L["dur"] - .8)
    nodo("--proyecto", p, "--cuadros", ",".join(map(str, ts)), "--destino", d, "--escala", .5); fs = sorted(d.glob("*.jpg")); cols = {1: 6, 2: 6, 3: 6, 4: 8}.get(n, n)
    hojas = [fs[i:i + cols * 3] for i in range(0, len(fs), cols * 3)]
    for i, h in enumerate(hojas): s = p / f"build/storyboard{i + 1}.jpg"; lamina(h, s, cols); print("Storyboard:", s)
    print("Cuadros por fila:", cols, "| tiempos:", " ".join(f"{t:.1f}" for t in ts))
def orden_cuadro(p, reel, a):
    al_dia(p, reel); d = p / "build/cuadros"; shutil.rmtree(d, ignore_errors=True); nodo("--proyecto", p, "--cuadros", ",".join(a), "--destino", d); [print(f) for f in sorted(d.glob("*.jpg"))]
def slug(p, reel): return re.sub(r"[^a-z0-9]+", "-", __import__("unicodedata").normalize("NFKD", reel.get("titulo") or p.name).encode("ascii", "ignore").decode().lower()).strip("-")[:60] or "reel"
def orden_render(p, reel, a):
    import audio
    validar(p, reel, True); L = al_dia(p, reel); s = p / "salida"; s.mkdir(exist_ok=True); n = slug(p, reel); v, w, m = p / "build/mudo.mp4", p / "build/audio.m4a", s / f"{n}.mp4"; ext = sum(([f"--{k}", a[a.index(f"--{k}") + 1]] for k in ("limite", "obreros") if f"--{k}" in a), [])
    if L["motor"] == "muda": print("  AVISO: este video va SIN VOZ (borrador)")
    try: audio.mezclar(p, reel, config(), w)
    except ValueError as e: morir(e)
    nodo("--proyecto", p, "--salida", v, *ext)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(v), "-i", str(w), "-map", "0:v", "-map", "1:a", "-c", "copy", "-shortest", "-movflags", "+faststart", str(m)], check=True)
    t = [reel.get("caption", "").strip(), "", " ".join("#" + h.lstrip("#") for h in reel.get("hashtags", [])), "", "FUENTES"] + [f"- {f.get('dato', '')}\n  {f.get('url', '')}" if isinstance(f, dict) else f"- {f}" for f in reel.get("fuentes", [])]; (s / f"{n}.txt").write_text("\n".join(t) + "\n", "utf-8"); print("Video:", m); print("Caption y fuentes:", s / f"{n}.txt"); return m
def orden_revisar(p, reel):
    m = p / "salida" / f"{slug(p, reel)}.mp4"
    if not m.exists(): morir("todavía no hay video; usa render")
    o = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(m), "-vf", "scale=270:-2,blackdetect=d=0.4:pix_th=0.06,freezedetect=n=0.0008:d=2.5", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace").stderr; d = re.search(r"Duration: (\d+):(\d+):([\d.]+)", o); dur = int(d[2]) * 60 + float(d[3]); sumario = o[o.rindex("Summary"):]; I = float(re.search(r"I:\s+(-?[\d.]+|-inf)", sumario)[1]); pk = float(re.search(r"Peak:\s+(-?[\d.]+|-inf)", sumario)[1]); L = lee(p / "build/linea_tiempo.json"); fallas = 0
    def r(ok, t): nonlocal fallas; fallas += not ok; print(("  ✔ " if ok else "  ✘ ") + t)
    r("1080x1920" in o, "tamaño 1080×1920"); r(" 30 fps" in o, "30 cuadros por segundo"); x, y = meta(reel); r(x <= dur <= y, f"duración {dur:.1f} s (meta {x}-{y})"); r(-15.5 <= I <= -12.5, f"volumen {I} LUFS (meta -14)"); r(pk <= -0.5, f"pico {pk} dB"); r(L["motor"] != "muda", f"voz: {L['motor']}")
    neg = [x for x in re.findall(r"black_start:([\d.]+)", o) if float(x) < L["finVoz"]]; r(not neg, "sin cuadros negros" if not neg else f"cuadros negros en {neg}"); q = [x for x in re.findall(r"freeze_start: ([\d.]+)", o) if float(x) < L["finVoz"] - 1]; r(not q, "nada congelado" if not q else f"imagen quieta más de 2.5 s en: {', '.join(q)} s"); r(bool(reel.get("fuentes")), f"{len(reel.get('fuentes', []))} fuentes"); r(m.stat().st_size < 100e6, f"pesa {m.stat().st_size / 1e6:.1f} MB")
    n = 24; f = p / "build/revision.jpg"; subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(m), "-vf", f"fps={n}/{dur:.2f},scale=230:-2,tile=8x3:padding=4", "-frames:v", "1", "-q:v", "3", str(f)], check=True); print("  Lámina para mirar:", f); return fallas
def main():
    a = sys.argv[1:]; o = a.pop(0) if a else ""
    if o == "preparar" or not ((HOGAR / "listo").exists() and PY.exists()):
        if o != "preparar": print("Primera vez: instalando (2 a 5 min)...")
        r = subprocess.run([sys.executable, str(AQUI / "preparar.py")]).returncode
        if r or o == "preparar": sys.exit(r)
    if o == "config": return orden_config(a)
    if o == "voces":
        from voz import ACENTOS, muestra
        if "--json" in a: return print(json.dumps({k: [h, m] for k, (h, m, _) in ACENTOS.items()}, ensure_ascii=False))
        if "--muestra" in a: i = a.index("--muestra"); return muestra(*a[i + 1:i + 3])
        return print("\n".join(f"  {k:<15} hombre: {h:<22} mujer: {m}" for k, (h, m, _) in ACENTOS.items()))
    if o == "nuevo":
        if not a: morir("di el nombre de la carpeta")
        p = Path(a[0]); est = (a[a.index("--estilo") + 1:] or [""])[0].lower() if "--estilo" in a else config().get("estilo", "3d")
        if est not in ESTILOS: morir("estilo es 3d o 2d")
        if (p / "reel.json").exists(): morir(f"{p} ya existe")
        shutil.copytree(SKILL / ("plantilla2d" if est == "2d" else "plantilla"), p, dirs_exist_ok=True); return print(f"Proyecto {est.upper()} en {p.resolve()}: edita reel.json y escenas.js")
    if o == "medios":
        if not a: morir("falta la carpeta del proyecto")
        return orden_medios(Path(a[0]).resolve())
    if o not in ("validar", "voz", "hoja", "cuadro", "render", "revisar", "todo"): print(__doc__); sys.exit(0 if o in ("", "-h", "--help", "ayuda") else 1)
    p, reel = proyecto(a); a = a[1:]
    if o == "validar": validar(p, reel)
    elif o == "voz": orden_voz(p, reel, a)
    elif o == "hoja": orden_hoja(p, reel, a)
    elif o == "cuadro": orden_cuadro(p, reel, a)
    elif o == "render": orden_render(p, reel, a)
    elif o == "revisar": sys.exit(1 if orden_revisar(p, reel) else 0)
    elif o == "todo": orden_render(p, reel, a); sys.exit(1 if orden_revisar(p, reel) else 0)
if __name__ == "__main__": main()
