"""Uzbek voice-over (Microsoft uz-UZ-MadinaNeural via edge-tts) → voices/<id>.wav (48 kHz mono, trimmed) + dur.json.
   python3 tts.py [--rate +6%]"""
import asyncio, json, os, subprocess, sys
import certifi
ca = os.environ.get('SSL_CERT_FILE') or ('/root/.ccr/ca-bundle.crt' if os.path.exists('/root/.ccr/ca-bundle.crt') else None)
if ca: certifi.where = lambda: ca
import edge_tts
HERE = os.path.dirname(os.path.abspath(__file__)); V = os.path.join(HERE, 'voices')
rate = sys.argv[sys.argv.index('--rate') + 1] if '--rate' in sys.argv else '+6%'
lines = json.load(open(os.path.join(HERE, 'lines.json'))); dur = {}
for L in lines:
    mp3 = os.path.join(V, L['id'] + '.mp3'); wav = os.path.join(V, L['id'] + '.wav')
    asyncio.run(edge_tts.Communicate(L.get('say', L['text']), L.get('voice', 'uz-UZ-MadinaNeural'), rate=L.get('rate', rate),
                                     proxy=os.environ.get('HTTPS_PROXY')).save(mp3))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', mp3, '-af',
                    'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse',
                    '-ar', '48000', '-ac', '1', wav], check=True)
    os.remove(mp3)
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav], capture_output=True, text=True).stdout)
    dur[L['id']] = round(d, 3); print(f"{L['id']} {d:5.2f}s  {L['text']}")
json.dump(dur, open(os.path.join(V, 'dur.json'), 'w'), indent=1)
print('total', round(sum(dur.values()), 2))
