"""Neon brain-network icons for the Kurzweil Singularity PWA."""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1] / "public" / "icons"
ROOT.mkdir(parents=True, exist_ok=True)

BG = (7, 6, 15, 255)
CYAN = (94, 239, 255, 255)
MAGENTA = (255, 77, 206, 255)
VIOLET = (186, 148, 255, 255)
WHITE = (236, 248, 255, 255)


def brain_nodes(cx: float, cy: float, r: float) -> list[tuple[float, float, tuple[int, int, int, int]]]:
    """Nodes laid out like two lobes, a stem, and a few external synapses."""
    pts = [
        (-0.34, -0.22, CYAN),
        (-0.16, -0.38, CYAN),
        (0.02, -0.42, WHITE),
        (0.20, -0.36, MAGENTA),
        (0.36, -0.16, MAGENTA),
        (-0.42, 0.02, CYAN),
        (-0.20, -0.02, VIOLET),
        (0.04, -0.08, WHITE),
        (0.22, 0.02, MAGENTA),
        (0.40, 0.10, MAGENTA),
        (-0.30, 0.22, CYAN),
        (-0.08, 0.18, VIOLET),
        (0.14, 0.22, MAGENTA),
        (0.32, 0.28, VIOLET),
        (-0.06, 0.40, CYAN),
        (0.12, 0.42, MAGENTA),
        (0.00, 0.58, VIOLET),
        (-0.62, -0.08, CYAN),
        (0.64, -0.02, MAGENTA),
        (0.02, -0.68, WHITE),
    ]
    return [(cx + x * r, cy + y * r, c) for x, y, c in pts]


LINKS = [
    (0, 1), (1, 2), (2, 3), (3, 4),
    (0, 5), (1, 6), (2, 7), (3, 8), (4, 9),
    (5, 6), (6, 7), (7, 8), (8, 9),
    (5, 10), (6, 11), (7, 12), (8, 13), (9, 13),
    (10, 11), (11, 12), (12, 13),
    (10, 14), (11, 14), (12, 15), (13, 15),
    (14, 16), (15, 16),
    (5, 17), (17, 1),
    (9, 18), (18, 4),
    (2, 19), (19, 3),
]


def render(size: int, maskable: bool) -> Image.Image:
    scale = 4
    s = size * scale
    base = Image.new("RGBA", (s, s), BG)
    glow = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    cx = cy = s / 2
    r = s * (0.30 if maskable else 0.36)
    gd.ellipse([cx - r * 1.7, cy - r * 1.45, cx + r * 1.7, cy + r * 1.55], fill=(88, 24, 160, 80))
    gd.ellipse([cx - r * 1.15, cy - r * 1.05, cx + r * 0.15, cy + r * 0.85], fill=(0, 170, 210, 55))
    gd.ellipse([cx - r * 0.15, cy - r * 0.95, cx + r * 1.25, cy + r * 0.95], fill=(180, 20, 120, 45))
    glow = glow.filter(ImageFilter.GaussianBlur(radius=s * 0.035))
    img = Image.alpha_composite(base, glow)
    draw = ImageDraw.Draw(img)
    nodes = brain_nodes(cx, cy + r * 0.02, r * 2.05)
    width = max(2, int(s * 0.008))

    def lobe(box, color, start, end):
        draw.arc(box, start=start, end=end, fill=color, width=width + 2)

    lobe_r = r * 0.92
    lobe(
        [cx - lobe_r * 1.15, cy - lobe_r * 0.95, cx + lobe_r * 0.05, cy + lobe_r * 0.85],
        CYAN,
        80,
        280,
    )
    lobe(
        [cx - lobe_r * 0.08, cy - lobe_r * 0.95, cx + lobe_r * 1.18, cy + lobe_r * 0.85],
        MAGENTA,
        260,
        460,
    )
    lobe(
        [cx - lobe_r * 0.55, cy + lobe_r * 0.25, cx + lobe_r * 0.58, cy + lobe_r * 1.05],
        VIOLET,
        20,
        160,
    )

    for i, j in LINKS:
        a = nodes[i]
        b = nodes[j]
        draw.line([(a[0], a[1]), (b[0], b[1])], fill=(150, 220, 255, 150), width=max(1, width - 1))

    for x, y, color in nodes:
        rad = r * 0.075
        draw.ellipse([x - rad * 2.2, y - rad * 2.2, x + rad * 2.2, y + rad * 2.2], fill=(*color[:3], 60))
        draw.ellipse([x - rad, y - rad, x + rad, y + rad], fill=color)

    # Central fissure spark.
    draw.line([(cx, cy - r * 0.72), (cx, cy + r * 0.35)], fill=(236, 248, 255, 180), width=width)

    out = img.resize((size, size), Image.Resampling.LANCZOS)
    return out.convert("RGB")


def main() -> None:
    specs = [
        ("icon-192.png", 192, False),
        ("icon-512.png", 512, False),
        ("icon-maskable-192.png", 192, True),
        ("icon-maskable-512.png", 512, True),
        ("apple-touch-icon.png", 180, True),
        ("favicon-32.png", 32, False),
    ]
    for name, size, maskable in specs:
        img = render(size, maskable)
        path = ROOT / name
        img.save(path, "PNG", optimize=True)
        print(path, img.size)


if __name__ == "__main__":
    main()
