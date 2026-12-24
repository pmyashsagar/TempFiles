#!/bin/sh
# Installs the realistic voices.  sh pipeline/voice/setup.sh [design] [clone]     (ready-made voices always; "design" for quote characters, "clone" for narrator-*)
# Free, no key. About 6 GB of packages, 5 GB of files per model. Exit code is not 0 when anything is missing: then use the fallback in RUNBOOK_CREATE (VOICE).
set -e
R=${MODELS:-/root/voices}; mkdir -p "$R"; cd "$R"
export HF_HUB_DISABLE_XET=1 HF_HUB_DISABLE_TELEMETRY=1      # hosts: huggingface.co, us.aws.cdn.hf.co, pypi.org
[ -x venv/bin/python ] || python3.12 -m venv venv
venv/bin/pip install -q torch==2.16.0 torchaudio==2.11.1 qwen-tts==0.1.1 transformers==4.57.3 librosa==1.0.1 numpy==2.5.5 soundfile==0.14.0
cat > get.py <<'E'
import sys; from huggingface_hub import snapshot_download
for r in sys.argv[1:]: snapshot_download(r, local_dir=r.split('/')[1], allow_patterns=['*.json', '*.txt', '*.safetensors'])
E
Q=Qwen/Qwen3-TTS-12Hz-1.7B; M="facebook/wav2vec2-base-960h $Q-CustomVoice"
for a in "$@"; do case $a in design) M="$M $Q-VoiceDesign";; clone) M="$M $Q-Base";; esac; done
venv/bin/python get.py $M; echo VOICES READY
