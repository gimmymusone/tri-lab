"""Genera il disegno «corsie del lavoro» della sezione Servizi (home) e lo inserisce in index.html.

Due versioni dagli stessi dati: orizzontale (desktop) e verticale (telefono); il CSS ne mostra una.
Visibilità per passo: data-f = compare dal passo f, data-u = resta fino al passo u (passi 1–5).
La gestisce assets/company-brain.js. Uso, dalla cartella del sito:
    /usr/bin/python3 tools/genera_corsie.py
"""
from pathlib import Path
import re

LANES = [("Commerciale", "MR", "Marta"), ("Operations", "LB", "Luca"), ("Amministrazione", "GA", "Giulia")]
# nome, corsia, tempo oggi, tempo ridisegnato, collo di bottiglia
TASKS = [("Richiesta", 0, "1 g", "2 h", False), ("Preventivo", 0, "4 g", "10 min", True),
         ("Ordine", 1, "1 g", "1 h", False), ("Consegna", 1, "3 g", "3 g", False), ("Fattura", 2, "2 g", "auto", True)]


def V(f=1, u=None):
    return f' data-f="{f}"' + (f' data-u="{u}"' if u else "")


def T(x, y, s, c, a="middle"):
    return f'<text x="{x}" y="{y}" class="{c}" text-anchor="{a}">{s}</text>'


def av(x, y, ini, r=12):
    return f'<circle cx="{x}" cy="{y}" r="{r}" class="sw-av"/>' + T(x, y + 3.5, ini, "sw-avt")


def task(cx, cy, w, h, t):
    nome, lane, oggi, dopo, bad = t
    x, y = cx - w / 2, cy - h / 2
    out = [f'<g class="sw-task{" sw-bad" if bad else ""}">',
           f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" class="sw-box"/>',
           T(cx, cy - 3, nome, "sw-tn"),
           f'<g{V(1, 1)}>' + T(cx, cy + 13, oggi, "sw-ko" if bad else "sw-tm") + "</g>",
           f'<g{V(2)}>' + T(cx, cy + 13, dopo, "sw-ok" if bad else "sw-tm") + "</g>"]
    if bad:
        out.append(f'<rect x="{x - 4}" y="{y - 4}" width="{w + 8}" height="{h + 8}" rx="15" class="sw-pulse"{V(1, 1)}/>')
        out.append(f'<g class="sw-ai"{V(2)}><circle cx="{x + w}" cy="{y}" r="11"/>' + T(x + w, y + 4, "✦", "sw-ait") + "</g>")
    out.append(f'<g{V(3)}>' + av(x + 2, y + h, LANES[lane][1], 9) + "</g>")
    out.append("</g>")
    return "".join(out)


def total(x, y, wbar):
    return (f'<g class="sw-tot">' + T(x, y + 12, "Dall’ordine all’incasso", "sw-lab", "start")
            + f'<rect x="{x + 172}" y="{y + 3}" width="{wbar}" height="10" rx="5" class="sw-bar0"/>'
            + f'<rect x="{x + 172}" y="{y + 3}" width="{wbar}" height="10" rx="5" class="sw-bar"/>'
            + f'<g{V(1, 1)}>' + T(x + 182 + wbar, y + 13, "11 giorni", "sw-kob", "start") + "</g>"
            + f'<g{V(2)}>' + T(x + 182 + wbar, y + 13, "4 giorni", "sw-okb", "start") + "</g></g>")


def kpis(x, y, w):
    g = 8
    a = (w - 2 * g) * .28
    b = (w - 2 * g) * .26
    c = w - a - b - 2 * g
    return (f'<g{V(5)}>'
            f'<rect x="{x}" y="{y}" width="{a}" height="30" rx="10" class="sw-chip"/>' + T(x + a / 2, y + 19, "Margine 24% ▲", "sw-cht")
            + f'<rect x="{x + a + g}" y="{y}" width="{b}" height="30" rx="10" class="sw-chip"/>' + T(x + a + g + b / 2, y + 19, "Preventivi 32% ▲", "sw-cht")
            + f'<rect x="{x + a + b + 2 * g}" y="{y}" width="{c}" height="30" rx="10" class="sw-alert"/>'
            + T(x + a + b + 2 * g + c / 2, y + 19, "⚠ Bianchi al 18%: decide Marta", "sw-alt") + "</g>")


def orizzontale():
    W, LY, LH = 640, 50, 86
    ly = lambda i: LY + i * (LH + 8)
    cx = [196, 306, 416, 526, 588]
    cy = [ly(t[1]) + LH / 2 + 4 for t in TASKS]
    w, h = 96, 46
    route = f"M{cx[0]} {cy[0]}H{cx[1]}H{cx[2]}V{cy[2]}H{cx[3]}V{cy[4]}H{cx[4]}"
    p = [f'<svg class="sw-svg sw-h" viewBox="0 0 {W} 430" role="img" aria-label="Il viaggio di un ordine tra commerciale, operations e amministrazione">',
         total(12, 10, 200)]
    for i, (nome, ini, chi) in enumerate(LANES):
        p.append(f'<rect x="0" y="{ly(i)}" width="{W}" height="{LH}" rx="16" class="sw-lane sw-l{i}"/>')
        p.append(T(16, ly(i) + 30, nome, "sw-ln", "start"))
        p.append(f'<g{V(3)}>' + av(28, ly(i) + 58, ini) + T(46, ly(i) + 62, chi, "sw-who", "start") + "</g>")
    p.append(f'<g{V(1, 1)}><rect x="372" y="{ly(0) + 8}" width="200" height="24" rx="12" class="sw-mail"/>'
             + T(472, ly(0) + 24, "✉ 9 e-mail avanti e indietro", "sw-mt") + "</g>")
    p.append(f'<g{V(4)}>' + "".join(f'<path d="M{x - 30} {y + h / 2}V{ly(2) + LH + 22}" class="sw-sync"/>' for x, y in zip(cx, cy))
             + f'<rect x="140" y="{ly(2) + LH + 14}" width="{W - 150}" height="38" rx="13" class="sw-brain"/>'
             + T(140 + (W - 150) / 2, ly(2) + LH + 38, "✦ Company brain · pratica Bianchi, la stessa per tutti", "sw-bt") + "</g>")
    p.append(f'<path d="{route}" class="sw-route" id="sw-rh"/>')
    p.append('<circle r="7" class="sw-tok"><animateMotion dur="7s" repeatCount="indefinite" rotate="0"><mpath href="#sw-rh"/></animateMotion></circle>')
    p += [task(x, y, w, h, t) for x, y, t in zip(cx, cy, TASKS)]
    p.append(kpis(140, ly(2) + LH + 62, W - 150))
    p.append("</svg>")
    return "".join(p)


def verticale():
    W, CY0, CW = 360, 58, 116
    cx_l = lambda i: i * (CW + 6) + CW / 2
    rows = [150, 214, 278, 342, 406]
    cx = [cx_l(t[1]) for t in TASKS]
    w, h = 104, 46
    route = f"M{cx[0]} {rows[0]}V{rows[1]}H{cx[2]}V{rows[3]}H{cx[4]}V{rows[4]}"
    p = [f'<svg class="sw-svg sw-v" viewBox="0 0 {W} 612" role="img" aria-label="Il viaggio di un ordine tra commerciale, operations e amministrazione">',
         total(0, 12, 92)]
    for i, (nome, ini, chi) in enumerate(LANES):
        x = i * (CW + 6)
        p.append(f'<rect x="{x}" y="{CY0}" width="{CW}" height="392" rx="16" class="sw-lane sw-l{i}"/>')
        p.append(T(x + CW / 2, CY0 + 22, nome, "sw-ln"))
        p.append(f'<g{V(3)}>' + av(x + 22, CY0 + 44, ini, 10) + T(x + 38, CY0 + 48, chi, "sw-who", "start") + "</g>")
    p.append(f'<g{V(1, 1)}><rect x="126" y="{rows[0] - 13}" width="228" height="26" rx="13" class="sw-mail"/>'
             + T(240, rows[0] + 4, "✉ 9 e-mail avanti e indietro", "sw-mt") + "</g>")
    p.append(f'<g{V(4)}>' + "".join(f'<path d="M{cx_l(i)} 450V472" class="sw-sync"/>' for i in range(3))
             + f'<rect x="0" y="468" width="{W}" height="40" rx="13" class="sw-brain"/>'
             + T(W / 2, 492, "✦ Company brain · pratica condivisa", "sw-bt") + "</g>")
    p.append(f'<path d="{route}" class="sw-route" id="sw-rv"/>')
    p.append('<circle r="7" class="sw-tok"><animateMotion dur="7s" repeatCount="indefinite"><mpath href="#sw-rv"/></animateMotion></circle>')
    p += [task(x, y, w, h, t) for x, y, t in zip(cx, rows, TASKS)]
    p.append(f'<g{V(5)}><rect x="0" y="520" width="174" height="30" rx="10" class="sw-chip"/>' + T(87, 539, "Margine 24% ▲", "sw-cht")
             + f'<rect x="186" y="520" width="174" height="30" rx="10" class="sw-chip"/>' + T(273, 539, "Preventivi 32% ▲", "sw-cht")
             + f'<rect x="0" y="558" width="{W}" height="32" rx="10" class="sw-alert"/>' + T(W / 2, 578, "⚠ Bianchi al 18%: decide Marta", "sw-alt") + "</g>")
    p.append("</svg>")
    return "".join(p)


def figura():
    return f'<figure class="v5-vis sw-vis" data-k="0">{orizzontale()}{verticale()}</figure>'


if __name__ == "__main__":
    f = Path(__file__).resolve().parent.parent / "index.html"
    s = f.read_text(encoding="utf-8")
    a = s.index('<div class="cb2-body v5-body">') + len('<div class="cb2-body v5-body">')
    b = s.index('<div class="cb2-tx', a)
    assert re.match(r'<(div|figure) class="v5-vis', s[a:]), "blocco visivo non trovato"
    f.write_text(s[:a] + figura() + s[b:], encoding="utf-8")
    print("corsie inserite:", len(figura()), "caratteri")
