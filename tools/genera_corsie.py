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


BRAIN = '<path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/><path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4M17.599 6.5a3 3 0 0 0 .399-1.375M6.003 5.125A3 3 0 0 0 6.401 6.5M3.477 10.896a4 4 0 0 1 .585-.396M19.938 10.5a4 4 0 0 1 .585.396M6 18a4 4 0 0 1-1.967-.516M19.967 17.484A4 4 0 0 1 18 18"/>'


def brain(x, y, w):
    return f'<svg class="sw-brain-ic" x="{x}" y="{y}" width="{w}" height="{w}" viewBox="0 0 24 24">{BRAIN}</svg>'


PASSO, GIRO = .9, 4.5  # un pallino di conoscenza alla volta: ogni linea ha il suo turno


def sync(x, y0, y1, k, n=5):
    """linea tratteggiata dal centro del passaggio al brain; i pallini di conoscenza scendono a turno"""
    giro = PASSO * n
    tempo = f'dur="{giro:.1f}s" begin="{k * PASSO:.1f}s" repeatCount="indefinite"'
    return (f'<path d="M{x} {y0}V{y1}" class="sw-sync"/><circle cx="{x}" cy="{y0}" r="3.5" class="sw-src"/>'
            f'<circle r="4.5" class="sw-kn" opacity="0"><animateMotion {tempo} path="M{x} {y0}V{y1}" calcMode="linear" keyPoints="0;1;1" keyTimes="0;{1 / n:.4f};1"/>'
            f'<animate attributeName="opacity" {tempo} calcMode="discrete" values="1;0" keyTimes="0;{1 / n:.4f}"/></circle>')


def popup(x, y, lane, k):
    nome, ini, chi = LANES[lane]
    return (f'<g{V(3)}><g class="sw-pop" style="--d:{.2 + k * .7}s"><rect x="{x}" y="{y}" width="132" height="38" rx="19" class="sw-pill"/>'
            + av(x + 19, y + 19, ini) + T(x + 39, y + 17, chi, "sw-pn", "start") + T(x + 39, y + 30, "responsabile", "sw-pr", "start") + "</g></g>")


DELAY = {"Richiesta": ".9s", "Preventivo": "1.5s", "Ordine": "2.1s", "Consegna": "2.4s", "Fattura": "2.9s"}


def task(cx, cy, w, h, t):
    nome, lane, oggi, dopo, bad = t
    x, y = cx - w / 2, cy - h / 2
    out = [f'<g class="sw-task{" sw-bad" if bad else ""}" style="--d:{DELAY[nome]}">',
           f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" class="sw-box{" sw-flag" if nome == "Preventivo" else ""}"/>',
           T(cx, cy - 3, nome, "sw-tn"),
           f'<g{V(1, 1)}>' + T(cx, cy + 13, oggi, "sw-ko" if bad else "sw-tm") + "</g>",
           f'<g{V(2)}>' + T(cx, cy + 13, dopo, "sw-ok" if bad else "sw-tm") + "</g>"]
    if bad:
        out.append(f'<rect x="{x - 4}" y="{y - 4}" width="{w + 8}" height="{h + 8}" rx="15" class="sw-pulse"{V(1, 1)}/>')
        out.append(f'<g class="sw-ai"{V(2)}><circle cx="{x + w}" cy="{y}" r="11"/>' + T(x + w, y + 4, "✦", "sw-ait") + "</g>")
    out.append(f'<g{V(3)}>' + av(x + w - 2, y + h, LANES[lane][1], 9) + "</g>")
    out.append("</g>")
    return "".join(out)


def total(x, y, wbar):
    return (f'<g class="sw-tot">' + T(x, y + 12, "Dall’ordine all’incasso", "sw-lab", "start")
            + f'<rect x="{x + 172}" y="{y + 3}" width="{wbar}" height="10" rx="5" class="sw-bar0"/>'
            + f'<rect x="{x + 172}" y="{y + 3}" width="{wbar}" height="10" rx="5" class="sw-bar"/>'
            + f'<g{V(1, 1)}>' + T(x + 182 + wbar, y + 13, "11 giorni", "sw-kob", "start") + "</g>"
            + f'<g{V(2)}>' + T(x + 182 + wbar, y + 13, "4 giorni", "sw-okb", "start") + "</g></g>")


def avviso(x, y, w):
    return (f'<g{V(5)}><rect x="{x}" y="{y}" width="{w}" height="58" rx="16" class="sw-card"/>'
            + f'<circle cx="{x + 30}" cy="{y + 29}" r="15" class="sw-dot"/>' + T(x + 30, y + 35, "!", "sw-bang")
            + T(x + 56, y + 25, "Margine troppo basso: 18%", "sw-at", "start")
            + T(x + 56, y + 43, "Preventivo Bianchi, il minimo è 20%. Decide Marta.", "sw-as", "start")
            + f'<rect x="{x + w - 222}" y="{y + 14}" width="112" height="30" rx="15" class="sw-go"/>' + T(x + w - 166, y + 33, "Alza il prezzo", "sw-got")
            + f'<rect x="{x + w - 102}" y="{y + 14}" width="90" height="30" rx="15" class="sw-no"/>' + T(x + w - 57, y + 33, "Invia così", "sw-not") + "</g>")


def orizzontale():
    W, LY, LH = 640, 50, 86
    ly = lambda i: LY + i * (LH + 8)
    cx = [196, 306, 416, 526, 588]
    cy = [ly(t[1]) + LH / 2 + 4 for t in TASKS]
    w, h = 96, 46
    route = f"M{cx[0]} {cy[0]}H{cx[1]}H{cx[2]}V{cy[2]}H{cx[3]}H{cx[4]}V{cy[4]}"
    p = [f'<svg class="sw-svg sw-h" viewBox="0 0 {W} 446" role="img" aria-label="Il viaggio di un ordine tra commerciale, operations e amministrazione">',
         '<g class="sw-main">', total(12, 10, 200)]
    for i, (nome, ini, chi) in enumerate(LANES):
        p.append(f'<rect x="0" y="{ly(i)}" width="{W}" height="{LH}" rx="16" class="sw-lane sw-l{i}"/>')
        p.append(T(16, ly(i) + 30, nome, "sw-ln", "start"))
    p.append(f'<g{V(1, 1)}><rect x="372" y="{ly(0) + 8}" width="200" height="24" rx="12" class="sw-mail"/>'
             + T(472, ly(0) + 24, "✉ 9 e-mail avanti e indietro", "sw-mt") + "</g>")
    p.append(f'<g{V(4)}>' + "".join(sync(x, y + h / 2, ly(2) + LH + 14, k) for k, (x, y) in enumerate(zip(cx, cy)))
             + f'<rect x="140" y="{ly(2) + LH + 14}" width="{W - 150}" height="40" rx="13" class="sw-brain"/>'
             + brain(327, ly(2) + LH + 24.5, 19) + T(353, ly(2) + LH + 39, "Company Brain", "sw-bt", "start") + "</g>")
    p.append(f'<path d="{route}" class="sw-route" id="sw-rh"/>')
    p.append('<circle r="7" class="sw-tok"><animateMotion dur="7s" repeatCount="indefinite" rotate="0"><mpath href="#sw-rh"/></animateMotion></circle>')
    p += [task(x, y, w, h, t) for x, y, t in zip(cx, cy, TASKS)]
    p += [popup(8, ly(i) + 41, i, i) for i in range(3)]
    p.append(avviso(8, ly(2) + LH + 60, W - 16))
    p.append("</g></svg>")
    return "".join(p)


def verticale():
    W, CY0, CW = 360, 58, 116
    cx_l = lambda i: i * (CW + 6) + CW / 2
    rows = [150, 214, 278, 342, 406]
    cx = [cx_l(t[1]) for t in TASKS]
    w, h = 104, 46
    route = f"M{cx[0]} {rows[0]}V{rows[1]}H{cx[2]}V{rows[3]}H{cx[4]}V{rows[4]}"
    p = [f'<svg class="sw-svg sw-v" viewBox="0 0 {W} 612" role="img" aria-label="Il viaggio di un ordine tra commerciale, operations e amministrazione">',
         '<g class="sw-main">', total(0, 12, 92)]
    for i, (nome, ini, chi) in enumerate(LANES):
        x = i * (CW + 6)
        p.append(f'<rect x="{x}" y="{CY0}" width="{CW}" height="392" rx="16" class="sw-lane sw-l{i}"/>')
        p.append(T(x + CW / 2, CY0 + 22, nome, "sw-ln"))
        p.append(f'<g{V(3)}><g class="sw-pop" style="--d:{.2 + i * .7}s"><rect x="{x + 8}" y="{CY0 + 30}" width="{CW - 16}" height="28" rx="14" class="sw-pill"/>' + av(x + 24, CY0 + 44, ini, 10) + T(x + 40, CY0 + 48, chi, "sw-pn", "start") + "</g></g>")
    p.append(f'<g{V(1, 1)}><rect x="126" y="{rows[0] - 13}" width="228" height="26" rx="13" class="sw-mail"/>'
             + T(240, rows[0] + 4, "✉ 9 e-mail avanti e indietro", "sw-mt") + "</g>")
    p.append(f'<g{V(4)}>' + "".join(sync(cx_l(i), rows[last] + 23, 468, i, 3) for i, last in enumerate((1, 3, 4)))
             + f'<rect x="0" y="468" width="{W}" height="40" rx="13" class="sw-brain"/>'
             + brain(116, 478.5, 19) + T(141, 493, "Company Brain", "sw-bt", "start") + "</g>")
    p.append(f'<path d="{route}" class="sw-route" id="sw-rv"/>')
    p.append('<circle r="7" class="sw-tok"><animateMotion dur="7s" repeatCount="indefinite"><mpath href="#sw-rv"/></animateMotion></circle>')
    p += [task(x, y, w, h, t) for x, y, t in zip(cx, rows, TASKS)]
    p.append(f'<g{V(5)}><rect x="0" y="518" width="{W}" height="90" rx="16" class="sw-card"/>'
             + '<circle cx="28" cy="544" r="14" class="sw-dot"/>' + T(28, 550, "!", "sw-bang")
             + T(52, 540, "Margine troppo basso: 18%", "sw-at", "start") + T(52, 556, "Preventivo Bianchi, minimo 20%. Decide Marta.", "sw-as", "start")
             + '<rect x="14" y="570" width="160" height="28" rx="14" class="sw-go"/>' + T(94, 588, "Alza il prezzo", "sw-got")
             + '<rect x="186" y="570" width="160" height="28" rx="14" class="sw-no"/>' + T(266, 588, "Invia così", "sw-not") + "</g>")
    p.append("</g></svg>")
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
