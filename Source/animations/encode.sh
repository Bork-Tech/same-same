# encode.sh <name> <ground: cherry|matcha|split> <poster frame> <clip name>
n=$1; O=out; mkdir -p $O/videos $O/gifs $O/stickers $O/page
case $2 in cherry) L=0xFF9DBB;R=$L;; matcha) L=0x9CC93F;R=$L;; *) L=0x9CC93F;R=0xFF9DBB;; esac
G="color=c=$L:s=720x720:r=30,format=rgb24[l];color=c=$R:s=360x720:r=30,format=rgb24[r];[l][r]overlay=360:0:format=rgb[b];[b][0]overlay=shortest=1:format=rgb"
F="-v error -y -framerate 30 -i frames/full-$n/%04d.png"
ffmpeg $F -filter_complex "$G,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -crf 19 -preset slow -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart -threads 1 $O/videos/$4.mp4
ffmpeg $F -filter_complex "$G,select=eq(n\,$3)" -frames:v 1 -q:v 3 $O/page/$4.jpg
ffmpeg $F -filter_complex "$G,fps=20,scale=480:480:flags=lanczos,split[a][p];[p]palettegen=max_colors=200:stats_mode=full[q];[a][q]paletteuse=dither=bayer:bayer_scale=5" -loop 0 $O/gifs/$4.gif
ffmpeg $F -vf "fps=15,scale=512:512:flags=lanczos,format=yuva420p" -c:v libwebp_anim -q:v 72 -compression_level 3 -loop 0 $O/stickers/$4.webp
