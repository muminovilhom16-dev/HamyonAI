# Hamroh — Damas aksiyasi (whiteboard rolik, 9:16, 32 s)

Doskada marker bilan chizilgan reklama roligi: o'zbekcha ayol diktor (Microsoft Madina), har bir chiziqning marker
ovozi, magnit, whoosh va marimba musiqasi. Uslub: Lemo-Opuscar "Whiteboard Explainer" (engine `engine/wb.js`, 1080×1920 ga moslangan).

## Qayta yaratish

Lemo-Opuscar kutubxonasi kerak (`LIB`, odatda `~/lemo-opuscar`, `setup.sh deps` bilan o'rnatilgan) va `pip install edge-tts`.

```bash
LIB=~/lemo-opuscar; P=$(pwd)/marketing/hamroh-damas
python3 $P/tts.py                                   # ovoz: voices/*.wav (speech.platform.bing.com ochiq bo'lishi kerak)
cd $LIB && node core/render/events.mjs $P --size 1080x1920
LIB=$LIB $LIB/.venv/bin/python $P/mix.py            # mix.wav
node core/render/video.mjs $P --size 1080x1920 --fps 30 --workers 4 --out $P/out/video.mp4
ffmpeg -y -i $P/out/video.mp4 -i $P/mix.wav -filter_complex "[1:a]loudnorm=I=-14:TP=-1.5:LRA=11[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart $P/hamroh-damas-9x16.mp4
```

- Matn va ovoz: `lines.json` (diktor) va `film.js` (doskadagi yozuvlar, `VO` — har qator boshlanish vaqti).
- Tekshirish uchun kadrlar: `node core/render/still.mjs $P 2.9 8.9 14.6 --size 1080x1920`.
- Ssenariy va kompozitsiya: `TREATMENT.md`.
