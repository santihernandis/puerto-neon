#!/bin/bash
# montar.sh <carpeta de planos> <banda.wav> <salida.mp4>: une los planos en el orden del guion y les pone el sonido
D=$(realpath "$1"); W=$(realpath "$2"); SAL=$(realpath -m "$3"); L=$(mktemp); cd "$(dirname "$0")"
node -e "const {PLANOS,ORDEN}=require('./guion');for(const k of ORDEN){const n=Math.round(PLANOS[k].dura*30);for(let i=0;i<n;i++)console.log(\"file '$D/\"+k+'_'+String(i).padStart(4,'0')+\".jpg'\nduration 0.0333333\")}" > "$L"
N=$(grep -c ^file "$L"); FIN=$(node -p "($N/30-.9).toFixed(2)")
ffmpeg -y -loglevel error -r 30 -f concat -safe 0 -i "$L" -i "$W" -vf "settb=1/30,setpts=N,fade=t=in:st=0:d=0.6,fade=t=out:st=$FIN:d=0.9,format=yuv420p" -af "loudnorm=I=-15:TP=-1.5:LRA=11,afade=t=out:st=$FIN:d=0.9" -r 30 -c:v libx264 -preset medium -crf "${CRF:-26}" -c:a aac -b:a 160k -ar 44100 -movflags +faststart -shortest "$SAL"
rm "$L"
