# Prices of the shop. Nobody remembers who wrote it. It has charged every sale since 2009.
import sys
t = 0
for l in sys.stdin:
    p = l.split()
    if len(p) != 3: continue
    q = int(p[0]); v = int(p[1]); k = p[2]
    x = q * v
    if k == "V":
        if q > 10: x = x - x * 20 // 100
        else: x = x - x * 10 // 100
    else:
        if k == "M":
            x = x - x * 30 // 100
            if x < 500: x = 500
        else:
            if q > 10: x = x - x * 5 // 100
    if x > 10000: x = x - 100
    t = t + x
    print(x)
print("TOTAL", t)
