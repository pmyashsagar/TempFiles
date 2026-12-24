"""timeline.json -> plan.json (Remotion cards follow the voice)"""
import json
T=json.load(open('timeline.json')); L={l['id']:l for l in T['lines']}; w=lambda i,k:L[i]['w'][k][1]; r=lambda x:round(x,2)
t9=L['l09']['t0']-.05; t13=w('l13',6)-.15; t15=L['l15']['t0']-.05
P=[dict(card='hook',t=0,props=dict(look='ink',sec=r(L['l02']['t0']-.05),top=215,lines=["You'll forget","today. One line","can save it."],mark='One line')),
 dict(card='steps',t=r(t9),props=dict(look='ink',sec=r(L['l10']['t0']-.05-t9),top=215,title='Choose one tonight',items=['Pick a kind','Write one sentence','Close the book'],subs=['the moment, the small win...','five to twenty words','about ninety seconds'],at=[r(w('l09',0)-t9),r(w('l09',3)-t9),r(w('l09',5)-t9)])),
 dict(card='number',t=r(t13),props=dict(look='ink',sec=r(L['l14']['t0']-.02-t13),**{'from':1,'to':31},unit='lines',top=260,speed=40)),
 dict(card='end',t=r(t15),props=dict(look='ink',sec=r(T['dur']-t15),line='The 7-day starter is waiting for you.'))]
json.dump(P,open('plan.json','w'),indent=1); print([(p['card'],p['t'],p['props']['sec']) for p in P], T['dur'])
