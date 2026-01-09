#!/bin/sh
# FFmpeg HLS Transcoding Script
# Converts uploaded videos to HLS format with adaptive bitrates

INPUT_FILE="$1"
OUTPUT_DIR="$2"
POST_ID="$3"

if [ -z "$INPUT_FILE" ] || [ -z "$OUTPUT_DIR" ] || [ -z "$POST_ID" ]; then
    echo "Usage: transcode.sh <input_file> <output_dir> <post_id>"
    exit 1
fi

# Create output directory structure
mkdir -p "${OUTPUT_DIR}/${POST_ID}/v0"  # 480p
mkdir -p "${OUTPUT_DIR}/${POST_ID}/v1"  # 720p
mkdir -p "${OUTPUT_DIR}/${POST_ID}/v2"  # 1080p

# Video encoding settings
VIDEO_CODEC="libx264"
AUDIO_CODEC="aac"
PRESET="medium"
CRF="23"

# Transcode to 480p (v0)
ffmpeg -i "$INPUT_FILE" \
    -c:v $VIDEO_CODEC -preset $PRESET -crf $CRF \
    -vf "scale=854:480" \
    -c:a $AUDIO_CODEC -b:a 128k \
    -f hls -hls_time 6 -hls_list_size 0 \
    -hls_segment_filename "${OUTPUT_DIR}/${POST_ID}/v0/segment_%03d.ts" \
    "${OUTPUT_DIR}/${POST_ID}/v0/playlist.m3u8" \
    -y

# Transcode to 720p (v1)
ffmpeg -i "$INPUT_FILE" \
    -c:v $VIDEO_CODEC -preset $PRESET -crf $CRF \
    -vf "scale=1280:720" \
    -c:a $AUDIO_CODEC -b:a 192k \
    -f hls -hls_time 6 -hls_list_size 0 \
    -hls_segment_filename "${OUTPUT_DIR}/${POST_ID}/v1/segment_%03d.ts" \
    "${OUTPUT_DIR}/${POST_ID}/v1/playlist.m3u8" \
    -y

# Transcode to 1080p (v2)
ffmpeg -i "$INPUT_FILE" \
    -c:v $VIDEO_CODEC -preset $PRESET -crf $CRF \
    -vf "scale=1920:1080" \
    -c:a $AUDIO_CODEC -b:a 256k \
    -f hls -hls_time 6 -hls_list_size 0 \
    -hls_segment_filename "${OUTPUT_DIR}/${POST_ID}/v2/segment_%03d.ts" \
    "${OUTPUT_DIR}/${POST_ID}/v2/playlist.m3u8" \
    -y

# Create master playlist
cat > "${OUTPUT_DIR}/${POST_ID}/master.m3u8" << EOF
#EXTM3U
#EXT-X-VERSION:3
#EXT-X-STREAM-INF:BANDWIDTH=800000,RESOLUTION=854x480
v0/playlist.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=1400000,RESOLUTION=1280x720
v1/playlist.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=2800000,RESOLUTION=1920x1080
v2/playlist.m3u8
EOF

echo "Transcoding complete: ${OUTPUT_DIR}/${POST_ID}/"

