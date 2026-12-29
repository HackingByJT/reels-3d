"""Voz en off + tiempo exacto de cada palabra. Motores: edge (acentos), piper (sin internet), propia (grabación), muda (borrador)."""
import asyncio, difflib, hashlib, json, os, re, ssl, subprocess, sys, unicodedata, urllib.request, warnings
from pathlib import Path
import numpy as np
warnings.filterwarnings("ignore")
SR = 48000
HOGAR = Path(os.environ.get("REELS_HOME", Path.home() / ".reels-3d"))
# acento -> (voz edge hombre, voz edge mujer, voz piper de respaldo)
ACENTOS = {
    "dominicano": ("es-DO-EmilioNeural", "es-DO-RamonaNeural", "es_MX-ald-medium"), "mexicano": ("es-MX-JorgeNeural", "es-MX-DaliaNeural", "es_MX-ald-medium"),
    "colombiano": ("es-CO-GonzaloNeural", "es-CO-SalomeNeural", "es_MX-ald-medium"), "neutro": ("es-US-AlonsoNeural", "es-US-PalomaNeural", "es_MX-ald-medium"),
    "argentino": ("es-AR-TomasNeural", "es-AR-ElenaNeural", "es_AR-daniela-high"), "español": ("es-ES-AlvaroNeural", "es-ES-ElviraNeural", "es_ES-davefx-medium"),
    "puertorriqueño": ("es-PR-VictorNeural", "es-PR-KarinaNeural", "es_MX-ald-medium"), "venezolano": ("es-VE-SebastianNeural", "es-VE-PaolaNeural", "es_MX-ald-medium"),
    "chileno": ("es-CL-LorenzoNeural", "es-CL-CatalinaNeural", "es_MX-ald-medium"), "peruano": ("es-PE-AlexNeural", "es-PE-CamilaNeural", "es_MX-ald-medium"),
    "cubano": ("es-CU-ManuelNeural", "es-CU-BelkysNeural", "es_MX-ald-medium"),
}
class SinVoz(Exception): pass
norma = lambda s: re.sub(r"[^a-z0-9%]", "", "".join(c for c in unicodedata.normalize("NFD", s.lower()) if not unicodedata.combining(c)))

def decodifica(ruta):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(ruta), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True)
    if r.returncode: raise SinVoz("ffmpeg no pudo leer " + str(ruta) + ": " + r.stderr.decode()[-200:])
    return np.frombuffer(r.stdout, np.float32).copy()
def recorta(a, umbral=0.006, margen=0.05):
    v = np.where(np.abs(a) > umbral)[0]
    if not len(v): return a, 0.0
    i, j = max(0, v[0] - int(margen * SR)), min(len(a), v[-1] + int((margen + 0.05) * SR)); return a[i:j], i / SR

def alinear(palabras, marcas):
    """Reparte las marcas [(texto, ini, fin)] del motor de voz sobre las palabras que se ven en pantalla."""
    A = [(c, i) for i, p in enumerate(palabras) for c in norma(p)]; B = [(c, i) for i, m in enumerate(marcas) for c in norma(m[0])]
    ini, fin = [None] * len(palabras), [None] * len(palabras)
    for a, b, n in difflib.SequenceMatcher(None, [c for c, _ in A], [c for c, _ in B], autojunk=False).get_matching_blocks():
        for k in range(n):
            p, m = A[a + k][1], marcas[B[b + k][1]]
            ini[p] = m[1] if ini[p] is None else min(ini[p], m[1]); fin[p] = m[2] if fin[p] is None else max(fin[p], m[2])
    con = [i for i, v in enumerate(ini) if v is not None]; T1 = max((m[2] for m in marcas), default=len(palabras) * 0.35)
    for i in range(len(palabras)):  # las que no casaron (números, apodos) se interpolan
        if ini[i] is None:
            a, b = max([c for c in con if c < i], default=None), min([c for c in con if c > i], default=None); t0 = fin[a] if a is not None else 0.0; t1 = ini[b] if b is not None else T1; ia, ib = a if a is not None else -1, b if b is not None else len(palabras)
            paso = max(0.05, (t1 - t0) / max(1, ib - ia - 1)); ini[i] = t0 + (i - ia - 1) * paso; fin[i] = ini[i] + paso
    return [(p, ini[i], max(fin[i], ini[i] + 0.05)) for i, p in enumerate(palabras)]
def reparte(texto, dur, peso=lambda w: max(1.5, len(norma(w)))):
    ws = texto.split(); ps = [peso(w) for w in ws]; pausa = [3.5 if re.search(r"[.!?…:]\W*$", w) else 1.8 if re.search(r"[,;]\W*$", w) else 0 for w in ws]; pausa[-1] = 0
    u = dur / (sum(ps) + sum(pausa)); t, r = 0.0, []
    for w, p, q in zip(ws, ps, pausa): r.append((w, t, t + p * u)); t += (p + q) * u
    return r

# ---------------- motores: cada uno devuelve (audio, marcas) ----------------
def edge(texto, v):
    import edge_tts, edge_tts.communicate as ec
    ca = os.environ.get("SSL_CERT_FILE") or os.environ.get("REQUESTS_CA_BUNDLE")
    if ca and Path(ca).exists() and isinstance(getattr(ec, "_SSL_CTX", getattr(ec, "SSL_CTX", None)), ssl.SSLContext):  # redes con proxy: se confía además en su certificado
        (getattr(ec, "_SSL_CTX", None) or ec.SSL_CTX).load_verify_locations(ca)
    async def corre():
        c = edge_tts.Communicate(texto, v["id"], rate=f"{int(v.get('velocidad', 8)):+d}%", pitch=f"{int(v.get('tono', 0)):+d}Hz", boundary="WordBoundary", proxy=os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")); b, m = b"", []
        async for k in c.stream():
            if k["type"] == "audio": b += k["data"]
            else: m.append((k["text"], k["offset"] / 1e7, (k["offset"] + k["duration"]) / 1e7))
        return b, m
    for i in range(3):
        try: b, m = asyncio.run(asyncio.wait_for(corre(), 45)); break
        except Exception as e:
            if i == 2: raise SinVoz(f"edge: {type(e).__name__}: {str(e)[:160]}")
    f = HOGAR / f"tmp{os.getpid()}.mp3"; f.write_bytes(b); a = decodifica(f); f.unlink(); return a, m
def muestra(voz, salida):
    try: a, _ = edge("¿Sabías que tu perro no odia los motores? Te lo explico en un minuto.", {"id": voz})
    except SinVoz as e: print(f"ERROR: {e}"); sys.exit(1)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-b:a", "64k", str(salida)], input=a.tobytes(), check=True)
INCLUIDA = "es_MX-ald-medium"  # viene en la skill: siempre hay voz, aunque la red esté cerrada
def baja_piper(n):
    if n == INCLUIDA: return Path(__file__).resolve().parent.parent / "voces" / f"{n}.onnx"
    d = HOGAR / "voces"; d.mkdir(parents=True, exist_ok=True); f = d / f"{n}.onnx"
    if f.exists() and (d / f"{n}.onnx.json").exists(): return f
    loc, nom, cal = n.split("-"); base = f"https://huggingface.co/rhasspy/piper-voices/resolve/main/{loc[:2]}/{loc}/{nom}/{cal}/{n}.onnx"
    try:
        for suf in (".json", ""):
            print(f"  bajando voz {n}{suf or ' (60-115 MB, una sola vez)'}"); t = d / f"{n}.tmp"; ctx = ssl.create_default_context(cafile=os.environ.get("SSL_CERT_FILE"))
            with urllib.request.urlopen(base + suf, timeout=60, context=ctx) as r, open(t, "wb") as o:
                while (c := r.read(1 << 20)): o.write(c)
            t.rename(d / f"{n}.onnx{suf}")
    except Exception as e: print(f"  no se pudo bajar {n} ({str(e)[:80]}); uso la voz incluida (hombre, México)"); return baja_piper(INCLUIDA)
    return f
_pip = {}
def piper(texto, v):
    try: from piper_tts import PiperVoice, SynthesisConfig
    except ImportError:
        try: from piper import PiperVoice, SynthesisConfig
        except ImportError: raise SinVoz("piper: la voz de respaldo no está instalada para esta versión de Python")
    n = v.get("piper") or (v["id"] if "_" in v["id"] else ACENTOS.get(v.get("acento"), ACENTOS["neutro"])[2])
    if n not in _pip: _pip[n] = PiperVoice.load(str(baja_piper(n)))
    pv = _pip[n]; ch = list(pv.synthesize(texto, SynthesisConfig(length_scale=1 / (1 + v.get("velocidad", 8) / 100)))); f = HOGAR / f"tmp{os.getpid()}.f32"
    np.concatenate([c.audio_float_array for c in ch]).astype(np.float32).tofile(f); r = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(ch[0].sample_rate), "-ac", "1", "-i", str(f), "-ar", str(SR), "-f", "f32le", "-"], capture_output=True); f.unlink()
    a, _ = recorta(np.frombuffer(r.stdout, np.float32).copy()); fon = lambda w: max(1.5, sum(len(s) for s in pv.phonemize(w))); return a, [(w, i + 0.05, j + 0.05) for w, i, j in reparte(texto, len(a) / SR - 0.15, fon)]
def muda(texto, v):
    d = sum(max(1.5, len(norma(w))) for w in texto.split()) * 0.068 + 0.3 * len(re.findall(r"[.!?…:,]", texto)); return np.zeros(int(d * SR), np.float32), reparte(texto, d)
MOTORES = {"edge": edge, "piper": piper, "muda": muda}

def propia(archivo, escenas):
    """Una sola grabación de todo el guion: se transcribe para saber cuándo se dice cada palabra."""
    try: from faster_whisper import WhisperModel
    except ImportError:
        print("  instalando transcriptor (una sola vez)..."); subprocess.run([sys.executable, "-m", "pip", "install", "-q", "--target", str(HOGAR / "py{}.{}".format(*sys.version_info)), "faster-whisper"], check=True); from faster_whisper import WhisperModel
    a, _ = recorta(decodifica(archivo)); a16 = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-ar", "16000", "-f", "f32le", "-"], input=a.tobytes(), capture_output=True, check=True).stdout, np.float32)
    ws = [e["texto"].split() for e in escenas]; seg, _ = WhisperModel("small", device="cpu", compute_type="int8").transcribe(a16, language="es", word_timestamps=True, initial_prompt=" ".join(sum(ws, []))[:800])
    m = [(w.word.strip(), w.start, w.end) for s in seg for w in s.words]; pal = alinear(sum(ws, []), m); parecido = difflib.SequenceMatcher(None, "".join(map(norma, sum(ws, []))), "".join(norma(x[0]) for x in m), autojunk=False).ratio()
    if parecido < 0.75: print(f"  AVISO: la grabación solo se parece {parecido:.0%} al guion; revisa que digan lo mismo")
    return a, pal, [len(w) for w in ws]

def generar(proy, reel, cfg, motor=None):
    v = {"acento": cfg.get("acento"), **cfg["voz"], **(reel.get("voz") or {})}; motor = motor or v.get("motor", "edge"); b = proy / "build"; (b / "voz").mkdir(parents=True, exist_ok=True); L, pista, t, usado = [], [], 0.12, motor
    E = reel["escenas"]; res = lambda e: {norma(x) for r in e.get("resaltar", []) for x in r.split()}
    if motor == "propia":
        arch = next((p for p in [proy / v.get("archivo", "voz.mp3"), *proy.glob("voz.*")] if p.exists() and p.suffix != ".json"), None)
        if not arch: raise SinVoz("motor 'propia': pon tu grabación como voz.mp3 (o .m4a/.wav) dentro del proyecto")
        a, pal, ns = propia(arch, E); k = 0; T = len(a) / SR
        for i, (e, n) in enumerate(zip(E, ns)):
            p = pal[k:k + n]; k += n; ini = 0.0 if i == 0 else L[-1]["fin"]; fin = T + 0.35 if k >= len(pal) else (p[-1][2] + pal[k][1]) / 2
            L.append(dict(id=e["id"], ini=ini, fin=fin, transicion=e.get("transicion", "fundido"), palabras=[dict(p=w, ini=x, fin=y, resaltar=norma(w) in res(e)) for w, x, y in p]))
        audio, finvoz = a, L[-1]["fin"]
    else:
        for i, e in enumerate(E):
            decir = e.get("decir") or e["texto"]; intento = [motor] + (["piper"] if motor == "edge" else []); err = []
            for m in intento:
                clave = hashlib.sha1(json.dumps([m, decir, v, 3], sort_keys=True).encode()).hexdigest()[:16]; fa, fj = b / "voz" / f"{clave}.f32", b / "voz" / f"{clave}.json"
                try:
                    if fa.exists() and fj.exists(): a, mar = np.fromfile(fa, np.float32), json.loads(fj.read_text())
                    else:
                        a, mar = MOTORES[m](decir, v)
                        if m == "edge": a, q = recorta(a); mar = [(w, max(0, x - q), max(0.02, y - q)) for w, x, y in mar]
                        a.tofile(fa); fj.write_text(json.dumps(mar))
                    if m != motor: print(f"  AVISO: '{motor}' no respondió ({'; '.join(err)}). Uso la voz de respaldo '{m}': NO será el acento ni la voz elegidos."); return generar(proy, reel, cfg, m)
                    break
                except SinVoz as x: err.append(str(x))
            else: raise SinVoz("No hay voz disponible. " + " | ".join(err) + "\nMira referencias/voces.md")
            ws = e["texto"].split(); d = decir.split(); pal = alinear(ws, mar) if len(ws) != len(d) or ws == d else [(w, x, y) for w, (_, x, y) in zip(ws, alinear(d, mar))]
            pico = np.abs(a).max() if len(a) else 0; rms = np.sqrt(np.mean(a[np.abs(a) > 0.02] ** 2)) if (np.abs(a) > 0.02).any() else 1
            if pico: a = a * min(0.12 / rms, 0.95 / pico)
            ini = 0.0 if i == 0 else L[-1]["fin"]; pausa = float(e.get("pausa", 0.12)); pista.append((t, a)); fin = t + len(a) / SR + pausa
            L.append(dict(id=e["id"], ini=ini, fin=fin, transicion=e.get("transicion", "fundido"), palabras=[dict(p=w, ini=t + x, fin=t + y, resaltar=norma(w) in res(e)) for w, x, y in pal])); t = fin
        finvoz = t; audio = np.zeros(int((t + 0.1) * SR), np.float32)
        for q, a in pista: i = int(q * SR); audio[i:i + len(a)] += a[:len(audio) - i]
    cierre = {"ini": finvoz + 0.25} if cfg.get("canal") and reel.get("cierre", True) else None; dur = finvoz + (2.4 if cierre else 0.5)
    for e in L:
        e["ini"], e["fin"] = round(e["ini"], 3), round(e["fin"], 3)
        for w in e["palabras"]: w["ini"], w["fin"] = round(w["ini"], 3), round(w["fin"], 3)
    if cierre: L[-1]["fin"] = round(finvoz + 0.3, 3)
    linea = dict(estilo=reel.get("estilo", "3d"), dur=round(dur, 3), finVoz=round(finvoz, 3), cierre=cierre, motor=usado, voz=v["id"], escenas=L); (b / "linea_tiempo.json").write_text(json.dumps(linea, ensure_ascii=False, indent=1), "utf-8"); audio.astype(np.float32).tofile(b / "voz.f32"); return linea

if __name__ == "__main__" and "--probar" in sys.argv:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    try: edge("Hola", {"id": "es-DO-EmilioNeural"}); print("  ✔ voces con acento (dominicano, mexicano, colombiano...)")
    except SinVoz as e:
        print(f"  ! voces con acento no disponibles en esta red ({str(e)[:110]})")
        try: import piper as _; print("  ✔ se usará la voz de respaldo incluida (hombre, México). Para tener acentos: referencias/voces.md")
        except ImportError: print("  ! tampoco hay voz de respaldo: revisa tu internet")
