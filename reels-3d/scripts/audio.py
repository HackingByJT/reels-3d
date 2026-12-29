"""Efectos de sonido hechos por código (sin licencias) y mezcla final a -14 LUFS."""
import json, re, subprocess
import numpy as np
SR = 48000
T = lambda d: np.arange(int(d * SR)) / SR
rng = np.random.default_rng(7)
ruido = lambda n: rng.standard_normal(n)
def banda(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4); return np.fft.irfft(X, len(x))
def barrido(x, f0, f1, q=0.5, n=40):
    """filtro pasa-banda que se mueve de f0 a f1"""
    L = len(x) // n + 1; o = np.zeros(len(x) + L); w = np.hanning(2 * L)
    for i in range(-1, n):
        a = max(0, i * L); s = x[a:a + 2 * L]
        if len(s) < 2 * L: s = np.pad(s, (0, 2 * L - len(s)))
        f = f0 * (f1 / f0) ** (max(0, i) / n); y = banda(s, f * (1 - q), f * (1 + q)) * w; e = min(len(o), a + 2 * L); o[a:e] += y[:e - a]
    return o[:len(x)]
seno = lambda f, t, fase=0: np.sin(2 * np.pi * (np.cumsum(np.broadcast_to(f, t.shape)) / SR) + fase)
env = lambda t, a, d: np.minimum(1, t / a) * np.exp(-np.maximum(0, t - a) / d)
def _whoosh(d=0.42): t = T(d); return barrido(ruido(len(t)), 350, 3200) * np.sin(np.pi * np.minimum(1, t / d)) ** 2
def _pop(): t = T(0.12); return seno(420 + 900 * np.exp(-t * 60), t) * env(t, 0.002, 0.028)
def _ding(): t = T(1.1); return sum(seno(f, t) * env(t, 0.002, d) * g for f, d, g in [(1318, .32, 1), (2637, .2, .4), (3951, .1, .2)])
def _golpe(): t = T(0.5); return seno(45 + 95 * np.exp(-t * 28), t) * env(t, 0.002, 0.13) + banda(ruido(len(t)), 60, 1400) * env(t, 0.001, 0.03) * 0.7
def _sello(): t = T(0.35); return seno(70 + 120 * np.exp(-t * 50), t) * env(t, 0.001, 0.07) + banda(ruido(len(t)), 300, 3500) * env(t, 0.001, 0.022)
def _tic(): t = T(0.05); return banda(ruido(len(t)), 1800, 6500) * env(t, 0.0005, 0.006) + seno(2100, t) * env(t, 0.0005, 0.008) * 0.5
def _conteo(d=1.2):
    o = np.zeros(int((d + .1) * SR)); s = _tic(); t = 0.0
    while t < d: i = int(t * SR); o[i:i + len(s)] += s[:len(o) - i] * (0.5 + 0.5 * t / d); t += 0.045 + 0.07 * (t / d) ** 2
    return o
def _brillo(): t = T(1.0); return sum(np.where(t > k * .055, seno(f, t) * np.exp(-np.maximum(0, t - k * .055) / .16), 0) for k, f in enumerate([1568, 1976, 2349, 3136, 3951]))
def _subida(d=1.3): t = T(d); return (barrido(ruido(len(t)), 250, 5000, .4) + seno(110 * 2 ** (t / d * 2), t) * .25) * (t / d) ** 2
def _motor(d=1.8): t = T(d); f = 55 + 60 * np.minimum(1, t / d * 1.3) + 5 * np.sin(t * 40); s = sum(seno(f * k, t) / k for k in range(1, 9)); return banda(np.tanh(s * 1.6) * (0.75 + .25 * np.sign(seno(f / 2, t))) + banda(ruido(len(t)), 80, 900) * .3, 45, 1500) * np.minimum(1, t / .15) * np.minimum(1, (d - t) / .35)
def _pasa(d=1.6): t = T(d); u = (t - d / 2) * 7; f = 135 * (1 - 0.16 * np.tanh(u)); s = sum(seno(f * k, t) / k for k in range(1, 8)); return banda(np.tanh(s) + banda(ruido(len(t)), 200, 2500) * .6, 70, 2600) / (1 + u ** 2 * .5)
def _bocina(): t = T(0.5); return sum(np.tanh(2 * seno(f, t)) for f in (415, 523)) * np.minimum(1, t / .01) * np.minimum(1, (0.5 - t) / .05)
def _freno(d=0.8): t = T(d); return (seno(1900 - 350 * t / d + 60 * np.sin(t * 190), t) * .5 + barrido(ruido(len(t)), 2600, 1700, .12) * 1.4) * np.minimum(1, t / .04) * (1 - t / d)
def _ladrido():
    def g(f0): t = T(0.17); f = f0 * (1 + .7 * np.sin(np.pi * np.minimum(1, t / .13))); s = sum(seno(f * k, t) / k ** .6 for k in range(1, 12)); return banda(np.tanh(s) + ruido(len(t)) * .35, 380, 2300) * np.sin(np.pi * t / .17) ** .6
    return np.concatenate([g(250), np.zeros(int(.11 * SR)), g(230)])
def _loro(): 
    def g(f0, d): t = T(d); s = sum(seno(f0 * (1 + .35 * np.sin(np.pi * t / d) + .05 * np.sin(t * 330)) * k, t) / k ** .5 for k in range(1, 7)); return banda(np.tanh(s) + ruido(len(t)) * .25, 900, 5200) * np.sin(np.pi * t / d) ** .5
    return np.concatenate([g(850, .16), np.zeros(int(.05 * SR)), g(980, .26)])
def _vibra(): t = T(0.95); return banda(np.tanh(3 * seno(158, t)) + .3 * seno(316, t), 90, 1300) * ((t < .38) | (t > .55)) * np.minimum(1, (0.95 - t) / .03)
def _notifica(): t = T(0.6); return seno(880, t) * env(t, .003, .1) + np.where(t > .12, seno(1320, t) * np.exp(-np.maximum(0, t - .12) / .15), 0)
def _pasos(): s = _golpe()[:int(.16 * SR)] * .6 + np.pad(_tic(), (0, int(.16 * SR) - len(_tic()))) * .25; o = np.zeros(int(1.5 * SR)); [o.__setitem__(slice(i, i + len(s)), o[i:i + len(s)] + s) for i in (int(k * .36 * SR) for k in range(4))]; return o
def _puerta(): t = T(0.7); s = seno(260 + 130 * np.sin(t * 9) + 40 * np.sin(t * 57), t); return np.concatenate([banda(np.tanh(s * 3) * (.5 + .5 * np.sign(np.sin(t * 210))), 300, 2200) * np.sin(np.pi * t / .7) * .5, _sello() * .8])
def _latido(): t = T(1.0); return sum(np.where(t > k, seno(48 + 22 * np.exp(-np.maximum(0, t - k) * 30), t) * np.exp(-np.maximum(0, t - k) / .07), 0) * g for k, g in ((0.0, 1), (.24, .75)))
def _error(): t = T(0.42); return np.tanh(2 * seno(np.where(t < .19, 220, 165), t)) * ((t < .17) | (t > .21)) * np.minimum(1, (0.42 - t) / .03)
def _teclado(): o = np.zeros(int(1.0 * SR)); s = _tic(); [o.__setitem__(slice(i, i + len(s)), o[i:i + len(s)] + s * rng.uniform(.5, 1)) for i in (int((k * .085 + rng.uniform(0, .03)) * SR) for k in range(10))]; return o
def _lluvia(d=3.0): t = T(d); return banda(ruido(len(t)), 700, 7000) * np.minimum(1, t / .4) * np.minimum(1, (d - t) / .6)
def _viento(d=2.2): t = T(d); return barrido(ruido(len(t)), 260, 520, .5) * np.sin(np.pi * t / d)
def _bate():
    t = T(0.45); return banda(ruido(len(t)), 900, 6500) * env(t, .0004, .009) * 1.3 + sum(seno(f, t) * env(t, .0005, d) * g for f, d, g in ((1180, .03, .9), (2350, .018, .5), (430, .05, .5)))
def _publico(d=3.2):
    t = T(d); r = lambda lo, hi: banda(ruido(len(t)), lo, hi); v = 1 + .22 * np.sin(t * 2.3) + .12 * np.sin(t * 7.1); return (r(350, 1100) + r(1000, 2600) * .6 + r(2600, 5200) * .22) * v * np.minimum(1, t / .35) * np.minimum(1, (d - t) / 1.1)
def _aplausos(d=2.4):
    o = np.zeros(int(d * SR)); k = int(.03 * SR); u = np.arange(k) / SR
    for _ in range(420): i = int(rng.uniform(0, len(o) - k)); o[i:i + k] += banda(ruido(k), rng.uniform(700, 1300), rng.uniform(2200, 4200)) * np.exp(-u / .006) * rng.uniform(.3, 1)
    t = T(d); return o * np.minimum(1, t / .2) * np.minimum(1, (d - t) / .9)
def _silbato(): t = T(0.55); return (seno(2850 + 130 * np.sign(np.sin(t * 230)), t) + banda(ruido(len(t)), 2200, 4200) * .3) * np.minimum(1, t / .02) * np.minimum(1, (0.55 - t) / .06)
def _flash(): t = T(0.3); return banda(ruido(len(t)), 2500, 9000) * env(t, .0005, .012) + np.where(t > .07, banda(ruido(len(t)), 1500, 6000) * np.exp(-np.maximum(0, t - .07) / .02), 0) * .7
# nombre: (función, volumen de base respecto a la voz)
SFX = dict(bate=(_bate, .5), publico=(_publico, .2), aplausos=(_aplausos, .22), silbato=(_silbato, .16), flash=(_flash, .3), whoosh=(_whoosh, .30), pop=(_pop, .34), ding=(_ding, .26), golpe=(_golpe, .6), sello=(_sello, .55), tic=(_tic, .3), conteo=(_conteo, .22), brillo=(_brillo, .2), subida=(_subida, .25), motor=(_motor, .28), pasa=(_pasa, .34), bocina=(_bocina, .2), freno=(_freno, .2), ladrido=(_ladrido, .32), loro=(_loro, .22), vibra=(_vibra, .3), notifica=(_notifica, .28), pasos=(_pasos, .4), puerta=(_puerta, .25), latido=(_latido, .6), error=(_error, .18), teclado=(_teclado, .25), lluvia=(_lluvia, .12), viento=(_viento, .2))
_c = {}
def sonido(n):
    if n not in _c: a = SFX[n][0](); _c[n] = a / (np.abs(a).max() or 1) * SFX[n][1]
    return _c[n]

def musica(tipo, dur):
    """Cama suave de fondo: acordes lentos + pulso. tipo: 'misterio' | 'alegre'"""
    t = T(dur); o = np.zeros(len(t)); prog = {"misterio": [[110, 164.8, 220, 261.6], [87.3, 130.8, 174.6, 220], [98, 146.8, 196, 246.9], [82.4, 123.5, 164.8, 207.7]], "alegre": [[130.8, 196, 261.6, 329.6], [98, 146.8, 246.9, 293.7], [110, 164.8, 220, 261.6], [87.3, 174.6, 220, 261.6]]}[tipo]; c = 3.2
    for i in range(int(dur / c) + 1):
        q = t - i * c; m = (q > -.6) & (q < c + .6); s = q[m]; e = np.clip((s + .6) / 1.0, 0, 1) * np.clip((c + .6 - s) / 1.0, 0, 1); o[m] += sum(np.sin(2 * np.pi * f * s) + .3 * np.sin(2 * np.pi * f * 2.003 * s) for f in prog[i % 4]) * e * .11
    b = 60 / (84 if tipo == "misterio" else 100); k = _golpe() * .5; h = _tic() * .16
    for i in range(int(dur / b)):
        for s, p in ((k, i * b if i % 2 == 0 else -1), (h, (i + .5) * b)):
            j = int(p * SR)
            if 0 <= j < len(o) - len(s): o[j:j + len(s)] += s
    return o * np.clip(t / 1.0, 0, 1) * np.clip((dur - t) / 1.5, 0, 1)

def cuando(e, donde):
    """'palabra', 'palabra#2' o segundos desde el inicio de la escena -> tiempo global"""
    from voz import norma
    if isinstance(donde, (int, float)): return e["ini"] + donde
    p, _, n = str(donde).partition("#"); r = [w["ini"] for w in e["palabras"] if w["p"] and norma(w["p"]) == norma(p)]
    if len(r) < int(n or 1): raise ValueError(f"Escena '{e['id']}': el efecto apunta a '{donde}', que no se dice ahí")
    return r[int(n or 1) - 1]

def mezclar(proy, reel, cfg, salida):
    b = proy / "build"; L = json.loads((b / "linea_tiempo.json").read_text()); n = int(L["dur"] * SR); voz = np.fromfile(b / "voz.f32", np.float32); voz = np.pad(voz, (0, max(0, n - len(voz))))[:n].astype(float); fx = np.zeros(n)
    def pon(nom, t, vol=1.0): s = sonido(nom) * vol; i = max(0, int(t * SR)); s = s[:max(0, n - i)]; fx[i:i + len(s)] += s
    for e, d in zip(L["escenas"], reel["escenas"]):
        if e["transicion"] == "barrido" and e["ini"] > 0: pon("whoosh", e["ini"] - .22)
        for s in d.get("sfx", []): pon(s[0], cuando(e, s[1] if len(s) > 1 else 0), s[2] if len(s) > 2 else 1.0)
    if L["cierre"]: pon("whoosh", L["cierre"]["ini"] - .1, .7); pon("ding", L["cierre"]["ini"] + .25, .8)
    k = int(.03 * SR); nivel = np.sqrt(np.convolve(np.pad(voz ** 2, (0, 0))[::48], np.ones(k // 48 * 5) / (k // 48 * 5), "same")); duck = np.interp(np.arange(n), np.arange(len(nivel)) * 48, 1 - .42 * np.clip(nivel / .08, 0, 1)); x = voz + fx * duck
    tipo = reel.get("musica", cfg.get("musica", "no"))
    if tipo not in ("no", None, False): x += musica(tipo, n / SR) * .16 * (duck ** 1.5)
    x = np.tanh(x * .9); r = x.astype(np.float32).tobytes(); base = ["ffmpeg", "-y", "-hide_banner", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-"]; m = subprocess.run(base + ["-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], input=r, capture_output=True).stderr.decode(); J = json.loads(m[m.rindex("{"):m.rindex("}") + 1])
    af = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={J['input_i']}:measured_TP={J['input_tp']}:measured_LRA={J['input_lra']}:measured_thresh={J['input_thresh']}:offset={J['target_offset']}:linear=true,aresample=48000" if "inf" not in J["input_i"] else "anull"
    subprocess.run(base + ["-v", "error", "-af", af, "-ac", "2", "-c:a", "aac", "-b:a", "192k", str(salida)], input=r, check=True)
