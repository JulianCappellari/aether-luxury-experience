#!/usr/bin/env sh
# Synthesises the AETHER lake ambience from noise and sine sources (no samples).
# 48 s loop; LFO periods of 12 s, 4 s and 24 s give whole cycles (4, 12 and 2 per loop) so the loop closes cleanly.
set -e
OUT=public/assets/aether/audio
ffmpeg -y -hide_banner -loglevel error \
  -f lavfi -i "anoisesrc=d=48:c=brown:r=48000:a=0.7:s=7" \
  -f lavfi -i "anoisesrc=d=48:c=pink:r=48000:a=0.35:s=11" \
  -f lavfi -i "sine=f=110:d=48:r=48000" \
  -f lavfi -i "sine=f=164.81:d=48:r=48000" \
  -f lavfi -i "sine=f=277.18:d=48:r=48000" \
  -filter_complex "[0]lowpass=f=420,volume='0.45+0.55*0.5*(1+sin(2*PI*t/12))':eval=frame[wind];[1]bandpass=f=900:w=700,volume='0.45*(0.15+0.85*0.5*(1+sin(2*PI*t/4)))':eval=frame[water];[2][3][4]amix=inputs=3:normalize=0,volume='0.05*(0.6+0.4*0.5*(1+sin(2*PI*t/24)))':eval=frame,lowpass=f=900[pad];[wind][water][pad]amix=inputs=3:normalize=0,highpass=f=35,afade=t=in:d=0.4,afade=t=out:st=47.6:d=0.4,loudnorm=I=-27:TP=-4:LRA=7,aformat=channel_layouts=stereo[out]" \
  -map "[out]" -ar 48000 -c:a libopus -b:a 48k "$OUT/lake-ambience.webm"
ffmpeg -y -hide_banner -loglevel error -i "$OUT/lake-ambience.webm" -c:a libmp3lame -b:a 64k "$OUT/lake-ambience.mp3"
