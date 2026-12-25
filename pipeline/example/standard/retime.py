import json
T=json.load(open('timeline.json')); L={l['id']:l for l in T['lines']}; r=lambda x:round(x,2); t=L['l12']['t0']-.05
json.dump([dict(card='end',t=r(t),props=dict(look='ink',sec=r(T['dur']-t),line='Try the habit tracker, no streaks'))],open('plan.json','w'),indent=1); print(t,T['dur'])
