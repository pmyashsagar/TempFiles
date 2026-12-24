import sys,glob,librosa,numpy as np
for d in sys.argv[1:]:
    P=[];E=[]
    for f in sorted(glob.glob(d+'/voice/[lq]??.wav')):
        x,sr=librosa.load(f,sr=16000); p=librosa.pyin(x,fmin=100,fmax=420,sr=sr,hop_length=512)[0]; P.append(12*np.log2(np.nanmedian(p)/200)); r=x[np.abs(x)>.01]; E.append(10*np.log10(np.mean(r**2)))
    P=np.array(P);E=np.array(E); print(d,'median pitch per line, spread st',P.std().round(2),'range',np.ptp(P).round(1),'| level spread dB',E.std().round(2),P.round(1))
