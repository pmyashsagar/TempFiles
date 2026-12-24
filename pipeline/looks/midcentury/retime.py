"""timeline.json -> card times in plan.json, so the Remotion cards follow the voice"""
import json
T = json.load(open('timeline.json')); L = {l['id']: l for l in T['lines']}; w = lambda i, k: L[i]['w'][k][1]; P = json.load(open('plan.json')); r = lambda x: round(x, 2)
P[0]['props']['sec'] = r(w('l01', 9) - .1); P[1]['t'] = r(L['l11']['t0'] + .12); P[1]['props']['sec'] = r(w('l11', 6) - P[1]['t'])
t = P[2]['t'] = r(L['l15']['t0'] + .18); P[2]['props']['sec'] = r(L['l16']['t0'] - .1 - t); P[2]['props']['at'] = [r(w('l15', k) - t) for k in (6, 8, 10, 12, 14)]
P[3]['t'] = r(L['l18']['t0'] - .1); P[3]['props']['sec'] = r(T['dur'] - P[3]['t']); json.dump(P, open('plan.json', 'w'), indent=1); print([(p['t'], p['props']['sec']) for p in P])
