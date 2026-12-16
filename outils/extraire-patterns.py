import json, re, sys, os
src, out = sys.argv[1], sys.argv[2]
META = [
 ('MUANCE','Encore','01','album','do, ré, mi, fa, sol, la — sans si'),
 ('MEEND','Amour','02','album','raga Todi sur mi'),
 ('FAUVE','Tigre','03','album','sol mineur'),
 ('SPLEEN','Stop !','04','album','si mineur'),
 ('ANDOLAN','Vibrations','05','rappel','raga Purvi sur la'),
 ('SFUMATO','Rêves','06','rappel',''),
 ('DIABOLUS','Diable','07','rappel','mi locrien'),
]
# Le tempo que la page reconnaît au START : celui du pattern sur lequel la TR-6S démarre.
# Il ne diffère du tempo de l'Atelier que pour ces morceaux.
DEPART = {'FAUVE': 164}
# « Vibrations » est devenue « Vibrations 2 » (raga Bhairav) le 15 décembre 2026. Ses TB-03 ne sont pas dans l'Atelier : on les
# lit dans les sauvegardes des machines, à côté de l'Atelier (TB1 = la BASS, TB2 = la LEAD ; les patterns I-B 1 à 8 sont les
# fichiers 09 à 16). Elles les enchaînent en 1+8, un par mesure depuis le START : « chaine » le dit à la projection. Le tempo
# et la batterie restent ceux de l'Atelier (125 ; la TR-06 n'a pas changé).
SAUVEGARDES = {'ANDOLAN': ('2026-12-15 Vibrations 2', 'raga Bhairav sur la')}
def prm(chemin):
    pas = [0] * 16
    for ligne in open(chemin):
        m = re.match(r'^STEP (\d+)\s*= STATE=(\d) NOTE=(\d+) ACCENT=(\d) SLIDE=(\d)', ligne)
        if not m: continue
        i, etat = int(m.group(1)) - 1, int(m.group(2))
        if etat == 2: pas[i] = '~'
        elif etat == 1:
            s = {'n': int(m.group(3))}
            if m.group(4) == '1': s['a'] = 1
            if m.group(5) == '1': s['s'] = 1
            pas[i] = s
    return pas
NOTES = {'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def step(tok):
    tok = tok.strip()
    if tok in ('', '.'): return 0
    if tok == '~': return '~'
    m = re.match(r'^([A-G])(#?)(-?\d)(!?)(/?)$', tok)
    if not m: return None
    midi = 12*(int(m.group(3))+1) + NOTES[m.group(1)] + (1 if m.group(2) else 0)
    s = {'n': midi}
    if m.group(4): s['a'] = 1
    if m.group(5): s['s'] = 1
    return s
res = []
for code, titre, num, partie, mode in META:
    d = json.load(open(os.path.join(src, code + '.json')))
    t = {'num': num, 'titre': titre, 'partie': partie, 'bpm': DEPART.get(code, d['tempo']), 'mode': mode, 'tb1': [], 'tb2': [], 'batterie': []}
    for p in d['patterns']:
        if p['machine'] in ('TB1', 'TB2') and p.get('pas') and len(p['pas']) == 16:
            steps = [step(x) for x in p['pas']]
            if any(s is None for s in steps) or not any(isinstance(s, dict) for s in steps): continue
            t[p['machine'].lower()].append(steps)
        if p.get('batterie'):
            b = {k: v for k, v in p['batterie'].items() if len(v) == 16}
            if b: t['batterie'].append({'machine': p['machine'], 'voix': b})
    if code in SAUVEGARDES:
        dossier, t['mode'] = SAUVEGARDES[code]
        base = os.path.join(os.path.dirname(os.path.abspath(src)), 'Sauvegardes machines', dossier)
        for cle, machine in (('tb1', 'TB-03 BASS'), ('tb2', 'TB-03 LEAD')):
            t[cle] = [prm(os.path.join(base, machine, 'BACKUP', 'TB03_PTN1_%02d.PRM' % k)) for k in range(9, 17)]
        t['chaine'] = 1
    res.append(t)
    print(titre, t['bpm'], 'tb1', len(t['tb1']), 'tb2', len(t['tb2']), 'bat', len(t['batterie']))
js = '/* Patterns réels de Dr. John, extraits de l\'Atelier (et, pour « Vibrations », des sauvegardes de ses TB-03). Pas : 0 = silence, "~" = liaison, {n: note MIDI, a: accent, s: slide} ; chaine : les TB-03 jouent leurs patterns un par mesure. */\nwindow.DRJOHN_MORCEAUX = ' + json.dumps(res, ensure_ascii=False, separators=(',', ':')) + ';\n'
open(out, 'w').write(js)
print(len(js), 'octets')
