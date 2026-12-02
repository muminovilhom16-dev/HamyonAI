"""Foley + VO + score → mix.wav for the Hamroh Damas film.
Every stroke on the board makes its own marker sound (shaped by the engine's slow-fast-slow hand speed), magnets clack,
camera moves whoosh; an upbeat marimba/kalimba figure in G major sits well under the voice and ducks under each line.
Run with the library's venv:  $LIB/.venv/bin/python mix.py"""
import sys, os, json, numpy as np, soundfile as sf
LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar')); sys.path.insert(0, LIB)
from core.audio.sfx import SR, bp, lp, hp, add, compress, limit
from core.audio import sampler as S
HERE = os.path.dirname(os.path.abspath(__file__))
ev = json.load(open(os.path.join(HERE, 'events.json'))); E = ev['ev']; DUR = ev['dur']
rng = np.random.default_rng(23)
NS = int((DUR + 1) * SR)
fol, vo, mus = (np.zeros((NS, 2), np.float32) for _ in range(3))
tt = lambda d: np.arange(int(d * SR)) / SR
db = lambda x: 10 ** (x / 20)
def put(buf, x, t, g=1., pan=0.):
    if 0 <= t < DUR: add(buf, np.asarray(x, np.float32), t, g, pan)

# ───────── marker on a glossy board
_band = {}
def band(n, lo, hi):
    k = (lo, hi)
    if k not in _band: _band[k] = bp(rng.standard_normal(SR * 8), lo, hi, 2).astype(np.float32)
    b = _band[k]; i = int(rng.integers(0, len(b) - n - 1)); return b[i:i + n]
def marker(dur, length, kind, pen, z=1.):
    d = max(.03, dur); n = int(d * SR); u = np.linspace(0, 1, n)
    v = 1 - .8 * np.cos(2 * np.pi * u)
    if kind == 'dash': v = np.ones(n) * 1.2
    a = (v / 1.8) ** .8 * np.minimum(1, u * d / .006) * np.minimum(1, (1 - u) * d / .012)
    br = {'black': 1.0, 'red': 1.1, 'blue': .92}.get(pen, 1.)
    x = band(n, 2200 * br, 7500 * br) * (.55 + .45 * v / 1.8) + band(n, 500 * br, 1500 * br) * .45
    x = x + bp((rng.random(n) < .004 * (1 + v)) * rng.standard_normal(n) * .8, 1500, 6000)
    x *= a
    if kind != 'dash' and length > 140 and rng.random() < .25:          # dry-erase squeak
        s0 = rng.uniform(.15, .55) * d; sd = min(d - s0, rng.uniform(.06, .14))
        if sd > .03:
            m = int(sd * SR); ts = np.arange(m) / SR; f = rng.uniform(1500, 2600) * br * (1 + .03 * np.sin(2 * np.pi * rng.uniform(7, 13) * ts))
            sq = (np.sin(2 * np.pi * np.cumsum(f) / SR) + .3 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * ts / sd) ** 1.5 * .3
            i0 = int(s0 * SR); x[i0:i0 + m] += sq[:len(x) - i0]
    k = int(.004 * SR); x[:k] += bp(rng.standard_normal(k), 2500, 6500) * np.linspace(1, 0, k) * 1.4
    return x * .32 * min(1.3, z ** .5)
def tap(z=1.):
    n = int(.03 * SR); return bp(rng.standard_normal(n), 1800, 6000) * np.exp(-tt(.03) / .004) * .36 * min(1.3, z ** .5)
def ring(fs, taus, amps, d):
    x = np.zeros(int(d * SR)); t = tt(d)
    for f, ta, am in zip(fs, taus, amps): x += np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * np.exp(-t / ta) * am
    return x
def magnet(big=0):
    d = .5; x = np.zeros(int(d * SR)); k = int(.005 * SR)
    x[:k] += bp(rng.standard_normal(k), 2000, 9000) * np.linspace(1, 0, k) * 1.5
    x += ring([830, 1370, 2210, 3120], [.07, .05, .035, .02], [.35, .25, .15, .08], d)
    x += ring([140 + 30 * big], [.09 + .06 * big], [.9 + .6 * big], d) * .9
    return x * (.55 + .35 * big)
def whoosh(d, v=1.):
    n = int(d * SR); t = tt(d); f = np.linspace(400, 2600, n)
    x = bp(rng.standard_normal(n), 300, 2400) * np.sin(np.pi * t / d) ** 2 + bp(rng.standard_normal(n), 2000, 6000) * np.sin(np.pi * t / d) ** 4 * .3
    return x * .4 * v

for e in E:
    ty, t, pan, z = e['type'], e['t'], e.get('pan', 0), e.get('z', 1)
    if ty in ('stroke', 'write', 'dash'): put(fol, marker(e['dur'], e['len'], ty, e.get('pen'), z), t, .8 if ty == 'write' else 1., pan)
    elif ty == 'tap': put(fol, tap(z), t, 1, pan)
    elif ty == 'magnet': put(fol, magnet(e.get('big', 0)), t, 1.2, 0); put(fol, whoosh(.35, .4), t - .38, 1, 0)
    elif ty == 'whoosh': put(fol, whoosh(e['d'], e['v']), t, 1, 0)
# pens flying in after a gap
by_pen = {}
for e in E:
    if e['type'] in ('stroke', 'write', 'dash', 'tap'): by_pen.setdefault(e['pen'], []).append(e)
for pen, L in by_pen.items():
    L.sort(key=lambda e: e['t']); put(fol, whoosh(.4, .35), L[0]['t'] - .4, 1, .4)
    for a, b in zip(L, L[1:]):
        if b['t'] - (a['t'] + a['dur']) > .75: put(fol, whoosh(.4, .3), b['t'] - .4, 1, .4)

# ───────── VO
dur = json.load(open(os.path.join(HERE, 'voices/dur.json')))
vo_t = {e['id']: e['t'] for e in E if e['type'] == 'vo'}
vm = np.zeros(NS, np.float32)
for i, t in vo_t.items():
    y, sr = sf.read(os.path.join(HERE, 'voices', i + '.wav')); assert sr == SR
    a = int(t * SR); vm[a:a + len(y)] += y[:NS - a]
vm = hp(vm, 75); vm = compress(vm / (np.abs(vm).max() + 1e-9) * .8, thr=.2, ratio=3.0, att=.004, rel=.1)
vo[:, 0] = vm; vo[:, 1] = vm
vo = vo * .88 + S.room(vo, size=.18, mix=.1) * .12

# ───────── score: bright marimba + kalimba, G major, 112 bpm, I–V–vi–IV; stops for the end card hit
BPM = 112; BT = 60 / BPM
def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def marimba(m, d=.6, v=1.):
    f = mtof(m); t = tt(d)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t / .22) + .35 * np.sin(2 * np.pi * f * 3.98 * t) * np.exp(-t / .03) + .12 * np.sin(2 * np.pi * f * 9.9 * t) * np.exp(-t / .012)) * np.minimum(1, t / .002) * v
def kalimba(m, d=1.0, v=1.):
    f = mtof(m); t = tt(d)
    return (np.sin(2 * np.pi * f * t) + .22 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / .05)) * np.exp(-t / .45) * np.minimum(1, t / .003) * v
def bass(m, d, v=1.):
    f = mtof(m); t = tt(d); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t)) * np.exp(-t / .5) * np.minimum(1, t / .01) * v
def shaker(v=1.):
    n = int(.06 * SR); return bp(rng.standard_normal(n), 5000, 11000) * np.exp(-tt(.06) / .015) * v
chords = [(67, [55, 59, 62, 67]), (62, [50, 54, 57, 62]), (64, [52, 55, 59, 64]), (60, [48, 52, 55, 60])]   # G D Em C (roots, voicing)
arp = [0, 2, 1, 3, 2, 1, 3, 2]
T0, TEND = .1, 28.15
bar = 0; t = T0
while t < TEND:
    root, ch = chords[bar % 4]
    for k in range(8):                                        # eighth-note marimba arpeggio
        tk = t + k * BT / 2
        if tk >= TEND: break
        put(mus, marimba(ch[arp[k]] + 12, .5, .55 if k % 2 == 0 else .4), tk, 1, (-.3 if k % 2 else .3))
        put(mus, shaker(.35 if k % 2 else .2), tk, 1, .5)
    put(mus, bass(root - 24, BT * 4, .9), t, 1, 0)
    put(mus, bass(root - 24, BT * 2, .6), t + BT * 2.5, 1, 0)
    if bar % 2 == 1: put(mus, kalimba(ch[3] + 12, 1.2, .45), t + BT * 3, 1, -.2)
    bar += 1; t += BT * 4
# end card: a bright resolving G chord + bell sparkle at "Shoshiling!"
for i, m in enumerate([67, 71, 74, 79, 83]):
    put(mus, kalimba(m, 2.5, .5), 29.15 + i * .06, 1, -.4 + i * .2)
    put(mus, marimba(m, 1.5, .5), 29.15 + i * .06, 1, .4 - i * .2)
put(mus, bass(31, 2.5, 1.0), 29.15, 1, 0)
mus = S.room(mus, size=.3, mix=.18)
# duck under the voice
env = np.convolve(np.abs(vm), np.ones(int(.05 * SR)) / int(.05 * SR), 'same'); on = (env > .02).astype(np.float32)
att, rel = int(.06 * SR), int(.35 * SR); g = 0.; dk = np.zeros(NS, np.float32)
for j in range(0, NS, 240):
    tgt = on[j]; g += (tgt - g) * (240 / att if tgt > g else 240 / rel); dk[j:j + 240] = g
mus = mus * (1 - (1 - db(-8)) * dk)[:, None]
f = int(.8 * SR); e = int(DUR * SR); mus[e - f:e] *= np.linspace(1, 0, f)[:, None]

def rms(x): m = np.abs(x).max(1) > 1e-4; return float(np.sqrt(np.mean(x[m] ** 2)))
vr, mr, fr = rms(vo), rms(mus), rms(fol)
mix = vo + mus * (vr / mr) * db(-9) + fol * (vr / fr) * db(-12)
mix = np.stack([limit(mix[:, c], .95) for c in range(2)], 1)
sf.write(os.path.join(HERE, 'mix.wav'), mix[:int(DUR * SR)].astype(np.float32), SR)
print('mix.wav', DUR, 's · rms vo/music/foley', *(round(20 * np.log10(x), 1) for x in (vr, mr, fr)))
