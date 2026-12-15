import math
def skyline():
    # returns list of svg path/shape strings for Vienna in 280-wide space, baseline y=300
    p=[]
    # far buildings
    p.append(('far','M0 300 V250 H20 V240 H40 V255 H58 V236 H70 V230 H82 V246 H100 V300Z M180 300 V248 H200 V238 H222 V250 H240 V242 H260 V252 H280 V300Z'))
    # Riesenrad (wheel) left
    cx,cy,r=52,205,40
    wheel=f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke-width="3"/><circle cx="{cx}" cy="{cy}" r="{r-6}" fill="none" stroke-width="1"/>'
    for i in range(12):
        a=i*math.pi/6; x=cx+r*math.cos(a); y=cy+r*math.sin(a)
        wheel+=f'<line x1="{cx}" y1="{cy}" x2="{x:.1f}" y2="{y:.1f}" stroke-width="1"/><rect x="{x-4:.1f}" y="{y-3:.1f}" width="8" height="6" rx="1.5" stroke="none"/>'
    wheel+=f'<path d="M{cx-22} 300 L{cx} {cy} L{cx+22} 300" fill="none" stroke-width="3"/>'
    p.append(('wheel',wheel))
    # Karlskirche: dome + 2 columns + portico, centre-right
    k='M150 300 V250 H158 V200 H166 V250 H172 V232 L190 220 L208 232 V250 H214 V200 H222 V250 H230 V300Z'
    p.append(('mid',k))
    p.append(('dome','<path d="M176 222 Q190 186 204 222Z"/><rect x="186" y="176" width="8" height="12"/><path d="M190 162 L190 176" stroke-width="2"/><path d="M182 188 Q190 180 198 188Z"/>'))
    # Stephansdom: steep roof + tall spire, centre
    s='M92 300 V238 L100 238 L112 198 L130 198 L138 238 V300Z M128 300 V176 L131 176 L131 160 L134 150 L138 70 L142 150 L145 160 L145 176 L148 176 V300Z M126 176 L128 168 L130 176Z M146 176 L148 168 L150 176Z'
    p.append(('near',s))
    # Hofburg-ish dome right
    p.append(('near','M236 300 V256 H244 L252 236 Q262 210 272 236 L280 256 V300Z'))
    return p
def render(style):
    out=''
    for kind,d in skyline():
        if style=='A':  # layered flat silhouettes
            fill={'far':'#5e1a2c','mid':'#4a1424','near':'#3a0e1b','dome':'#4a1424','wheel':'#5e1a2c'}[kind]
            if kind in('wheel','dome'): out+=f'<g fill="{fill}" stroke="{fill}">{d}</g>'
            else: out+=f'<path d="{d}" fill="{fill}"/>'
        elif style=='B':  # copper line art
            if kind in('wheel','dome'): out+=f'<g fill="none" stroke="#f0b192" stroke-width="1.6">{d.replace("stroke=\"none\"","")}</g>'
            else: out+=f'<path d="{d}" fill="#2a0a1400" stroke="#f0b192" stroke-width="1.6" stroke-linejoin="round"/>'
        else:  # C dark silhouette + warm lit windows
            fill='#1c060d'
            if kind in('wheel','dome'): out+=f'<g fill="#f0b192" stroke="{fill if kind=="dome" else "#1c060d"}">{d}</g>' if kind=='wheel' else f'<g fill="{fill}" stroke="{fill}">{d}</g>'
            else: out+=f'<path d="{d}" fill="{fill}"/>'
    if style=='C':
        import random; r=random.Random(3)
        for x,y0,w in [(0,252,100),(150,252,80),(180,252,100),(236,262,44),(96,240,36)]:
            for i in range(8):
                xx=x+r.randrange(4,w-6); yy=y0+r.randrange(4,42)
                out+=f'<rect x="{xx}" y="{yy}" width="3" height="4" fill="#ffd9b8" opacity=".85"/>'
    return out
