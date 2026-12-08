"""Grafikleri üretir: python3 grafikler/grafikler.py  (repo kökünden)"""
import os
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "grafikler")
d = pd.read_csv(os.path.join(ROOT, "data", "olcumler_uzun.csv"), encoding="utf-8-sig")

plt.rcParams.update({
    "font.family": "Liberation Sans", "font.size": 10,
    "axes.linewidth": 0.8, "axes.edgecolor": "black",
    "xtick.direction": "in", "ytick.direction": "in",
    "xtick.top": True, "ytick.right": True,
    "legend.frameon": True, "legend.edgecolor": "black", "legend.fancybox": False,
    "legend.framealpha": 1, "grid.color": "#d9d9d9", "grid.linewidth": 0.6,
})
STIL = {  # renk, işaret
    "Kaplamasız": ("#555555", "o"),
    "Loctite": ("#d55e00", "s"),
    "Tuflok": ("#0072b2", "^"),
}

# M2 numune 2 şüpheli: grafiklere alınmadı
d = d[~((d.Boyut == "M2") & (d.Numune == 2))]
tr = d[d.On_tork == "Var"].dropna(subset=["Breakaway_Nm"])

# ---------------- Şekil 1: breakaway - sıkma torku
fig, axs = plt.subplots(1, 3, figsize=(11, 3.6))
for ax, b in zip(axs, ["M2", "M2.5", "M3"]):
    g = tr[tr.Boyut == b]
    lo = min(g.Sikma_torku_Nm.min(), g.Breakaway_Nm.min()) * 0.9
    hi = max(g.Sikma_torku_Nm.max(), g.Breakaway_Nm.max()) * 1.05
    ax.plot([lo, hi], [lo, hi], color="black", lw=0.7, ls="--", label="B = T")
    for k, (c, m) in STIL.items():
        x = g[g.Kaplama == k]
        ax.plot(x.Sikma_torku_Nm, x.Breakaway_Nm, ls="none", marker=m, ms=6,
                mfc=c, mec=c, label=k)
    ax.set_xlim(lo, hi); ax.set_ylim(lo, hi)
    ax.set_title(b)
    ax.set_xlabel("Sıkma torku T (Nm)")
    ax.grid(True)
axs[0].set_ylabel("Breakaway torku B (Nm)")
axs[0].legend(loc="upper left", fontsize=8.5)
fig.tight_layout()
fig.savefig(os.path.join(OUT, "1_breakaway_vs_tork.png"), dpi=200)
plt.close(fig)

# ---------------- analiz değerleri (nominal tork)
rows = []
for (b, n), g in tr.groupby(["Boyut", "Numune"]):
    def ort(k, lv, c):
        return g[(g.Kaplama == k) & (g.Tork_seviyesi == lv)][c].mean()
    T = ort("Kaplamasız", "Nominal", "Sikma_torku_Nm")
    kS = ort("Kaplamasız", "Nominal", "Breakaway_Nm") / T
    kL = ort("Loctite", "Nominal", "Breakaway_Nm") / ort("Loctite", "Nominal", "Sikma_torku_Nm")
    kT = ort("Tuflok", "Nominal", "Breakaway_Nm") / ort("Tuflok", "Nominal", "Sikma_torku_Nm")
    yama = d[(d.Boyut == b) & (d.Numune == n) & (d.Kaplama == "Tuflok") & (d.On_tork == "Yok")].Breakaway_Nm.mean()
    rows.append(dict(etiket=f"{b} / {n}", T=T, L=(kS / kL - 1) * 100, TFb=(kS / kT - 1) * 100,
                     TFp=yama / T * 100 if yama == yama else np.nan, yama=yama,
                     BS=ort("Kaplamasız", "Nominal", "Breakaway_Nm"),
                     BT=ort("Tuflok", "Nominal", "Breakaway_Nm")))
a = pd.DataFrame(rows)

# ---------------- Şekil 2: gerekli tork farkı
fig, ax = plt.subplots(figsize=(7.5, 3.8))
x = np.arange(len(a)); w = 0.25
seriler = [("L", "Loctite (aynı breakaway)", "#d55e00"),
           ("TFb", "Tuflok (aynı breakaway)", "#0072b2"),
           ("TFp", "Tuflok (aynı ön yük)", "#8fc1e3")]
for i, (c, lab, renk) in enumerate(seriler):
    v = a[c].values; xs = x + (i - 1) * w; ok = ~np.isnan(v)
    ax.bar(xs[ok], v[ok], w, color=renk, edgecolor="black", lw=0.6, label=lab)
    for xx, vv in zip(xs[ok], v[ok]):
        ax.text(xx, vv + (0.8 if vv >= 0 else -0.8), f"{vv:.0f}", ha="center",
                va="bottom" if vv >= 0 else "top", fontsize=8)
ax.axhline(0, color="black", lw=0.8)
ax.set_xticks(x, a.etiket)
ax.set_xlabel("Boyut / numune")
ax.set_ylabel("Tork farkı (%)")
ax.set_ylim(-25, 35)
ax.grid(True, axis="y"); ax.set_axisbelow(True)
ax.legend(loc="upper left", fontsize=8.5)
fig.tight_layout()
fig.savefig(os.path.join(OUT, "2_gerekli_tork_farki.png"), dpi=200)
plt.close(fig)

# ---------------- Şekil 3: Tuflok breakaway bileşenleri
b3 = a.dropna(subset=["yama"]).reset_index(drop=True)
fig, ax = plt.subplots(figsize=(7.5, 3.8))
x = np.arange(len(b3)); w = 0.35
ax.bar(x - w / 2, b3.BS, w, color="#555555", edgecolor="black", lw=0.6, label="Kaplamasız")
ax.bar(x + w / 2, b3.BT - b3.yama, w, color="#0072b2", edgecolor="black", lw=0.6,
       label="Tuflok, ön yük payı")
ax.bar(x + w / 2, b3.yama, w, bottom=b3.BT - b3.yama, color="#8fc1e3", edgecolor="black", lw=0.6,
       label="Tuflok, yama direnci")
ax.set_xticks(x, [f"{e}\nT = {t:.2f} Nm" for e, t in zip(b3.etiket, b3["T"])])
ax.set_ylabel("Breakaway torku (Nm)")
ax.set_ylim(0, b3.BS.max() * 1.3)
ax.grid(True, axis="y"); ax.set_axisbelow(True)
ax.legend(loc="upper left", fontsize=8.5)
fig.tight_layout()
fig.savefig(os.path.join(OUT, "3_tuflok_breakaway_bilesenleri.png"), dpi=200)
plt.close(fig)
print(a.round(2).to_string())
