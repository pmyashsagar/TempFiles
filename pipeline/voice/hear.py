import torch,librosa,sys,json
from transformers import Wav2Vec2ForCTC as M,Wav2Vec2Processor as P
d='/root/voices/wav2vec2-base-960h'; p=P.from_pretrained(d); m=M.from_pretrained(d)
for l in json.load(open(sys.argv[1]+'/lines.json')):
    if len(sys.argv)>2 and l['id'] not in sys.argv[2:]: continue
    x,_=librosa.load(f"{sys.argv[1]}/voice/{l['id']}.wav",sr=16000)
    print(l['id'],'|',l['text'],'|',p.batch_decode(m(p(x,sampling_rate=16000,return_tensors='pt').input_values).logits.argmax(-1))[0])
