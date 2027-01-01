import sys
t={}
for l in sys.stdin:
    p=l.split()
    if not p: continue
    if p[0]=='add' and len(p)==3 and p[2].isdigit() and int(p[2])>0:
        t[p[1]]=t.get(p[1],0)+int(p[2]); print('ok')
    elif p[0]=='total' and len(p)==1: print(sum(t.values()))
    elif p[0]=='total' and len(p)==2: print(t.get(p[1],0))
    elif p==['top']: print(min(t,key=lambda k:(-t[k],k)) if t else 'none')
    else: print('error')
