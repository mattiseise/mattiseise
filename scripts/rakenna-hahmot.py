#!/usr/bin/env python3
# /// script
# dependencies = ["pillow", "numpy", "scipy", "opencv-python-headless", "resvg-py"]
# ///
"""
Tekee sivuston pienet ravut: public/hahmot/<nimi>-pieni.svg (6 agenttia ja 7 apuria).

    uv run scripts/rakenna-hahmot.py                  # animoidut pikkukuvat
    uv run scripts/rakenna-hahmot.py --isot KANSIO    # lisäksi apurien isot kuvat (webp)

Lähde on maalatut hahmokuvat kansiossa ~/Pictures/sarjakuvaesitys/hahmot-2026-12/ (tai --lahde KANSIO).
1. Osat: nostettu saksi irrotetaan omaksi kerroksekseen, ja kuori sen takana täydennetään.
2. Apurit: pohjaksi toinen maalattu rapu, kuoreen apurin väri, tilalle apurin oma esine ja asuste.
3. Liike: SVG, jossa osat ovat webp-kuvina (data-URI) ja CSS-animaatio sisällä. Toimii <img>-kuvana, ja
   prefers-reduced-motion pysäyttää kaiken.
Koordinaatit ovat lähdekuvien pikseleitä. Jos lähdekuva vaihtuu, ne pitää tarkistaa.
"""
import argparse, base64, io, os
import cv2
import numpy as np
import resvg_py
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

ap=argparse.ArgumentParser()
ap.add_argument('--lahde',default='~/Pictures/sarjakuvaesitys/hahmot-2026-12'); ap.add_argument('--isot')
ap.add_argument('--ulos',default=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public','hahmot'))

ARGS=ap.parse_args()
D=os.path.join(os.path.expanduser(ARGS.lahde),'')

# ---------------------------------------------------------------- 1. osat

def lataa(n): return np.asarray(Image.open(D+n+'.webp').convert('RGBA')).astype(np.float32)/255
# saksen rajat x0,x1,y0,y1

SAKSI={'claus':(360,480,124,246),'gunnar':(323,432,152,256),'sune':(313,425,151,261),'rasmus':(337,460,155,254),
'linnea':(301,419,204,311),'borje':(316,440,146,245),'claus-vilkutus':(360,480,123,246),'anders':(288,404,73,172),
'ingrid':(314,415,131,235),'sven':(307,428,145,249),'kaj':(337,467,121,221),'alfred':(320,454,134,234),'annika':(319,430,141,234)}

def kiekko(n,N=360,vali=.24):
    """Saksen ulkoreuna napakoordinaateissa: kulkee tumman ääriviivan ulkoreunaa (dynaaminen ohjelmointi)."""
    im=lataa(n); x0,x1,y0,y1=SAKSI[n]; cx,cy,rx,ry=(x0+x1)/2,(y0+y1)/2,(x1-x0)/2,(y1-y0)/2
    L=(im[...,:3]@[.3,.59,.11])*im[...,3]+(1-im[...,3])*1.0   # tausta vaaleaksi
    L=ndi.gaussian_filter(L,.7)
    s=np.linspace(1-vali,1+vali,97); t=np.arange(N)*2*np.pi/N
    X=cx+rx*np.cos(t)[:,None]*s; Y=cy+ry*np.sin(t)[:,None]*s
    P=ndi.map_coordinates(L,[Y,X],order=1,mode='nearest')
    c=np.minimum(P,.6)+1.1*np.abs(s-1)**1.5*2
    M=97; W=4
    best=None
    C=np.vstack([c,c]); A=C[0].copy(); B=[]
    for i in range(1,2*N):
        st=np.stack([np.concatenate([np.full(max(0,k),9e9),A[max(0,-k):M-max(0,k)],np.full(max(0,-k),9e9)])+.025*k*k for k in range(-W,W+1)])
        j=st.argmin(0); B.append(np.arange(M)-(j-W)); A=st.min(0)+C[i]
    k=A.argmin(); pol=[k]
    for b in B[::-1]: k=b[k]; pol.append(k)
    pol=np.array(pol[::-1]); pol=np.concatenate([pol[N:N+N//2],pol[N//2:N]])
    r=s[pol]; r=ndi.gaussian_filter1d(r,1.2,mode='wrap')
    r=r+1.4/((rx+ry)/2)
    return np.c_[cx+rx*np.cos(t)*r,cy+ry*np.sin(t)*r]

def maski(shape,pts,s=4):
    m=Image.new('L',(shape[1]*s,shape[0]*s)); ImageDraw.Draw(m).polygon([(x*s,y*s) for x,y in pts],fill=255)
    return np.asarray(m.resize((shape[1],shape[0]),Image.BOX)).astype(np.float32)/255
# esineen alue, joka kuuluu saksen kerrokseen tai poistetaan sen mukana (karkea monikulmio tyhjän taustan päällä)

ESINE={'claus':[[(440,140),(440,30),(540,30),(540,150),(478,165)]],
'gunnar':[[(385,162),(400,60),(484,60),(484,150),(425,175)],[(334,241),(317,262),(317,272),(326,282),(338,281),(346,272),(358,255),(350,235)]],
'sune':[[(372,160),(395,60),(449,60),(440,175)]],'rasmus':[[(395,165),(385,120),(375,40),(507,40),(507,150),(450,165)]],
'linnea':[[(364,212),(366,160),(440,160),(440,235)]],'borje':[[(392,160),(400,60),(474,60),(470,165),(430,165)]],
'claus-vilkutus':[[(445,140),(445,115),(490,115),(490,150)]],
'anders':[[(350,110),(350,20),(430,20),(430,196),(372,196),(364,178),(364,160)]],
'ingrid':[[(365,137),(372,10),(485,10),(485,112),(395,145)]],
'sven':[[(341,149),(345,130),(360,60),(454,60),(454,160)]],'kaj':[[(366,128),(385,60),(477,60),(477,155)]],
'alfred':[[(345,136),(343,40),(489,40),(489,155)]],'annika':[[(364,143),(372,20),(493,20),(493,150)]]}
# kuoren reuna saksen takana

KUORI={'claus':[(350,154),(368,167),(384,185),(393,205),(393,225),(384,244),(372,256)],
'gunnar':[(340,162),(352,178),(360,200),(360,225),(353,247),(341,266),(323,282),(308,289)],
'sune':[(338,160),(352,172),(360,190),(360,210),(352,228),(336,244),(322,250)],
'rasmus':[(358,160),(372,175),(380,195),(378,218),(366,238),(350,252),(343,258)],
'linnea':[(318,214),(340,229),(358,252),(364,275),(358,298),(344,313),(330,323)],
'borje':[(362,141),(380,156),(392,175),(394,198),(384,220),(364,236),(345,246),(335,252)],
'anders':[(278,99),(296,111),(310,128),(316,145),(313,160),(305,171),(295,184)],
'ingrid':[(318,141),(334,155),(344,172),(346,190),(340,208),(328,222),(318,232)],
'sven':[(334,143),(354,157),(368,176),(374,198),(370,220),(356,240),(342,252),(330,262)],
'kaj':[(340,127),(360,142),(376,162),(382,184),(378,202),(364,217),(350,230)],
'alfred':[(338,127),(360,143),(378,162),(386,185),(380,206),(364,224),(350,234),(338,241)],
'annika':[(338,129),(356,142),(370,158),(378,180),(374,202),(360,222),(346,234),(332,243)]}

def kayra(p,n=14):
    p=np.array(p,float); q=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]); o=[]
    for i in range(1,len(q)-2):
        for u in np.arange(n)/n:
            a,b,c,d=q[i-1:i+3]; o.append(.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3))
    return np.array(o+[p[-1]])

def viiva(shape,pts,lev,s=6):
    m=Image.new('L',(shape[1]*s,shape[0]*s)); d=ImageDraw.Draw(m)
    q=[(x*s,y*s) for x,y in pts]; r=lev*s/2; d.line(q,fill=255,width=round(lev*s))
    for x,y in q: d.ellipse([x-r,y-r,x+r,y+r],fill=255)
    return np.asarray(m.resize((shape[1],shape[0]),Image.BOX)).astype(np.float32)/255

def paalle(a,b):
    A=b[...,3:]; o=A+a[...,3:]*(1-A); c=(b[...,:3]*A+a[...,:3]*a[...,3:]*(1-A))/np.maximum(o,1e-4)
    return np.dstack([c,o])

def taytto(kuva,tunnettu):
    """Pehmeä täyttö tunnetuista pikseleistä: karkeasta hienoon."""
    out=np.zeros_like(kuva); w=np.zeros(tunnettu.shape,np.float32)
    k=tunnettu.astype(np.float32); acc=None
    for s in (40,20,10,5,2.5):
        W=ndi.gaussian_filter(k,s); C=np.dstack([ndi.gaussian_filter(kuva[...,i]*k,s) for i in range(3)])/np.maximum(W,1e-6)[...,None]
        t=np.clip(W/.12,0,1)[...,None]; acc=C if acc is None else acc*(1-t)+C*t
    return acc

def jaa(n):
    """Palauttaa (vartalo ilman nostettua saksea, saksi esineineen, ääriviivan väri)."""
    im=lataa(n); sh=im.shape[:2]
    ell=maski(sh,kiekko(n)); m=ell.copy()
    for p in ESINE[n]: m=np.maximum(m,maski(sh,p))
    saksi=im.copy(); saksi[...,3]*=m
    if n not in KUORI: return None,saksi,None
    pois=ndi.binary_dilation(m>.02,iterations=3)
    k=kayra(KUORI[n]); yla,ala=k[0],k[-1]
    sis=maski(sh,list(map(tuple,k))+[(ala[0]-25,ala[1]+3),(ala[0]-90,ala[1]),(yla[0]-90,yla[1]+20)])
    L=im[...,:3]@np.array([.3,.59,.11],np.float32)
    tumma=np.median(im[(L<.14)&(im[...,3]>.95)],axis=0)[:3]
    tun=(sis>.99)&~ndi.binary_dilation(m>.02,iterations=4)&(L>.27)&(im[...,3]>.99)
    tun=ndi.binary_erosion(tun,iterations=2)
    F=taytto(im[...,:3],tun)
    et=ndi.distance_transform_edt(sis>.5)
    F=F*(1-.22*np.exp(-et/9))[...,None]
    # sakset/jalat kuoren ulkopuolella: lähin tunnettu pikseli
    d,(iy,ix)=ndi.distance_transform_edt(pois,return_indices=True)
    N=im[iy,ix].copy(); N[...,3]*=np.clip((13-d)/3,0,1); N[:int((yla[1]+ala[1])/2),:,3]=0
    v=im.copy(); v[pois]=N[pois]
    kuori=np.dstack([F,sis*ndi.gaussian_filter(pois.astype(np.float32),1.0)*(pois|True)])
    kuori[...,3]=np.where(pois,sis,sis*np.clip(ndi.gaussian_filter(pois.astype(np.float32),1.2)*2,0,1))
    r=viiva(sh,k,4.6)*np.where(ndi.binary_dilation(pois,iterations=1),1,0)
    v=paalle(v,kuori); v=paalle(v,np.dstack([np.broadcast_to(tumma,(*sh,3)),r]))
    return v.astype(np.float32),saksi,tumma

def kuva(a): return Image.fromarray((np.clip(a,0,1)*255).round().astype('uint8'))

# ---------------------------------------------------------------- 2. apurit
M1=np.array([[.4122214708,.5363325363,.0514459929],[.2119034982,.6806995451,.1073969566],[.0883024619,.2817188376,.6299787005]])
M2=np.array([[.2104542553,.7936177850,-.0040720468],[1.9779984951,-2.4285922050,.4505937099],[.0259040371,.7827717662,-.8086757660]])

def lch(rgb):
    c=np.clip(rgb,0,1); l=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
    o=np.cbrt(np.maximum(l@M1.T,0))@M2.T
    return o[...,0],np.hypot(o[...,1],o[...,2]),np.arctan2(o[...,2],o[...,1])

def rgb(L,C,h):
    o=np.stack([L,C*np.cos(h),C*np.sin(h)],-1)@np.linalg.inv(M2).T
    l=np.clip((o**3)@np.linalg.inv(M1).T,0,1)
    return np.where(l<=.0031308,12.92*l,1.055*l**(1/2.4)-.055)

def hx(s): return np.array([int(s[i:i+2],16) for i in (1,3,5)])/255

def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)

def ell(sh,c,r,pad=0):
    y,x=np.mgrid[:sh[0],:sh[1]]; return (((x-c[0])/(r[0]+pad))**2+((y-c[1])/(r[1]+pad))**2<1).astype(np.float32)

def varita(im,pohja,kohde,suoja=None,silmat=(),harmaa=(.012,.035)):
    """Kuoren sävyn siirto: valoisuus potenssikäyrällä, kylläisyys suhteessa pohjaan, sävyero säilyy vaimennettuna."""
    L,C,h=lch(im[...,:3]); Lb,Cb,hb=[float(v) for v in lch(hx(pohja))]; Lt,Ct,ht=[float(v) for v in lch(hx(kohde))]
    g=np.log(Lt)/np.log(Lb); L2=np.clip(L,1e-4,1)**g; L2=L+(L2-L)*ss(.18,.42,L)
    dh=(h-hb+np.pi)%(2*np.pi)-np.pi
    if Cb<.05:
        C2=Ct*ss(.12,Lt*.95,L2)*(1-.72*np.clip((L2-Lt)/(1-Lt),0,1)); h2=np.full_like(h,ht)
        w=np.ones_like(L)
        cream=(L>.72)&(np.cos(h-1.4)*C>.012)
        for c,r in silmat: w[(ell(L.shape,c,r)>0)&cream]=0
        w=ndi.gaussian_filter(w,.6)
    else:
        C2=np.minimum(C/Cb,1.2)*Ct; h2=ht+np.clip(dh,-.35,.35)*.5
        w=1-ss(np.radians(38),np.radians(58),np.abs(dh))
        w=np.where(L>.3,w*ss(*harmaa,C),ss(.0,.02,C)*w)
    if suoja is not None: w=w*(1-suoja)
    o=im.copy(); o[...,:3]=im[...,:3]*(1-w[...,None])+rgb(L2,C2,h2)*w[...,None]
    return o
P=80

def alusta(a,dx=0,dy=0,k=1.0,koko=(560,620),kulma=0,keski=(0,0)):
    """Siirtää kuvan isolle pohjalle: skaala k, kierto kulma pisteen keski ympäri, siirto (dx,dy)+P."""
    p=np.dstack([a[...,:3]*a[...,3:],a[...,3:]]).astype(np.float32)
    A=cv2.getRotationMatrix2D((float(keski[0]),float(keski[1])),kulma,k); A[:,2]+=[dx+P,dy+P]
    o=cv2.warpAffine(p,A,(koko[1],koko[0]),flags=cv2.INTER_AREA if k<.7 else cv2.INTER_CUBIC,borderValue=(0,0,0,0))
    o=np.clip(o,0,1); o[...,:3]/=np.maximum(o[...,3:],1e-4); return np.clip(o,0,1)

def svg(sisus,w=620,h=560,rae=.03,vb=None):
    vb=vb or f'{-P} {-P} {w} {h}'
    s=f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{vb}">{sisus}</svg>'
    im=np.asarray(Image.open(io.BytesIO(bytes(resvg_py.svg_to_bytes(svg_string=s)))).convert('RGBA')).astype(np.float32)/255
    rng=np.random.default_rng(4); n=ndi.gaussian_filter(rng.normal(size=im.shape[:2]),1.1); n/=n.std()
    im[...,:3]=np.clip(im[...,:3]*(1+rae*n[...,None]),0,1); return im

def alue(a,pts): o=a.copy(); o[...,3]*=maski(a.shape[:2],pts); return o

def ilman(a,pts): o=a.copy(); o[...,3]*=1-maski(a.shape[:2],pts); return o
T='#17110f'

RAKO=[(454,128),(441,143),(424,154),(415,165),(401,171),(394,182),(391,187),(393,198),(402,187),(410,180),(425,179),(436,169),(449,162),(457,149),(465,130)]

def tussi(runko,vaalea,varjo,karki,kv):
    # huomiokynä pystyssä, kärki ylhäällä; origossa otteen keskikohta
    return f'''<defs><linearGradient id="r" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="{runko}"/><stop offset=".18" stop-color="{vaalea}"/><stop offset=".34" stop-color="{runko}"/><stop offset=".66" stop-color="{runko}"/><stop offset="1" stop-color="{varjo}"/></linearGradient></defs>
<g stroke="{T}" stroke-width="5" stroke-linejoin="round">
<path d="M-11 -82 L-11 -104 L11 -116 L11 -82 Z" fill="{karki}"/>
<path d="M-15 -66 L-13 -84 L13 -84 L15 -66 Z" fill="{varjo}"/>
<rect x="-20" y="-68" width="40" height="108" rx="7" fill="url(#r)"/></g>
<path d="M-7 -86 L-7 -101 L-2 -104 L-2 -86Z" fill="{kv}"/>
<path d="M-17.500 -46 H17.500 M-17.500 -39 H17.500" stroke="{varjo}" stroke-width="3"/>
<path d="M-12 -30 V20" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/>'''

def lappari(kuori,kv,kd,naytto,sisus):
    # avoin kannettava viistosta, näyttö ylhäällä
    return f'''<defs><linearGradient id="n" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{naytto[0]}"/><stop offset="1" stop-color="{naytto[1]}"/></linearGradient>
<linearGradient id="k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{kv}"/><stop offset="1" stop-color="{kd}"/></linearGradient></defs>
<g stroke="{T}" stroke-width="5" stroke-linejoin="round">
<path d="M-66 -98 Q-66 -105 -59 -105 L59 -105 Q66 -105 66 -98 L66 -14 L-66 -14Z" fill="{kuori}"/>
<path d="M-66 -14 L66 -14 L82 18 Q83 25 76 25 L-76 25 Q-83 25 -82 18Z" fill="url(#k)"/></g>
<path d="M-62 -97 Q-62 -101 -57 -101 H40" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none" stroke-linecap="round"/>
<rect x="-56" y="-95" width="112" height="72" rx="3" fill="url(#n)" stroke="{T}" stroke-width="3"/>{sisus}
<path d="M-56 -92 L-20 -92 L-50 -26 L-56 -26Z" fill="#fff" fill-opacity=".13"/>
<path d="M-57 -7 H57 L64 7 H-64Z" fill="{T}" fill-opacity=".55"/><path d="M-20 12 H20 L22 20 H-22Z" fill="{T}" fill-opacity=".3"/>'''

def claus_saksi(kohde,esine,ote,kulma,k=1.0):
    im=lataa('claus-vilkutus'); _,s,_=jaa('claus-vilkutus') 
    s=varita(s,'#f4501f',kohde)
    s=alusta(s)
    e=svg(f'<g transform="translate({ote[0]} {ote[1]}) rotate({kulma}) scale({k})">{esine}</g>')
    sil=alusta(np.dstack([np.zeros((*im.shape[:2],3)),maski(im.shape[:2],kiekko("claus-vilkutus"))]))[...,3]*(s[...,3]>.5)
    rako=alusta(np.dstack([np.zeros((*im.shape[:2],3)),maski(im.shape[:2],RAKO)]))[...,3]
    e[...,3]*=np.clip(1-ndi.gaussian_filter((s[...,3]>.5).astype(np.float32),.5)+rako,0,1)
    return paalle(s,e)

def siirto(lahde,kohde):
    a,b=SAKSI[lahde],SAKSI[kohde]; k=((b[1]-b[0])/(a[1]-a[0])+(b[3]-b[2])/(a[3]-a[2]))/2
    return k,(b[0]+b[1])/2-k*(a[0]+a[1])/2,(b[2]+b[3])/2-k*(a[2]+a[3])/2

def sijoita(iso,k,dx,dy,kulma=0,kesk=(0,0)):
    # iso on jo P-siirrossa: skaalaa origon (P,P) suhteen
    p=np.dstack([iso[...,:3]*iso[...,3:],iso[...,3:]]).astype(np.float32)
    A=np.array([[k,0,P-k*P+dx],[0,k,P-k*P+dy]],np.float32)
    o=np.clip(cv2.warpAffine(p,A,(iso.shape[1],iso.shape[0]),flags=cv2.INTER_CUBIC),0,1); o[...,:3]/=np.maximum(o[...,3:],1e-4); return np.clip(o,0,1)

SILMAT={'claus':[((227,44),(24,28)),((303,45),(23,28))],'gunnar':[((193,46),(22,22)),((270,46),(21,22))],'sune':[((188,51),(29,32)),((282,51),(28,32))],
'rasmus':[((191.5,45),(27,30)),((289,45),(29,30))],'linnea':[((202,138),(25,25)),((283,138),(24,25))],'borje':[((211,53),(28,24)),((289,45),(27,24))],
'anders':[((183,35),(18,21)),((241,35),(18,21))],'ingrid':[((182,46),(28,31)),((278,46),(28,31))],'sven':[((192,50),(28,19)),((276,49),(28,19))],
'alfred':[((195,42),(23,24)),((270,42),(24,24))],'annika':[((204,50),(28,30)),((286,50),(27,30))]}

VARI={'es-korostin':'#ec4899','sarakevalitsin':'#38bdf8','muokkaaja':'#a3245b','eriyttaja':'#a3e635','nopeuttaja':'#e879f9','viikkopolku':'#38bdf8','nayttoprojekti':'#f59e0b'}


def es_korostin():
    c=VARI['es-korostin']; v,_,_=jaa('linnea'); v=ilman(v,[(0,0),(448,0),(448,109),(0,109)])
    v=alusta(varita(v,'#38bba3',c))
    a=svg(f'''<defs><radialGradient id="p" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff7c2"/><stop offset=".45" stop-color="#fde047"/><stop offset="1" stop-color="#ca8a04"/></radialGradient></defs>
<path d="M243 197 Q240 178 244 162" stroke="{T}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M243 195 Q240 178 244 162" stroke="#d13c86" stroke-width="3.500" fill="none"/>
<circle cx="244" cy="152" r="11" fill="url(#p)" stroke="{T}" stroke-width="4"/>''')
    v=paalle(a,v); v=paalle(v,a)
    s=claus_saksi(c,tussi('#fde047','#fff9c4','#d9a406','#f9409f','#ffa9d6'),(432,162),40,1.08)
    k,dx,dy=siirto('claus-vilkutus','linnea'); return v,sijoita(s,k,dx,dy)

def sarakevalitsin():
    c=VARI['sarakevalitsin']; v,_,_=jaa('sven'); v=varita(v,'#3b82f0',c)
    _,s,_=jaa('gunnar'); s=varita(s,'#f98b26',c); k,dx,dy=siirto('gunnar','sven')
    return alusta(v),alusta(s,dx,dy,k)

def kuulokkeet(iso,kansi,kaari,kuppi,oik,mikki,vari):
    """Sanka kuoren yli silmävarsien takaa, kuppi vasemmalle, oikea kuppi jää saksen taakse."""
    x,y=kuppi; u,w=oik
    e=svg(f'''<defs><linearGradient id="q" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c8aa0"/><stop offset=".5" stop-color="#475569"/><stop offset="1" stop-color="#1e293b"/></linearGradient></defs>
<g fill="none" stroke-linecap="round"><path d="{kaari}" stroke="{T}" stroke-width="17"/><path d="{kaari}" stroke="#475569" stroke-width="9"/><path d="{kaari}" stroke="#a9b6c8" stroke-width="2.500" transform="translate(-1 -2.500)"/>
<path d="{mikki}" stroke="{T}" stroke-width="9"/><path d="{mikki}" stroke="#64748b" stroke-width="3.500"/></g>
<g stroke="{T}" stroke-width="5"><ellipse cx="{u}" cy="{w}" rx="13" ry="21" fill="url(#q)"/><ellipse cx="{x+5}" cy="{y}" rx="16" ry="25" fill="#1e293b"/><ellipse cx="{x-3}" cy="{y}" rx="16" ry="25" fill="url(#q)"/></g>
<ellipse cx="{x-4}" cy="{y}" rx="8" ry="15" fill="{vari}" stroke="{T}" stroke-width="2.500"/><path d="M{x-8} {y-7} q2 -5 5 -5" stroke="#fff" stroke-opacity=".7" stroke-width="2.500" fill="none" stroke-linecap="round"/>''')
    m=mikki.split()[-2:]; e=paalle(e,svg(f'<ellipse cx="{m[0]}" cy="{m[1]}" rx="8" ry="6.500" fill="#334155" stroke="{T}" stroke-width="4"/>'))
    return paalle(paalle(iso,e),alusta(kansi))

def muokkaaja():
    c=VARI['muokkaaja']; v,_,_=jaa('annika'); v=varita(v,'#6db8f5',c,harmaa=(.002,.01))
    v=kuulokkeet(alusta(v),alue(v,[(150,0),(350,0),(350,75),(295,80),(293,105),(262,105),(260,80),(232,80),(231,108),(203,108),(200,80),(150,75)]),'M126 142 C140 70 345 62 366 140',(124,158),(366,156),'M128 178 C136 203 170 206 208 196','#fb7185')
    s=claus_saksi(c,lappari('#cbd5e1','#e2e8f0','#94a3b8',('#e0f2fe','#7dd3fc'),'<g stroke="#0c4a6e" stroke-width="6" stroke-linecap="round"><path d="M-14 -80 H40 M-14 -60 H40 M-14 -40 H22"/></g><g stroke="#be185d" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M-42 -80 l5 5 l9 -11 M-42 -60 l5 5 l9 -11"/></g>'),(449,142),14,.9)
    k,dx,dy=siirto('claus-vilkutus','annika'); return v,sijoita(s,k,dx,dy)

def eriyttaja():
    c=VARI['eriyttaja']; v,_,_=jaa('alfred'); sh=v.shape[:2]
    rus=maski(sh,[(188,205),(300,205),(300,266),(188,266)]); L=v[...,:3]@np.array([.3,.59,.11])
    _,C,h=lch(v[...,:3]); pink=(C>.06)&(rus>0); pink=ndi.binary_dilation(ndi.binary_closing(pink,iterations=5),iterations=7)&(ndi.distance_transform_edt(v[...,3]>.5)>5)
    tun=(~ndi.binary_dilation(pink,iterations=2))&(L>.45)&(v[...,3]>.99); m=ndi.gaussian_filter(pink.astype(np.float32),2.0)[...,None]
    suu=ell(sh,(223,185),(33,10)); v=varita(v,'#c3c6d6',c,suu*0,SILMAT['alfred'])
    q,_,_=jaa('annika'); q=alusta(varita(q,'#6db8f5',c),-5,-2)[P:P+sh[0],P:P+sh[1]]
    ero=taytto(v[...,:3]-q[...,:3],tun&~ndi.binary_dilation(pink,iterations=4)); q[...,:3]=np.clip(q[...,:3]+ero,0,1); v[...,:3]=v[...,:3]*(1-m)+q[...,:3]*m
    b=lataa('sune'); b=varita(b,'#f7c50d',c); b=alue(b,[(139,150),(146,128),(170,110),(192,104),(192,92),(214,92),(214,104),(255,104),(255,92),(280,92),(280,104),(300,116),(319,136),(320,152),(290,160),(230,162),(160,158)])
    silmat=alue(v,[(150,0),(320,0),(320,60),(287,75),(282,99),(252,99),(255,75),(218,70),(214,99),(186,99),(190,70),(150,60)])
    iso=alusta(v); iso=paalle(iso,alusta(b,-3,-13)); iso=paalle(iso,alusta(silmat))
    r=''.join(f'<circle cx="{x}" cy="{y}" r="29" fill="#fff" fill-opacity=".10" stroke="{T}" stroke-width="9"/><circle cx="{x}" cy="{y}" r="29" fill="none" stroke="#5b3fa8" stroke-width="4"/><path d="M{x-25} {y-15} A29 29 0 0 1 {x-8} {y-28}" stroke="#c4b5fd" stroke-width="2.500" fill="none" stroke-linecap="round"/>' for x,y in ((195,42),(270,42)))
    iso=paalle(iso,svg(f'<path d="M223 38 Q232 31 242 38" stroke="{T}" stroke-width="9" fill="none"/><path d="M223 38 Q232 31 242 38" stroke="#5b3fa8" stroke-width="4" fill="none"/>'+r))
    s=claus_saksi(c,tussi('#8b5cf6','#c4b5fd','#5b21b6','#22d3ee','#a5f3fc'),(432,162),34,1.05)
    k,dx,dy=siirto('claus-vilkutus','alfred'); return iso,sijoita(s,k,dx,dy)

def nopeuttaja():
    c=VARI['nopeuttaja']; v,_,_=jaa('kaj'); v=varita(v,'#21d3dc',c)
    _,s,_=jaa('anders'); s=varita(s,'#2fd67b',c); k,dx,dy=siirto('anders','kaj')
    v=kuulokkeet(alusta(v),alue(v,[(150,0),(350,0),(350,70),(302,72),(303,112),(266,112),(268,72),(242,72),(242,112),(202,112),(205,72),(150,70)]),'M116 140 C135 68 345 62 368 140',(114,156),(368,156),'M118 176 C126 206 165 212 212 202','#fde047'); return v,alusta(s,dx,dy,k)

def viikkopolku():
    c=VARI['viikkopolku']; im,s,_=jaa('ingrid'); sh=im.shape[:2]
    v=varita(im,'#f5a0a6',c,ndi.gaussian_filter((ell(sh,(240,203),(25,11))*((im[...,:3]@np.array([.3,.59,.11]))<.52)).astype(np.float32),.6))
    lippu=maski(sh,[(362,166),(372,10),(485,10),(485,112),(395,112),(377,168)]); s1=varita(s,'#f5a0a6',c,lippu)
    s2=varita(s,'#f0729a','#fb5a5a',1-lippu); s=np.where(lippu[...,None]>.5,s2,s1)
    iso=alusta(v); hv='#fb7185'
    e=svg(f'''<defs><linearGradient id="h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9aa8"/><stop offset=".5" stop-color="#fb6a7e"/><stop offset="1" stop-color="#c93a55"/></linearGradient></defs>
<g fill="url(#h)" stroke="{T}" stroke-width="4.500" stroke-linejoin="round"><path d="M262 256 L254 303 L266 298 L274 308 L282 299 L292 303 L290 252Z"/>
<path d="M174 224 Q236 256 306 226 L299 254 Q250 276 212 262 Q204 250 188 242Z"/><path d="M256 240 Q274 232 292 238 Q299 252 290 264 Q272 270 258 262 Q250 250 256 240Z"/></g>
<path d="M186 234 Q236 258 298 236" stroke="#ffd0d7" stroke-width="3" fill="none" stroke-linecap="round" stroke-opacity=".8"/>''')
    t=svg(f'''<g fill="none" stroke-linecap="round"><g stroke="{T}" stroke-width="10"><path d="M222 104 Q212 86 220 72"/><path d="M228 103 Q226 82 238 70"/><path d="M234 104 Q238 88 250 86"/></g><g stroke="#f5ecd9" stroke-width="4.500"><path d="M222 104 Q212 86 220 72"/><path d="M228 103 Q226 82 238 70"/><path d="M234 104 Q238 88 250 86"/></g></g>''')
    iso=paalle(paalle(t,iso),e); return iso,alusta(s)

def nayttoprojekti():
    c=VARI['nayttoprojekti']; v,_,_=jaa('anders'); v=varita(v,'#2fd67b',c); sh=v.shape[:2]
    sp=[(140,0),(265,0),(265,60),(249,66),(247,92),(226,92),(228,64),(205,62),(202,92),(178,92),(180,64),(140,60)]
    silmat=alue(v,sp); v=ilman(v,[(140,0),(265,0),(265,76),(140,76)])
    g=lataa('gunnar'); gs=maski(g.shape[:2],[(186,70),(209,70),(209,89),(186,89)])+maski(g.shape[:2],[(255,70),(277,70),(277,90),(255,90)])
    g=varita(g,'#f98b26',c,1-np.clip(gs,0,1))
    ky=alue(g,[(95,192),(94,172),(110,150),(118,120),(140,98),(170,84),(186,80),(188,78),(207,78),(209,79),(255,79),(257,78),(275,78),(278,83),(300,96),(318,118),(330,136),(345,152),(344,166),(330,168),(290,152),(220,150),(160,162),(120,186),(106,194)])
    iso=alusta(v); iso=paalle(iso,alusta(ky,18,-4,.84)); iso=paalle(iso,alusta(silmat,-32,-32,1.16))
    s=claus_saksi(c,lappari('#334155','#64748b','#1e293b',('#0f172a','#1e3a5f'),'<g fill="none" stroke="#a3e635" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="M-24 -76 L-40 -59 L-24 -42 M24 -76 L40 -59 L24 -42"/><path d="M8 -80 L-8 -38" stroke="#22d3ee"/></g>'),(449,142),14,.9)
    k,dx,dy=siirto('claus-vilkutus','anders'); return iso,sijoita(s,k,dx,dy)

KAIKKI={'es-korostin':es_korostin,'sarakevalitsin':sarakevalitsin,'muokkaaja':muokkaaja,'eriyttaja':eriyttaja,'nopeuttaja':nopeuttaja,'viikkopolku':viikkopolku,'nayttoprojekti':nayttoprojekti}

# ---------------------------------------------------------------- 3. liike

LUOMI={'claus':'#ee5630','gunnar':'#ee8b33','sune':'#efc02c','rasmus':'#dba36c','linnea':'#35a890','borje':'#a873d6',
'es-korostin':'#e2579f','sarakevalitsin':'#4db5ee','muokkaaja':'#9c3560','eriyttaja':'#96d83a','nopeuttaja':'#322f33','viikkopolku':'#5cb9ee','nayttoprojekti':'#eda130'}

POHJA={'es-korostin':'linnea','sarakevalitsin':'sven','muokkaaja':'annika','eriyttaja':'alfred','nopeuttaja':'kaj','viikkopolku':'ingrid','nayttoprojekti':'anders'}
# silmien jakso, saksen jakso, viiveet, saksen heilahduksen laajuus asteina, kumpi silmä iskee

TAHTI={'claus':(9.6,6.4,-2.1,-1.2,9,1),'gunnar':(11.2,8.6,-6.4,-3.0,7,0),'sune':(10.4,7.8,-.8,-5.2,8,1),'rasmus':(8.8,7.0,-4.9,-2.6,8,0),'linnea':(9.9,8.2,-7.3,-.6,9,1),'borje':(12.0,7.4,-3.3,-4.3,8,0),
'es-korostin':(8.6,6.2,-1.4,-2.2,10,1),'sarakevalitsin':(10.8,8.4,-5.5,-6.0,7,0),'muokkaaja':(9.3,7.6,-3.7,-.4,7,1),'eriyttaja':(11.0,7.2,-8.2,-3.6,9,0),'nopeuttaja':(8.2,5.6,-2.9,-1.7,9,1),'viikkopolku':(10.0,8.0,-1.0,-4.8,9,1),'nayttoprojekti':(9.0,6.8,-6.1,-2.9,8,0)}

LEV=168

def pieni(a,k):
    w,h=max(1,round(a.shape[1]*k)),max(1,round(a.shape[0]*k)); p=np.dstack([a[...,:3]*a[...,3:],a[...,3:]])
    c=[np.asarray(Image.fromarray(p[...,i].astype(np.float32)).resize((w,h),Image.LANCZOS)) for i in range(4)]
    o=np.clip(np.stack(c,-1),0,1); o[...,:3]/=np.maximum(o[...,3:],1e-3); return kuva(o)

def uri(im,q=84):
    b=io.BytesIO(); im.save(b,'WEBP',quality=q,alpha_quality=88,method=6); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()

def laatikko(a):
    y,x=np.where(a[...,3]>.02); return x.min(),y.min(),x.max()+1,y.max()+1

def tumma(h,k): c=hx(h)*k; return '#%02x%02x%02x'%tuple(int(round(v*255)) for v in np.clip(c,0,1))

def kerrokset(n):
    if n in KAIKKI: return KAIKKI[n]()
    v,s,_=jaa(n); return alusta(v),alusta(s)

def animoi(n,v,s):
    pohja=POHJA.get(n,n); ts,tk,ds,dk,kul,isku=TAHTI[n]
    x0,x1,y0,y1=SAKSI[pohja]; niv=(x0+.36*(x1-x0)+P,y1-.07*(y1-y0)+P)
    # rajaus: vartalo ja saksi kaikissa asennoissa
    ys,xs=np.where(s[...,3]>.02); pts=np.c_[xs,ys]-niv; bb=[laatikko(v),laatikko(s)]
    for a in (-kul,kul*.75):
        t=np.radians(a); q=pts@np.array([[np.cos(t),np.sin(t)],[-np.sin(t),np.cos(t)]])+niv; bb.append((*q.min(0),*q.max(0)))
    bb=np.array(bb); X0,Y0,X1,Y1=bb[:,0].min()-3,bb[:,1].min()-6,bb[:,2].max()+3,bb[:,3].max()+2
    k=LEV/(X1-X0); H=round((Y1-Y0)*k,1); f=lambda x:('%.1f'%x).rstrip('0').rstrip('.')
    def osa(a):
        l=laatikko(a); l=(max(0,l[0]-2),max(0,l[1]-2),l[2]+2,l[3]+2); im=pieni(a[l[1]:l[3],l[0]:l[2]],k)
        return f'<image x="{f((l[0]-X0)*k)}" y="{f((l[1]-Y0)*k)}" width="{im.width}" height="{im.height}" href="{uri(im)}"/>'
    nx,ny=(niv[0]-X0)*k,(niv[1]-Y0)*k
    # silmät
    if n=='nopeuttaja': S=[((236.5,43.5),(23,9)),((309,43.5),(23,9))]
    else: S=SILMAT[pohja]
    if n=='nayttoprojekti': S=[((c[0]*1.16-32,c[1]*1.16-32),(r[0]*1.16,r[1]*1.16)) for c,r in S]
    lisa={'nayttoprojekti':3.2,'muokkaaja':3,'sarakevalitsin':0,'eriyttaja':1.5,'sune':1.5}.get(n,2.2)
    if n not in('nopeuttaja','sarakevalitsin'): S=[((c[0],c[1]+.7),(r[0]+lisa,r[1]+lisa)) for c,r in S]
    lv=LUOMI[n]; d='';clip='';el=''
    for i,(c,r) in enumerate(S):
        cx,cy,rx,ry=(c[0]+P-X0)*k,(c[1]+P-Y0)*k,r[0]*k,r[1]*k
        if n=='nopeuttaja':
            clip+=f'<clipPath id="c{i}"><rect x="{f(cx-rx)}" y="{f(cy-ry)}" width="{f(2*rx)}" height="{f(2*ry)}"/></clipPath>'
            el+=f'<g clip-path="url(#c{i})"><g class="y y{i}"><path d="M{f(cx-rx)} {f(cy-ry)}h{f(2*rx)}v{f(2*ry)}h{f(-2*rx)}z" fill="{lv}"/><path d="M{f(cx-rx*.75)} {f(cy)}H{f(cx+rx*.75)}" stroke="#e879f9" stroke-width=".9" stroke-linecap="round"/></g></g>'
            continue
        muoto=f'<ellipse cx="{f(cx)}" cy="{f(cy)}" rx="{f(rx)}" ry="{f(ry)}"'
        if n=='sarakevalitsin':
            ry*=1.12; cy+=ry*.03
            muoto=f'<path d="M{f(cx-rx)} {f(cy-ry)}H{f(cx+rx)}V{f(cy+ry*.1)}Q{f(cx+rx*.95)} {f(cy+ry)} {f(cx+rx*.35)} {f(cy+ry)}H{f(cx-rx*.35)}Q{f(cx-rx*.95)} {f(cy+ry)} {f(cx-rx)} {f(cy+ry*.1)}z"'
        clip+=f'<clipPath id="c{i}">{muoto}/></clipPath>'
        m=cy+ry*.22; b=ry*.32; L,R=cx-rx-1,cx+rx+1
        el+=(f'<g clip-path="url(#c{i})"><path class="a a{i}" d="M{f(L)} {f(cy+ry+1)}V{f(m-1)}H{f(R)}V{f(cy+ry+1)}z" fill="{tumma(lv,.82)}"/>'
             f'<g class="y y{i}"><path d="M{f(L)} {f(cy-ry-1)}H{f(R)}V{f(m)}Q{f(cx)} {f(m+2*b)} {f(L)} {f(m)}z" fill="url(#l)" stroke="#1a100e" stroke-width="1.5"/>'
             f'<ellipse cx="{f(cx-rx*.35)}" cy="{f(cy-ry*.5)}" rx="{f(rx*.22)}" ry="{f(ry*.14)}" fill="#fff" fill-opacity=".45" transform="rotate(-25 {f(cx-rx*.35)} {f(cy-ry*.5)})"/></g></g>{muoto} class="r r{i}" fill="none" stroke="#1a100e" stroke-width="1.3"/>')
    ryy=max(r[1] for _,r in S)*k; up=-(ryy*2+2.5); dn=ryy*1.1+2
    kiinni='transform:none'; auki=f'transform:translateY({f(up)}px)'; aauki=f'transform:translateY({f(dn)}px)'
    w=.075/ts*100   # luomen liike 0,075 s suuntaansa
    def kf(nimi,hetket,lepo,isku_):
        o=f'@keyframes {nimi}{{0%,'
        for a,kesto in hetket: o+=f'{a:.2f}%{{{lepo}}}{a+w:.2f}%,{a+w+kesto/ts*100:.2f}%{{{isku_}}}{a+2*w+kesto/ts*100:.2f}%,'
        return o+f'100%{{{lepo}}}}}'
    if n=='viikkopolku':   # levolliset silmät: kiinni, kurkistaa välillä
        hm=[(18,.9),(58,1.3)]; hi=[(18,.9),(58,.5)]; lep=(kiinni,kiinni); tap=(auki,aauki)
    else:
        hm=[(20,.03),(56,.03)]; hi=hm+[(86,.28)]; lep=(auki,aauki); tap=(kiinni,kiinni)
    rl=1 if n=='viikkopolku' else 0
    css=(f'.y{{{lep[0]};animation:s{1-isku} {ts}s {ds}s linear infinite}}.a{{{lep[1]};animation:t{1-isku} {ts}s {ds}s linear infinite}}'
         f'.r{{opacity:{rl};animation:u{1-isku} {ts}s {ds}s linear infinite}}.r{isku}{{animation-name:u{isku}}}'
         +kf(f'u{1-isku}',hm,f'opacity:{rl}',f'opacity:{1-rl}')+kf(f'u{isku}',hi,f'opacity:{rl}',f'opacity:{1-rl}')+
         f'.y{isku}{{animation-name:s{isku}}}.a{isku}{{animation-name:t{isku}}}'
         +kf(f's{1-isku}',hm,lep[0],tap[0])+kf(f's{isku}',hi,lep[0],tap[0])+kf(f't{1-isku}',hm,lep[1],tap[1])+kf(f't{isku}',hi,lep[1],tap[1])
         +f'.k{{transform-origin:{f(nx)}px {f(ny)}px;animation:k {tk}s {dk}s ease-in-out infinite}}'
         f'@keyframes k{{0%,58%,100%{{transform:rotate(0)}}64%{{transform:rotate({-kul}deg)}}71%{{transform:rotate({f(kul*.75)}deg)}}78%{{transform:rotate({f(-kul*.7)}deg)}}86%{{transform:rotate({f(kul*.3)}deg)}}}}'
         f'.v{{transform-origin:{f(LEV/2)}px {f(H)}px;animation:v {f(ts*.36)}s {ds}s ease-in-out infinite}}@keyframes v{{50%{{transform:scale(1.006,.984)}}}}'
         '@media (prefers-reduced-motion:reduce){*{animation:none!important}}')
    d=f'<linearGradient id="l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{tumma(lv,1.12)}"/><stop offset="1" stop-color="{tumma(lv,.93)}"/></linearGradient>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {LEV} {f(H)}" width="{LEV}" height="{f(H)}"><style>{css}</style><defs>{d}{clip}</defs><g class="v">{osa(v)}{el}<g class="k">{osa(s)}</g></g></svg>\n'

def rajaa(a,mar=.02):
    l=laatikko(a); m=round(max(l[2]-l[0],l[3]-l[1])*mar); o=np.zeros((l[3]-l[1]+2*m,l[2]-l[0]+2*m,4),np.float32); o[m:-m,m:-m]=a[l[1]:l[3],l[0]:l[2]]; return kuva(o)

if __name__=='__main__':
    os.makedirs(ARGS.ulos,exist_ok=True)
    for n in TAHTI:
        v,s=kerrokset(n); t=animoi(n,v,s)
        with open(os.path.join(ARGS.ulos,f'{n}-pieni.svg'),'w') as f: f.write(t)
        print(f'{n}-pieni.svg {len(t)/1000:.1f} kB')
        if ARGS.isot and n in KAIKKI:
            k=os.path.expanduser(ARGS.isot); os.makedirs(k,exist_ok=True); i=rajaa(paalle(v,s))
            i.save(os.path.join(k,f'{n}.webp'),quality=92,method=6); print('  iso',i.size)
