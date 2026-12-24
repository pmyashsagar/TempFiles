import asyncio,json,os,subprocess,edge_tts
V={'n':('en-GB-SoniaNeural','+12%','+0Hz'),'q':('en-GB-RyanNeural','-4%','-6Hz')}; L=json.load(open('lines.json'))
async def one(l,sem):
    v,r,p=V[l['v']]
    async with sem:
        for k in range(6):
            try:
                w=[];a=b''
                async for c in edge_tts.Communicate(l['text'],v,rate=r,pitch=p,boundary='WordBoundary',proxy=os.environ.get('HTTPS_PROXY')).stream():
                    if c['type']=='audio': a+=c['data']
                    elif c['type']=='WordBoundary': w.append([c['text'],c['offset']/1e7,(c['offset']+c['duration'])/1e7])
                if len(a)>2000: break
            except Exception as e: print(l['id'],e); await asyncio.sleep(2+k)
        else: raise SystemExit('voice failed')
    open(f"voice/{l['id']}.mp3",'wb').write(a); subprocess.run([os.environ.get('FFMPEG', 'ffmpeg'),'-v','error','-y','-i',f"voice/{l['id']}.mp3",'-ar','48000','-ac','1',f"voice/{l['id']}.wav"],check=True); l['w']=w
async def main():
    s=asyncio.Semaphore(4); await asyncio.gather(*[one(l,s) for l in L])
asyncio.run(main())
t=0
for l in L:
    t+=l['gap']; end=l['w'][-1][2]; l['t0']=round(t,3); l['w']=[[a,round(t+b,3),round(t+c,3)] for a,b,c in l['w']]; t+=end; l['t1']=round(t,3)
json.dump({'lines':L,'dur':round(t+1.6,2)},open('timeline.json','w'),indent=0)
for l in L: print(l['id'],l['t0'],l['t1'],' '.join(f"{a}@{b:.1f}" for a,b,c in l['w']))
print('dur',t+1.6)
