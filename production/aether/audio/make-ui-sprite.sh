#!/usr/bin/env sh
# Synthesises the AETHER interface sound sprite (no samples). One file, five cues:
#   tick   [   0,  60]  hover on controls
#   select [ 200, 200]  choosing a zone / light study
#   whoosh [ 500, 700]  scene cuts
#   swell  [1400,1900]  the light turning to night
#   lights [3500,1300]  the demonstration request is composed
# Offsets are in ms and mirrored in src/lib/sound.ts.
set -e
OUT=public/assets/aether/audio
R=48000
ffmpeg -y -hide_banner -loglevel error \
  -f lavfi -i "sine=f=2600:d=0.2:r=$R" \
  -f lavfi -i "sine=f=880:d=0.3:r=$R" \
  -f lavfi -i "sine=f=1320:d=0.3:r=$R" \
  -f lavfi -i "anoisesrc=d=0.9:c=pink:r=$R:a=0.6:s=3" \
  -f lavfi -i "sine=f=196:d=2.1:r=$R" \
  -f lavfi -i "sine=f=294:d=2.1:r=$R" \
  -f lavfi -i "sine=f=784:d=1.5:r=$R" \
  -f lavfi -i "sine=f=1175:d=1.5:r=$R" \
  -filter_complex "\
[0]volume=0.5,afade=t=out:st=0.008:d=0.05,apad=whole_dur=0.2[tick];\
[1][2]amix=inputs=2:normalize=0,volume=0.45,afade=t=in:d=0.005,afade=t=out:st=0.02:d=0.18,apad=whole_dur=0.3[select];\
[3]bandpass=f=1400:w=1800,volume=0.9,afade=t=in:d=0.28,afade=t=out:st=0.3:d=0.4,apad=whole_dur=0.9[whoosh];\
[4][5]amix=inputs=2:normalize=0,lowpass=f=900,volume=0.5,afade=t=in:d=0.9,afade=t=out:st=0.9:d=1.0,apad=whole_dur=2.1[swell];\
[6][7]amix=inputs=2:normalize=0,volume=0.35,afade=t=in:d=0.02,afade=t=out:st=0.04:d=1.2,apad=whole_dur=1.5[lights];\
[tick][select][whoosh][swell][lights]concat=n=5:v=0:a=1,loudnorm=I=-24:TP=-3:LRA=7,aformat=channel_layouts=mono[out]" \
  -map "[out]" -ar $R -c:a libopus -b:a 32k "$OUT/ui-sprite.webm"
ffmpeg -y -hide_banner -loglevel error -i "$OUT/ui-sprite.webm" -c:a libmp3lame -b:a 48k "$OUT/ui-sprite.mp3"
ls -l "$OUT"/ui-sprite.*
