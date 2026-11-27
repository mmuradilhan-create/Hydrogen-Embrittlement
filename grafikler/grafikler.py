import pandas as pd, numpy as np, matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
d=pd.read_csv('/home/user/Hydrogen-Embrittlement/data/olcumler_uzun.csv',encoding='utf-8-sig')
OUT='/home/user/Hydrogen-Embrittlement/grafikler/'
COL={"Kaplamasız":"#00b894","Loctite":"#f47230","Tuflok":"#257de0"}
TXT="#191919"; SUB="#666666"; GRID="#e6e6e6"
plt.rcParams.update({"font.family":"DejaVu Sans","font.size":10,"axes.edgecolor":"#bdbdbd","axes.labelcolor":TXT,
  "xtick.color":SUB,"ytick.color":SUB,"axes.spines.top":False,"axes.spines.right":False})
d['sus']=(d.Boyut=='M2')&(d.Numune==2)
tr=d[(d.On_tork=='Var')].dropna(subset=['Breakaway_Nm'])

# ---- 1: breakaway vs sıkma torku, boyut başına
fig,axs=plt.subplots(1,3,figsize=(13,4.6))
for ax,b in zip(axs,['M2','M2.5','M3']):
    g=tr[tr.Boyut==b]
    lo,hi=g.Sikma_torku_Nm.min()*0.9,g.Sikma_torku_Nm.max()*1.08
    ax.plot([0,3],[0,3],color="#9e9e9e",lw=1,ls="--",zorder=1)
    for k in ["Kaplamasız","Loctite","Tuflok"]:
        x=g[(g.Kaplama==k)&~g.sus]; s=g[(g.Kaplama==k)&g.sus]
        ax.scatter(x.Sikma_torku_Nm,x.Breakaway_Nm,s=55,color=COL[k],edgecolor="white",lw=1.5,zorder=(4 if k=="Kaplamasız" else 3),label=k)
        if len(s): ax.scatter(s.Sikma_torku_Nm,s.Breakaway_Nm,s=55,facecolor="none",edgecolor=COL[k],lw=1.5,zorder=3)
    ys=g.Breakaway_Nm; ax.set_xlim(lo,hi); ax.set_ylim(min(ys.min(),lo)*0.85,max(ys.max(),hi)*1.05)
    ax.set_title(b,loc="left",fontweight="bold",color=TXT); ax.grid(color=GRID,lw=0.8); ax.set_axisbelow(True)
    ax.set_xlabel("Sıkma torku [Nm]")
    ax.text(hi*0.985,hi*0.965,"breakaway = sıkma",color=SUB,fontsize=8,ha="right",va="top",rotation=0)
axs[0].set_ylabel("Breakaway [Nm]")
axs[0].legend(frameon=False,loc="upper left")
axs[0].text(0.02,0.62,"İçi boş = M2 numune 2\n(şüpheli, analize dahil değil)",transform=axs[0].transAxes,fontsize=8,color=SUB)
fig.suptitle("Aynı sıkma torkunda breakaway — Loctite çizginin üstünde, Tuflok çoğunlukla kaplamasızın altında",x=0.01,ha="left",fontsize=12,fontweight="bold",color=TXT)
fig.tight_layout(rect=(0,0,1,0.94)); fig.savefig(OUT+"1_breakaway_vs_tork.png",dpi=200); plt.close()

# ---- analiz değerleri
rows=[]
for (b,n),g in tr[~tr.sus].groupby(['Boyut','Numune']):
    def m(k,lv,c): return g[(g.Kaplama==k)&(g.Tork_seviyesi==lv)][c].mean()
    T=m("Kaplamasız","Nominal","Sikma_torku_Nm")
    kS=m("Kaplamasız","Nominal","Breakaway_Nm")/T
    kL=m("Loctite","Nominal","Breakaway_Nm")/m("Loctite","Nominal","Sikma_torku_Nm")
    kT=m("Tuflok","Nominal","Breakaway_Nm")/m("Tuflok","Nominal","Sikma_torku_Nm")
    pv=d[(d.Boyut==b)&(d.Numune==n)&(d.Kaplama=="Tuflok")&(d.On_tork=="Yok")].Breakaway_Nm.mean()
    rows.append(dict(lab=f"{b} #{n}",b=b,T=T,L=kS/kL-1,TFb=kS/kT-1,TFp=pv/T if pv==pv else np.nan,pv=pv,
                     BS=m("Kaplamasız","Nominal","Breakaway_Nm"),BT=m("Tuflok","Nominal","Breakaway_Nm")))
a=pd.DataFrame(rows); print(a.round(3))

# ---- 2: gerekli tork farkı
fig,ax=plt.subplots(figsize=(10,4.8))
x=np.arange(len(a)); w=0.26
ser=[("L","Loctite — aynı breakaway için",COL["Loctite"],None),
     ("TFb","Tuflok — aynı breakaway için",COL["Tuflok"],None),
     ("TFp","Tuflok — aynı ön yük için (T + yama torku)",COL["Tuflok"],"///")]
for i,(c,lab,col,h) in enumerate(ser):
    v=a[c].values*100; xs=x+(i-1)*w
    ok=~np.isnan(v)
    bars=ax.bar(xs[ok],v[ok],w-0.03,color=("white" if h else col),edgecolor=col,hatch=h,lw=1.5 if h else 0,label=lab,zorder=3)
    for xx,vv in zip(xs[ok],v[ok]):
        ax.text(xx,vv+(1 if vv>=0 else -1),f"{vv:+.0f}%",ha="center",va="bottom" if vv>=0 else "top",fontsize=8.5,color=TXT)
    for xx in xs[~ok]: ax.text(xx,1,"veri\nyok",ha="center",va="bottom",fontsize=7.5,color=SUB)
ax.axhline(0,color="#9e9e9e",lw=1)
ax.set_xticks(x,a.lab); ax.set_ylabel("Kaplamasız nominal torka göre fark [%]")
ax.grid(axis="y",color=GRID,lw=0.8); ax.set_axisbelow(True); ax.set_ylim(-25,35)
ax.legend(frameon=False,loc="upper left",fontsize=9)
ax.set_title("Kaplamasız bağlantıyla eşdeğer olmak için gereken sıkma torku farkı",loc="left",fontweight="bold",color=TXT)
fig.text(0.01,0.01,"Negatif = daha az tork yeterli. M2 numune 2 hariç. Tuflok ön torksuz ölçümü M2'de yok.",fontsize=8,color=SUB)
fig.tight_layout(rect=(0,0.03,1,1)); fig.savefig(OUT+"2_gerekli_tork_farki.png",dpi=200); plt.close()

# ---- 3: breakaway bileşenleri (mekanizma)
b2=a.dropna(subset=["pv"])
fig,ax=plt.subplots(figsize=(10,5.2))
y=np.arange(len(b2))*1.0; h=0.34
ax.barh(y-h/2-0.02,b2.BS,h,color=COL["Kaplamasız"],label="Kaplamasız breakaway",zorder=3)
ax.barh(y+h/2+0.02,b2.BT-b2.pv,h,color=COL["Tuflok"],label="Tuflok — ön yükten gelen kısım (tahmini)",zorder=3)
ax.barh(y+h/2+0.02,b2.pv,h,left=b2.BT-b2.pv+0.01,color="white",edgecolor=COL["Tuflok"],hatch="///",lw=1.5,label="Tuflok — yamanın kendi direnci",zorder=3)
for yy,(_,r) in zip(y,b2.iterrows()):
    ax.text(r.BS+0.02,yy-h/2-0.02,f"{r.BS:.2f}",va="center",fontsize=8.5,color=TXT)
    ax.text(r.BT+0.03,yy+h/2+0.02,f"{r.BT:.2f}  (ön yük kısmı ≈ {r.BT-r.pv:.2f})",va="center",fontsize=8.5,color=TXT)
ax.set_yticks(y,[f"{l}\nT = {t:.2f} Nm" for l,t in zip(b2.lab,b2["T"])]); ax.invert_yaxis()
ax.set_xlabel("Breakaway [Nm]"); ax.grid(axis="x",color=GRID,lw=0.8); ax.set_axisbelow(True)
ax.set_xlim(0,b2.BS.max()*1.45)
ax.legend(frameon=False,loc="upper center",bbox_to_anchor=(0.45,-0.16),ncol=3,fontsize=9)
ax.set_title("Aynı torkta Tuflok breakaway'i benzer görünse de bir kısmı yamadan geliyor",loc="left",fontweight="bold",color=TXT)
fig.text(0.01,0.01,"Yama direnci = aynı numunedeki ön torksuz Tuflok breakaway ortalaması. Ön yük kısmı = Tuflok breakaway − yama direnci (yaklaşım).",fontsize=8,color=SUB)
fig.tight_layout(rect=(0,0.02,1,1)); fig.savefig(OUT+"3_tuflok_breakaway_bilesenleri.png",dpi=200); plt.close()
