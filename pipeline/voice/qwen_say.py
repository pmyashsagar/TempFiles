import sys, time, torch, json, soundfile as sf
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4); torch.manual_seed(int(sys.argv[2]) if len(sys.argv) > 2 else 7)
J = json.load(open(sys.argv[1])); t = time.time()
bf = 'amx_bf16' in open('/proc/cpuinfo').read()
m = Qwen3TTSModel.from_pretrained('m/' + J['model'], device_map='cpu', dtype=torch.bfloat16 if bf else torch.float32); print('load', round(time.time() - t), 'bf16', bf, flush=True)
for j in J['jobs']:
    t = time.time()
    if 'speaker' in j: w, sr = m.generate_custom_voice(text=j['text'], speaker=j['speaker'], language='English', instruct=j.get('instruct'), max_new_tokens=700)
    else: w, sr = m.generate_voice_design(text=j['text'], instruct=j['instruct'], language='English', max_new_tokens=700)
    sf.write(f"o/{j['id']}.wav", w[0], sr); print(j['id'], round(len(w[0]) / sr, 1), 's audio in', round(time.time() - t), 's', flush=True)
