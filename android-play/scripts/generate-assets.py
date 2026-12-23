#!/usr/bin/env python3
"""Generate production PWA & Google Play Store PNG assets for Just Today.

Renders every asset at 4x supersampling resolution using exact geometric vector
primitives derived from public/icon.svg and downsamples with LANCZOS filtering
for razor-sharp antialiasing.

Outputs:
  - public/icons/icon-192.png                          (192x192 RGBA)
  - public/icons/icon-512.png                          (512x512 RGBA)
  - public/icons/icon-512-maskable.png                 (512x512 RGB, 64% safe zone)
  - android-play/store-assets/play-icon-512.png        (512x512 RGB, no alpha)
  - android-play/store-assets/feature-graphic-1024x500.png (1024x500 RGB, no alpha)
"""

from __future__ import annotations

import math
from pathlib import Path
from typing import Iterable, Sequence

from PIL import Image, ImageDraw, ImageFont

# Brand palette matching public/icon.svg & src/index.css
BG_HEX = "#0B0D12"
SURFACE_HEX = "#12151E"
VOLT_HEX = "#C8FF2E"
CYAN_HEX = "#22E5FF"
PINK_HEX = "#FF2E63"
INK_LIGHT_HEX = "#F3F5FA"
INK_MUTED_HEX = "#8A92A6"

BG_RGB = (11, 13, 18)
BG_RGBA = (11, 13, 18, 255)
SURFACE_RGBA = (18, 21, 30, 255)
VOLT_RGBA = (200, 255, 46, 255)
CYAN_RGBA = (34, 229, 255, 255)
PINK_RGBA = (255, 46, 99, 255)
INK_LIGHT_RGBA = (243, 245, 250, 255)
INK_MUTED_RGBA = (138, 146, 166, 255)

SS = 4  # 4x supersampling factor

SCRIPT_DIR = Path(__file__).resolve().parent
REPO_ROOT = SCRIPT_DIR.parent.parent
PUBLIC_ICONS_DIR = REPO_ROOT / "public" / "icons"
STORE_ASSETS_DIR = REPO_ROOT / "android-play" / "store-assets"

Point = tuple[float, float]


def chamfered_rect(
    x0: float, y0: float, x1: float, y1: float, cut: float
) -> list[Point]:
    """Return the 8 vertices of a 45-degree chamfered rectangle."""
    return [
        (x0 + cut, y0),
        (x1 - cut, y0),
        (x1, y0 + cut),
        (x1, y1 - cut),
        (x1 - cut, y1),
        (x0 + cut, y1),
        (x0, y1 - cut),
        (x0, y0 + cut),
    ]


def _unit_vec(p0: Point, p1: Point) -> tuple[float, float]:
    dx = p1[0] - p0[0]
    dy = p1[1] - p0[1]
    length = math.hypot(dx, dy)
    if length == 0:
        return (1.0, 0.0)
    return (dx / length, dy / length)


def _line_intersection(
    p1: Point, d1: tuple[float, float], p2: Point, d2: tuple[float, float]
) -> Point:
    """Intersect line p1 + t*d1 with line p2 + u*d2."""
    denom = d1[0] * d2[1] - d1[1] * d2[0]
    if abs(denom) < 1e-9:
        return p1
    dx = p2[0] - p1[0]
    dy = p2[1] - p1[1]
    t = (dx * d2[1] - dy * d2[0]) / denom
    return (p1[0] + t * d1[0], p1[1] + t * d1[1])


def thick_polyline_polygon(points: Sequence[Point], width: float) -> list[Point]:
    """Compute an exact filled polygon for an SVG-style thick polyline.

    Uses square endcaps (extending width/2 past endpoints) and exact miter joins
    at interior vertices, matching stroke-linecap="square" stroke-linejoin="miter".
    """
    half = width / 2.0
    n = len(points)
    if n < 2:
        return []

    tangents = [_unit_vec(points[i], points[i + 1]) for i in range(n - 1)]
    normals = [(-ty, tx) for tx, ty in tangents]

    left_pts: list[Point] = []
    right_pts: list[Point] = []

    # Start square cap
    t0 = tangents[0]
    n0 = normals[0]
    start_cap = (points[0][0] - t0[0] * half, points[0][1] - t0[1] * half)
    left_pts.append((start_cap[0] + n0[0] * half, start_cap[1] + n0[1] * half))
    right_pts.append((start_cap[0] - n0[0] * half, start_cap[1] - n0[1] * half))

    # Interior miter joins
    for i in range(1, n - 1):
        t_prev, t_next = tangents[i - 1], tangents[i]
        n_prev, n_next = normals[i - 1], normals[i]
        p = points[i]

        l_prev = (p[0] + n_prev[0] * half, p[1] + n_prev[1] * half)
        l_next = (p[0] + n_next[0] * half, p[1] + n_next[1] * half)
        left_pts.append(_line_intersection(l_prev, t_prev, l_next, t_next))

        r_prev = (p[0] - n_prev[0] * half, p[1] - n_prev[1] * half)
        r_next = (p[0] - n_next[0] * half, p[1] - n_next[1] * half)
        right_pts.append(_line_intersection(r_prev, t_prev, r_next, t_next))

    # End square cap
    tn = tangents[-1]
    nn = normals[-1]
    end_cap = (points[-1][0] + tn[0] * half, points[-1][1] + tn[1] * half)
    left_pts.append((end_cap[0] + nn[0] * half, end_cap[1] + nn[1] * half))
    right_pts.append((end_cap[0] - nn[0] * half, end_cap[1] - nn[1] * half))

    return left_pts + list(reversed(right_pts))


def _transform_pts(
    pts: Iterable[Point], ox: float, oy: float, scale: float
) -> list[Point]:
    return [(ox + x * scale, oy + y * scale) for x, y in pts]


def make_radial_glow(
    width: int,
    height: int,
    center: tuple[float, float],
    radius: float,
    color_rgb: tuple[int, int, int],
    max_alpha: int,
) -> Image.Image:
    """Create a smooth radial glow layer quickly using a compact grid upscaled cleanly."""
    gw = max(64, width // 8)
    gh = max(64, height // 8)
    sx = gw / width
    sy = gh / height
    cx = center[0] * sx
    cy = center[1] * sy
    rx = max(1.0, radius * sx)
    ry = max(1.0, radius * sy)

    r, g, b = color_rgb
    alpha_vals = bytearray(gw * gh)
    idx = 0
    for y in range(gh):
        dy = (y - cy) / ry
        dy2 = dy * dy
        for x in range(gw):
            dx = (x - cx) / rx
            d2 = dx * dx + dy2
            if d2 < 1.0:
                falloff = (1.0 - math.sqrt(d2)) ** 2.1
                alpha_vals[idx] = int(max_alpha * falloff)
            idx += 1

    alpha_img = Image.frombytes("L", (gw, gh), bytes(alpha_vals)).resize(
        (width, height), Image.Resampling.BICUBIC
    )
    glow = Image.new("RGBA", (width, height), (r, g, b, 0))
    glow.putalpha(alpha_img)
    return glow


def draw_mascot(
    img: Image.Image,
    ox: float,
    oy: float,
    size: float,
    *,
    draw_outer_tile: bool = True,
    accent: tuple[int, int, int, int] = VOLT_RGBA,
    tile_fill: tuple[int, int, int, int] = BG_RGBA,
    inner_glow: bool = True,
) -> None:
    """Draw the exact Just Today chamfered angry-face octagon mascot onto img.

    Geometry matches public/icon.svg (64x64 viewBox) scaled to `size` at `(ox, oy)`.
    """
    s = size / 64.0
    draw = ImageDraw.Draw(img)

    # 1. Outer obsidian chamfered octagon tile (points: 12,0 .. 0,12)
    if draw_outer_tile:
        outer_tile = chamfered_rect(0, 0, 64, 64, 12)
        draw.polygon(_transform_pts(outer_tile, ox, oy, s), fill=tile_fill)

    # 2. Inner chamfered octagon stroke: centerline box [4, 60] cut=9, stroke-width=3.2
    # Exact 45-deg miter offset for half-stroke d = 1.6
    d = 1.6
    k = d * (math.sqrt(2.0) - 1.0)
    outer_ring_cut = (13.0 - k) - (4.0 - d)
    inner_ring_cut = (13.0 + k) - (4.0 + d)

    ring_outer = chamfered_rect(4.0 - d, 4.0 - d, 60.0 + d, 60.0 + d, outer_ring_cut)
    ring_inner = chamfered_rect(4.0 + d, 4.0 + d, 60.0 - d, 60.0 - d, inner_ring_cut)

    draw.polygon(_transform_pts(ring_outer, ox, oy, s), fill=accent)
    draw.polygon(_transform_pts(ring_inner, ox, oy, s), fill=tile_fill)

    # Subtle top-lit ambient sheen inside the face octagon (never bleeds outside border)
    if inner_glow:
        mask = Image.new("L", img.size, 0)
        ImageDraw.Draw(mask).polygon(
            _transform_pts(ring_inner, ox, oy, s), fill=255
        )
        sheen = make_radial_glow(
            img.width,
            img.height,
            center=(ox + 32.0 * s, oy + 14.0 * s),
            radius=36.0 * s,
            color_rgb=accent[:3],
            max_alpha=24,
        )
        sheen_alpha = Image.composite(
            sheen.getchannel("A"), Image.new("L", img.size, 0), mask
        )
        sheen.putalpha(sheen_alpha)
        img.alpha_composite(sheen)
        draw = ImageDraw.Draw(img)

    # 3. Slanted angry eyebrows: M14 21L29 27.5 and M50 21L35 27.5, stroke-width=4.5
    left_brow = thick_polyline_polygon([(14.0, 21.0), (29.0, 27.5)], 4.5)
    right_brow = thick_polyline_polygon([(50.0, 21.0), (35.0, 27.5)], 4.5)
    draw.polygon(_transform_pts(left_brow, ox, oy, s), fill=accent)
    draw.polygon(_transform_pts(right_brow, ox, oy, s), fill=accent)

    # 4. Square eyes: (19, 29.5, 6.5x6.5) and (38.5, 29.5, 6.5x6.5)
    draw.rectangle(
        [ox + 19.0 * s, oy + 29.5 * s, ox + 25.5 * s, oy + 36.0 * s],
        fill=accent,
    )
    draw.rectangle(
        [ox + 38.5 * s, oy + 29.5 * s, ox + 45.0 * s, oy + 36.0 * s],
        fill=accent,
    )

    # 5. Jagged angry mouth: M19 46.5L27 42L35 45L45 41, stroke-width=4.2
    mouth = thick_polyline_polygon(
        [(19.0, 46.5), (27.0, 42.0), (35.0, 45.0), (45.0, 41.0)], 4.2
    )
    draw.polygon(_transform_pts(mouth, ox, oy, s), fill=accent)


def draw_micro_grid(
    img: Image.Image, step: int, line_width: int, rgba: tuple[int, int, int, int]
) -> None:
    """Draw the signature obsidian architectural micro-grid onto an RGBA canvas."""
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    w, h = img.size
    for x in range(0, w, step):
        d.rectangle([x, 0, x + line_width - 1, h], fill=rgba)
    for y in range(0, h, step):
        d.rectangle([0, y, w, y + line_width - 1], fill=rgba)
    img.alpha_composite(overlay)


def load_font(
    candidates: Sequence[tuple[str, int]], size: int
) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    """Load the first available TrueType/OpenType font face from candidates."""
    for font_path, index in candidates:
        if Path(font_path).exists():
            try:
                return ImageFont.truetype(font_path, size=size, index=index)
            except OSError:
                continue
    return ImageFont.load_default()


DISPLAY_FONT_CANDIDATES = [
    ("/System/Library/Fonts/Avenir Next.ttc", 8),  # Avenir Next Heavy
    ("/System/Library/Fonts/Supplemental/Futura.ttc", 2),  # Futura Bold
    ("/System/Library/Fonts/Supplemental/Arial Black.ttf", 0),
    ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 0),
]

CONDENSED_BOLD_CANDIDATES = [
    ("/System/Library/Fonts/Supplemental/Futura.ttc", 4),  # Futura Condensed ExtraBold
    ("/System/Library/Fonts/Avenir Next Condensed.ttc", 8),  # Avenir Next Condensed Heavy
    ("/System/Library/Fonts/Supplemental/DIN Alternate Bold.ttf", 0),
    ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 0),
]

MONO_BOLD_CANDIDATES = [
    ("/System/Library/Fonts/Menlo.ttc", 1),  # Menlo Bold
    ("/System/Library/Fonts/Supplemental/Courier New Bold.ttf", 0),
    ("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf", 0),
]


def generate_transparent_icon(size: int, out_path: Path) -> None:
    """Generate RGBA chamfered obsidian tile icon at `size`x`size` via 4x SS."""
    hi = size * SS
    canvas = Image.new("RGBA", (hi, hi), (0, 0, 0, 0))
    draw_mascot(canvas, 0.0, 0.0, float(hi), draw_outer_tile=True, inner_glow=True)
    final = canvas.resize((size, size), Image.Resampling.LANCZOS)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    final.save(out_path, format="PNG", optimize=True)


def generate_maskable_icon(size: int, out_path: Path) -> None:
    """Generate 512x512 RGB maskable icon with mascot strictly inside 64% safe circle.

    Max vertex radius of the inner volt octagon border from center (32, 32) is
    ~35.53 / 64 = 0.5552 * mascot_size.
    For 64% safe circle (radius = 0.32 * canvas):
      mascot_size <= (0.32 / 0.5552) * canvas = 0.5764 * canvas.
    Using 0.562 * canvas keeps every bright pixel cleanly inside the 64% safe zone
    on Pixel, Samsung, OnePlus, and circular/squircle adaptive icon masks.
    """
    hi = size * SS
    canvas = Image.new("RGBA", (hi, hi), BG_RGBA)

    # Subtle centered ambient volt aura inside the obsidian field
    glow = make_radial_glow(
        hi,
        hi,
        center=(hi * 0.5, hi * 0.42),
        radius=hi * 0.46,
        color_rgb=VOLT_RGBA[:3],
        max_alpha=20,
    )
    canvas.alpha_composite(glow)

    mascot_size = hi * 0.562
    offset = (hi - mascot_size) / 2.0
    draw_mascot(
        canvas,
        offset,
        offset,
        mascot_size,
        draw_outer_tile=False,
        inner_glow=True,
    )

    final = canvas.convert("RGB").resize((size, size), Image.Resampling.LANCZOS)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    final.save(out_path, format="PNG", optimize=True)


def generate_play_store_icon(size: int, out_path: Path) -> None:
    """Generate 512x512 RGB Google Play Console hi-res icon (no alpha channel).

    Google Play applies its own rounded-square mask (~20% corner radius), so the
    obsidian background bleeds full-frame while the chamfered volt mascot fills
    ~80% of the tile with bold, crisp presence and zero corner clipping.
    """
    hi = size * SS
    canvas = Image.new("RGBA", (hi, hi), BG_RGBA)

    # Subtle obsidian grid + ambient top glow for store shelf depth
    draw_micro_grid(canvas, step=32 * SS, line_width=1 * SS, rgba=(255, 255, 255, 9))
    canvas.alpha_composite(
        make_radial_glow(
            hi,
            hi,
            center=(hi * 0.5, hi * 0.12),
            radius=hi * 0.72,
            color_rgb=VOLT_RGBA[:3],
            max_alpha=34,
        )
    )
    canvas.alpha_composite(
        make_radial_glow(
            hi,
            hi,
            center=(hi * 0.85, hi * 0.90),
            radius=hi * 0.45,
            color_rgb=CYAN_RGBA[:3],
            max_alpha=20,
        )
    )

    # Subtle diagonal background speed slash behind mascot
    slash_layer = Image.new("RGBA", (hi, hi), (0, 0, 0, 0))
    sd = ImageDraw.Draw(slash_layer)
    sd.polygon(
        [
            (hi * 0.68, 0),
            (hi * 0.80, 0),
            (hi * 0.34, hi),
            (hi * 0.22, hi),
        ],
        fill=(200, 255, 46, 16),
    )
    sd.polygon(
        [
            (hi * 0.84, 0),
            (hi * 0.885, 0),
            (hi * 0.425, hi),
            (hi * 0.38, hi),
        ],
        fill=(255, 46, 99, 26),
    )
    canvas.alpha_composite(slash_layer)

    # Crisp offset shadow chamfer behind mascot (optically centered pair)
    mascot_size = hi * 0.78
    base_offset = (hi - mascot_size) / 2.0
    ox = base_offset - 3 * SS
    oy = base_offset - 3 * SS
    s = mascot_size / 64.0
    shadow_pts = chamfered_rect(2.4, 2.4, 61.6, 61.6, 10.6)
    ImageDraw.Draw(canvas).polygon(
        _transform_pts(shadow_pts, ox + 10 * SS, oy + 10 * SS, s),
        fill=(255, 46, 99, 190),
    )

    draw_mascot(
        canvas,
        ox,
        oy,
        mascot_size,
        draw_outer_tile=False,
        inner_glow=True,
    )

    final = canvas.convert("RGB").resize((size, size), Image.Resampling.LANCZOS)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    final.save(out_path, format="PNG", optimize=True)


def _draw_angled_ribbon(
    draw: ImageDraw.ImageDraw,
    x_top: float,
    width: float,
    slant: float,
    height: float,
    fill: tuple[int, int, int, int],
) -> None:
    """Draw a diagonal parallelogram slash from y=0 to y=height."""
    draw.polygon(
        [
            (x_top, 0),
            (x_top + width, 0),
            (x_top + width - slant, height),
            (x_top - slant, height),
        ],
        fill=fill,
    )


def generate_feature_graphic(width: int, height: int, out_path: Path) -> None:
    """Generate 1024x500 RGB Google Play Store Feature Graphic via 4x SS."""
    W = width * SS
    H = height * SS
    canvas = Image.new("RGBA", (W, H), BG_RGBA)

    # 1. Atmospheric obsidian radial glows (volt left-top, cyan bottom-right, pink edge)
    canvas.alpha_composite(
        make_radial_glow(
            W, H, center=(W * 0.23, H * 0.48), radius=H * 0.85,
            color_rgb=VOLT_RGBA[:3], max_alpha=44
        )
    )
    canvas.alpha_composite(
        make_radial_glow(
            W, H, center=(W * 0.86, H * 0.88), radius=H * 0.72,
            color_rgb=CYAN_RGBA[:3], max_alpha=32
        )
    )
    canvas.alpha_composite(
        make_radial_glow(
            W, H, center=(W * 0.96, H * 0.12), radius=H * 0.55,
            color_rgb=PINK_RGBA[:3], max_alpha=26
        )
    )

    # 2. Obsidian micro-grid (28px CSS cadence scaled to 4x)
    draw_micro_grid(canvas, step=28 * SS, line_width=1 * SS, rgba=(255, 255, 255, 13))

    # 3. Bold diagonal kinetic accent slashes (#C8FF2E, #FF2E63, #22E5FF)
    # Kept cleanly outside the typography reading zone for maximum contrast.
    slashes = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(slashes)
    slant = 175 * SS

    # Left-side subtle backdrop slashes behind mascot
    _draw_angled_ribbon(sd, 62 * SS, 30 * SS, slant, H, (200, 255, 46, 30))
    _draw_angled_ribbon(sd, 102 * SS, 12 * SS, slant, H, (255, 46, 99, 48))

    # Mid-divider subtle razor slash separating mascot and typography
    _draw_angled_ribbon(sd, 452 * SS, 4 * SS, slant, H, (34, 229, 255, 40))

    # Right-edge bold kinetic accent slashes (cleanly clear of TODAY & footer)
    _draw_angled_ribbon(sd, 976 * SS, 9 * SS, slant, H, (34, 229, 255, 210))
    _draw_angled_ribbon(sd, 994 * SS, 52 * SS, slant, H, (200, 255, 46, 240))
    _draw_angled_ribbon(sd, 1056 * SS, 34 * SS, slant, H, (255, 46, 99, 240))
    _draw_angled_ribbon(sd, 1102 * SS, 46 * SS, slant, H, (200, 255, 46, 60))

    # Top-left corner crimson + volt speed chevron
    sd.polygon(
        [(0, 0), (142 * SS, 0), (88 * SS, 54 * SS), (0, 54 * SS)],
        fill=(255, 46, 99, 225),
    )
    sd.polygon(
        [(150 * SS, 0), (174 * SS, 0), (120 * SS, 54 * SS), (96 * SS, 54 * SS)],
        fill=(200, 255, 46, 235),
    )
    canvas.alpha_composite(slashes)

    # 4. Giant sharp angry-face mascot on the left
    mascot_size = 324 * SS
    mx = 66 * SS
    my = (H - mascot_size) / 2.0 + 6 * SS
    ms = mascot_size / 64.0

    # Hard neo-brutalist offset shadow & crisp miter-joined cyan wireframe behind mascot
    decor = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    dd = ImageDraw.Draw(decor)

    # Crisp miter-joined thin cyan offset chamfer outline (drawn first so drop-plate sits above)
    cyan_ox = mx - 9 * SS
    cyan_oy = my - 9 * SS
    dd.polygon(
        _transform_pts(chamfered_rect(2.0, 2.0, 62.0, 62.0, 10.8), cyan_ox, cyan_oy, ms),
        fill=(34, 229, 255, 130),
    )
    dd.polygon(
        _transform_pts(chamfered_rect(2.7, 2.7, 61.3, 61.3, 10.5), cyan_ox, cyan_oy, ms),
        fill=(0, 0, 0, 0),
    )

    drop_pts = chamfered_rect(2.4, 2.4, 61.6, 61.6, 10.6)
    dd.polygon(
        _transform_pts(drop_pts, mx + 14 * SS, my + 14 * SS, ms),
        fill=(255, 46, 99, 220),
    )
    canvas.alpha_composite(decor)

    # Mascot itself (razor-sharp chamfered angry octagon)
    draw_mascot(
        canvas,
        mx,
        my,
        mascot_size,
        draw_outer_tile=False,
        inner_glow=True,
    )

    # 5. Right-side Typography & Neo-Brutalist Badge
    tx = 440 * SS
    draw = ImageDraw.Draw(canvas)

    # Top tactical cyan kicker
    kicker_font = load_font(MONO_BOLD_CANDIDATES, 20 * SS)
    draw.text(
        (tx, 66 * SS),
        "// DAILY FULL-BODY WORKOUT",
        font=kicker_font,
        fill=CYAN_RGBA,
    )

    # Giant stacked geometric display title: "JUST" (white) + "TODAY" (acid-volt)
    title_font = load_font(DISPLAY_FONT_CANDIDATES, 108 * SS)

    # Crisp neo-brutalist hard offset shadows
    draw.text((tx + 5 * SS, 99 * SS), "JUST", font=title_font, fill=(255, 46, 99, 165))
    draw.text((tx, 94 * SS), "JUST", font=title_font, fill=INK_LIGHT_RGBA)

    draw.text((tx + 5 * SS, 201 * SS), "TODAY", font=title_font, fill=(34, 229, 255, 105))
    draw.text((tx, 196 * SS), "TODAY", font=title_font, fill=VOLT_RGBA)

    # Chamfered Badge: "ONE PLAN. TODAY ONLY."
    badge_font = load_font(MONO_BOLD_CANDIDATES, 23 * SS)
    badge_text = "ONE PLAN. TODAY ONLY."
    bbox = draw.textbbox((0, 0), badge_text, font=badge_font)
    text_w = bbox[2] - bbox[0]
    text_h = bbox[3] - bbox[1]

    pad_x = 22 * SS
    pad_y = 14 * SS
    bx0 = tx
    by0 = 336 * SS
    bx1 = bx0 + text_w + pad_x * 2
    by1 = by0 + text_h + pad_y * 2
    b_cut = 12 * SS

    # Crimson hard offset shadow behind chamfered badge
    draw.polygon(
        chamfered_rect(bx0 + 7 * SS, by0 + 7 * SS, bx1 + 7 * SS, by1 + 7 * SS, b_cut),
        fill=PINK_RGBA,
    )
    # Solid volt chamfered badge plate
    draw.polygon(
        chamfered_rect(bx0, by0, bx1, by1, b_cut),
        fill=VOLT_RGBA,
    )
    # Crisp dark ink text centered optically inside badge
    text_x = bx0 + pad_x - bbox[0]
    text_y = by0 + (by1 - by0 - text_h) / 2.0 - bbox[1]
    draw.text((text_x, text_y), badge_text, font=badge_font, fill=BG_RGBA)

    # Subtle tactical footer strip under badge (cleanly clear of right slashes)
    sub_font = load_font(MONO_BOLD_CANDIDATES, 15 * SS)
    draw.text(
        (tx, by1 + 22 * SS),
        "20-90 MIN  •  HOME OR GYM  •  ZERO CLUTTER",
        font=sub_font,
        fill=INK_MUTED_RGBA,
    )

    # Outer sleek inner hairline border for finished Play Store poster look
    border_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    bd = ImageDraw.Draw(border_layer)
    bd.rectangle(
        [0, 0, W - 1, H - 1],
        outline=(255, 255, 255, 28),
        width=2 * SS,
    )
    # Bottom acid-volt progress bar accent along bottom edge
    bd.rectangle([0, H - 6 * SS, int(W * 0.72), H], fill=VOLT_RGBA)
    bd.rectangle([int(W * 0.72), H - 6 * SS, int(W * 0.86), H], fill=CYAN_RGBA)
    bd.rectangle([int(W * 0.86), H - 6 * SS, W, H], fill=PINK_RGBA)
    canvas.alpha_composite(border_layer)

    final = canvas.convert("RGB").resize((width, height), Image.Resampling.LANCZOS)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    final.save(out_path, format="PNG", optimize=True)


def main() -> None:
    targets = [
        ("PWA Icon 192x192", PUBLIC_ICONS_DIR / "icon-192.png", lambda p: generate_transparent_icon(192, p)),
        ("PWA Icon 512x512", PUBLIC_ICONS_DIR / "icon-512.png", lambda p: generate_transparent_icon(512, p)),
        ("PWA Maskable 512x512", PUBLIC_ICONS_DIR / "icon-512-maskable.png", lambda p: generate_maskable_icon(512, p)),
        ("Play Store Icon 512x512", STORE_ASSETS_DIR / "play-icon-512.png", lambda p: generate_play_store_icon(512, p)),
        ("Play Feature Graphic 1024x500", STORE_ASSETS_DIR / "feature-graphic-1024x500.png", lambda p: generate_feature_graphic(1024, 500, p)),
    ]

    for label, path, fn in targets:
        fn(path)
        with Image.open(path) as im:
            size_kb = path.stat().st_size / 1024.0
            print(f"[OK] {label:32s} -> {path.relative_to(REPO_ROOT)} ({im.size[0]}x{im.size[1]}, {im.mode}, {size_kb:.1f} KB)")


if __name__ == "__main__":
    main()
