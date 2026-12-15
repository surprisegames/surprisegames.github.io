import random, json
from fractions import Fraction as F
H=F(1,2)
def split(goal, n, rng):
    """split goal (multiple of 0.5) into n amounts >=0.5, halves only, varied; sum exact"""
    units=int(goal*2)            # count of halves
    assert units>=n
    w=[rng.choice([1,1,1,2,2,3,4]) * rng.uniform(0.8,1.25) for _ in range(n)]
    s=sum(w); base=[max(1,int(units*x/s)) for x in w]
    diff=units-sum(base)
    i=0
    while diff!=0:
        j=rng.randrange(n)
        if diff>0: base[j]+=1; diff-=1
        elif base[j]>1: base[j]-=1; diff+=1
    # prefer whole numbers when goal large: nudge odd halves into pairs
    if units>=4*n:
        odd=[k for k in range(n) if base[k]%2]
        for a,b in zip(odd[0::2],odd[1::2]):
            if base[b]>=3: base[a]+=1; base[b]-=1
            elif base[a]>=3: base[a]-=1; base[b]+=1
    return [F(b,2) for b in base]
def stations_for(goal, want):  # Express when goal small
    return min(want, int(goal*2))
def play(goal, want, rng, halffare_p=0.15, skip_p=0.2, change_at=None, newgoal=None):
    n=stations_for(goal,want); am=split(goal,n,rng)
    saved=F(0); day=0; st=0; log=[]; dead=0
    while st<len(am):
        day+=1
        if rng.random()<skip_p: continue      # train waits, no penalty
        if change_at is not None and st==change_at:
            newgoal=max(newgoal,saved)  # can't go below saved: app offers 'arrive now'
            rest=newgoal-saved; left=len(am)-st
            if rest*2<left: am=am[:st]+split(rest,int(rest*2),rng) if rest>0 else am[:st]
            else: am=am[:st]+split(rest,left,rng)
            goal=newgoal; change_at=None
            if st>=len(am): break
        a=am[st]
        if a<=0: dead+=1
        if rng.random()<halffare_p and a>=1 and st<len(am)-1:
            pay=(a*2//2)/2 if False else F(int(a),2) if int(a)%1==0 else a/2
            pay=F(int(a*2)//2,2)         # half of a, rounded to halves
            if pay<H: pay=H
            carry=a-pay; am[st+1]+=carry; a=pay
        saved+=a; st+=1
        assert (a*2).denominator==1
    return dict(ok=saved==goal, saved=float(saved), goal=float(goal), stations=len(am), days=day, dead=dead,
                minamt=float(min(am)), maxamt=float(max(am)))
rng=random.Random(42)
goals=[1,7.5,15,100,250.5,1000,3000,12345.5,1000000]
res={}
bad=0;runs=0
for g in goals:
    for want in (15,30,60):
        for t in range(3000):
            r=play(F(str(g)),want,rng); runs+=1
            if not r['ok'] or r['dead']: bad+=1
        res[f'{g}/{want}']=r
# goal change mid-game
for t in range(20000):
    g=F(rng.randrange(30,5000)); ng=F(rng.randrange(30,8000))
    r=play(g,30,rng,change_at=rng.randrange(1,29),newgoal=ng); runs+=1
    if not r['ok'] or r['dead']: bad+=1;print(r)
print('runs',runs,'bad',bad)
for k,v in res.items(): print(k,v)
