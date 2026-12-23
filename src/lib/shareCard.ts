/**
 * Offline HTML5 Canvas generator for crisp 1080×1350 (4:5) retro-pixel
 * Share Cards featuring the player's dressed Mr. Clive + verdict/roast.
 * Uses native Web Share API (files) on mobile and instant PNG download on desktop.
 */

export interface ShareCardPayload {
  variant: 'verdict' | 'wardrobe';
  kicker: string;
  headline: string;
  quote: string;
  badge?: string;
  nameplate?: string;
  isOverlord?: boolean;
  sharonPortraitUrl?: string;
  coachStamp?: string;
  coachWatermark?: string;
  stats?: Array<{ label: string; value: string }>;
  tags?: string[];
  composure?: { percent: number; label: string };
  footerUrl?: string;
  footerSub?: string;
  filename: string;
  shareText: string;
}

const CARD_W = 1080;
const CARD_H = 1350;

const COLOR_BG = '#11100F';
const COLOR_PANEL = '#1A1817';
const COLOR_DARK = '#0D0C0B';
const COLOR_BONE = '#EAE4D7';
const COLOR_MUTED = '#A8A095';
const COLOR_CRIMSON = '#CF262E';
const COLOR_SCARLET = '#E83B3B';
const COLOR_OXBLOOD = '#5E1518';
const COLOR_GOLD = '#D9B44A';

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () =>
      typeof reader.result === 'string'
        ? resolve(reader.result)
        : reject(new Error('Failed to read blob'));
    reader.onerror = () => reject(new Error('FileReader error'));
    reader.readAsDataURL(blob);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image load failed'));
    img.src = src;
  });
}

/**
 * Clones the live rendered <MascotAvatar> SVG, inlines its raster <image>
 * sprite as a base64 data URI so the canvas stays untainted, and returns a
 * ready-to-draw HTMLImageElement with every equipped Wardrobe item intact.
 */
async function rasterizeLiveCliveSvg(
  svgEl: SVGSVGElement | null
): Promise<HTMLImageElement | null> {
  if (!svgEl) return null;
  try {
    const clone = svgEl.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
    clone.setAttribute('width', '512');
    clone.setAttribute('height', '512');

    const images = Array.from(clone.querySelectorAll('image'));
    await Promise.all(
      images.map(async (imgNode) => {
        const href =
          imgNode.getAttribute('href') ||
          imgNode.getAttributeNS('http://www.w3.org/1999/xlink', 'href');
        if (!href || href.startsWith('data:')) return;
        const absUrl = new URL(href, window.location.href).toString();
        const res = await fetch(absUrl);
        if (!res.ok) return;
        const dataUrl = await blobToDataUrl(await res.blob());
        imgNode.setAttribute('href', dataUrl);
        imgNode.removeAttributeNS('http://www.w3.org/1999/xlink', 'href');
      })
    );

    const xml = new XMLSerializer().serializeToString(clone);
    const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
    return await loadImage(svgDataUrl);
  } catch {
    return null;
  }
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawPixelBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: {
    fill: string;
    border: string;
    borderWidth?: number;
    shadowOffset?: number;
  }
) {
  const bw = opts.borderWidth ?? 4;
  const sh = opts.shadowOffset ?? 10;
  if (sh > 0) {
    ctx.fillStyle = '#070606';
    ctx.fillRect(x + sh, y + sh, w, h);
  }
  ctx.fillStyle = opts.fill;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = opts.border;
  ctx.lineWidth = bw;
  ctx.strokeRect(x + bw / 2, y + bw / 2, w - bw, h - bw);
}

export async function renderShareCardBlob(
  payload: ShareCardPayload,
  cliveSvg: SVGSVGElement | null
): Promise<Blob> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback fonts
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');

  const displayFont = '"Jersey 15", "Courier New", monospace';
  const bodyFont = '"Jersey 20", "Courier New", monospace';

  // 1. Matte charcoal background + subtle pixel grid + CRT scanlines
  ctx.fillStyle = COLOR_BG;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  ctx.fillStyle = 'rgba(234, 228, 215, 0.035)';
  for (let gx = 0; gx < CARD_W; gx += 28) {
    ctx.fillRect(gx, 0, 2, CARD_H);
  }
  for (let gy = 0; gy < CARD_H; gy += 28) {
    ctx.fillRect(0, gy, CARD_W, 2);
  }

  // Outer crimson/bone poster frame (gold double-frame for PE Overlord supporters!)
  drawPixelBox(ctx, 36, 36, CARD_W - 72, CARD_H - 72, {
    fill: COLOR_PANEL,
    border: payload.isOverlord ? COLOR_GOLD : COLOR_BONE,
    borderWidth: payload.isOverlord ? 8 : 6,
    shadowOffset: 0,
  });

  // 2. Top marquee header bar
  ctx.fillStyle = COLOR_DARK;
  ctx.fillRect(42, 42, CARD_W - 84, 82);
  ctx.fillStyle = COLOR_CRIMSON;
  ctx.fillRect(42, 124, CARD_W - 84, 6);

  // Checkerboard pixel trim beneath header
  for (let cx = 42; cx < CARD_W - 42; cx += 24) {
    ctx.fillStyle = (cx / 24) % 2 === 0 ? COLOR_OXBLOOD : COLOR_DARK;
    ctx.fillRect(cx, 130, 24, 10);
  }

  // Marquee red indicator square + title + badge
  ctx.fillStyle = COLOR_SCARLET;
  ctx.fillRect(70, 72, 20, 20);

  ctx.fillStyle = COLOR_BONE;
  ctx.font = `400 44px ${displayFont}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(payload.kicker.toUpperCase(), 106, 84);

  if (payload.badge) {
    ctx.font = `400 32px ${displayFont}`;
    const badgeW = Math.ceil(ctx.measureText(payload.badge).width) + 34;
    const badgeX = CARD_W - 70 - badgeW;
    drawPixelBox(ctx, badgeX, 58, badgeW, 50, {
      fill: COLOR_CRIMSON,
      border: COLOR_BONE,
      borderWidth: 3,
      shadowOffset: 4,
    });
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText(payload.badge.toUpperCase(), badgeX + badgeW / 2, 85);
  }

  // 3. Spotlight arena holding the player's dressed Mr. Clive
  const arenaX = 76;
  const arenaY = 166;
  const arenaW = CARD_W - 152;
  const arenaH = 470;

  drawPixelBox(ctx, arenaX, arenaY, arenaW, arenaH, {
    fill: COLOR_DARK,
    border: COLOR_CRIMSON,
    borderWidth: 4,
    shadowOffset: 10,
  });

  // Reticle crosshairs inside arena
  ctx.strokeStyle = 'rgba(234, 228, 215, 0.1)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(arenaX + 24, arenaY + arenaH / 2);
  ctx.lineTo(arenaX + arenaW - 24, arenaY + arenaH / 2);
  ctx.moveTo(arenaX + arenaW / 2, arenaY + 24);
  ctx.lineTo(arenaX + arenaW / 2, arenaY + arenaH - 24);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(207, 38, 46, 0.34)';
  ctx.strokeRect(arenaX + arenaW / 2 - 190, arenaY + arenaH / 2 - 190, 380, 380);

  // Corner L-brackets
  const drawBracket = (bx: number, by: number, dx: number, dy: number) => {
    ctx.fillStyle = COLOR_BONE;
    ctx.fillRect(bx, by, dx * 32, 6);
    ctx.fillRect(bx, by, 6, dy * 32);
  };
  drawBracket(arenaX + 18, arenaY + 18, 1, 1);
  drawBracket(arenaX + arenaW - 18, arenaY + 18, -1, 1);
  drawBracket(arenaX + 18, arenaY + arenaH - 24, 1, -1);
  drawBracket(arenaX + arenaW - 18, arenaY + arenaH - 24, -1, -1);

  // Draw live rasterized Clive portrait (crisp pixel scaling)
  const cliveImg = await rasterizeLiveCliveSvg(cliveSvg);
  if (cliveImg) {
    const drawSize = 420;
    const cx = Math.round((CARD_W - drawSize) / 2);
    const cy = Math.round(arenaY + (arenaH - drawSize) / 2);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(cliveImg, cx, cy, drawSize, drawSize);
  }

  // Optional Clive petty report-card rubber stamp in top-left of spotlight arena
  if (payload.coachStamp) {
    ctx.save();
    ctx.translate(arenaX + 124, arenaY + 86);
    ctx.rotate(-0.11);
    ctx.font = `400 32px ${displayFont}`;
    const stampText = payload.coachStamp.toUpperCase();
    const stampW = Math.max(168, Math.ceil(ctx.measureText(stampText).width) + 34);
    const stampH = 54;
    drawPixelBox(ctx, -stampW / 2, -stampH / 2, stampW, stampH, {
      fill: '#130D0D',
      border: COLOR_SCARLET,
      borderWidth: 4,
      shadowOffset: 5,
    });
    ctx.fillStyle = COLOR_SCARLET;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(stampText, 0, 2);
    ctx.restore();
  }

  // Optional Sharon from Accounts pixel Polaroid sticker
  if (payload.sharonPortraitUrl) {
    try {
      const sharonImg = await loadImage(payload.sharonPortraitUrl);
      ctx.save();
      ctx.translate(arenaX + arenaW - 118, arenaY + 116);
      ctx.rotate(0.06);
      drawPixelBox(ctx, -78, -86, 156, 184, {
        fill: COLOR_BONE,
        border: '#0A0908',
        borderWidth: 4,
        shadowOffset: 6,
      });
      ctx.fillStyle = COLOR_DARK;
      ctx.fillRect(-64, -72, 128, 128);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(sharonImg, -60, -68, 120, 120);
      ctx.fillStyle = COLOR_CRIMSON;
      ctx.font = `400 26px ${displayFont}`;
      ctx.textAlign = 'center';
      ctx.fillText('♥ SHARON', 0, 78);
      ctx.restore();
    } catch {
      // Ignore optional sticker load failure
    }
  }

  // Nameplate tag pinned to bottom of arena
  const plateText = (payload.nameplate || 'MR. CLIVE // PE DEPT').toUpperCase();
  ctx.font = `400 32px ${displayFont}`;
  const plateW = Math.max(300, Math.min(680, Math.ceil(ctx.measureText(plateText).width) + 56));
  const plateH = 44;
  const plateX = Math.round((CARD_W - plateW) / 2);
  const plateY = arenaY + arenaH - 22;
  drawPixelBox(ctx, plateX, plateY, plateW, plateH, {
    fill: payload.isOverlord ? COLOR_GOLD : COLOR_CRIMSON,
    border: payload.isOverlord ? '#0A0908' : COLOR_BONE,
    borderWidth: 3,
    shadowOffset: 5,
  });
  ctx.fillStyle = payload.isOverlord ? '#11100F' : '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.fillText(plateText, CARD_W / 2, plateY + 24);

  // 4. Giant headline
  let cursorY = arenaY + arenaH + 74;
  ctx.fillStyle = COLOR_BONE;
  ctx.font = `400 92px ${displayFont}`;
  ctx.textAlign = 'center';
  ctx.fillText(payload.headline.toUpperCase(), CARD_W / 2, cursorY);
  cursorY += 56;

  // 5. Optional Stat Boxes (Victory Verdict) OR Composure Meter + Loadout Tags (Wardrobe)
  if (payload.stats && payload.stats.length > 0) {
    const count = payload.stats.length;
    const gap = 20;
    const totalW = CARD_W - 152;
    const boxW = Math.floor((totalW - gap * (count - 1)) / count);
    const boxH = 120;

    payload.stats.forEach((stat, idx) => {
      const bx = 76 + idx * (boxW + gap);
      drawPixelBox(ctx, bx, cursorY, boxW, boxH, {
        fill: COLOR_DARK,
        border: idx === 0 ? COLOR_CRIMSON : 'rgba(234, 228, 215, 0.35)',
        borderWidth: 4,
        shadowOffset: 6,
      });
      ctx.fillStyle = idx === 0 ? COLOR_SCARLET : COLOR_BONE;
      ctx.font = `400 54px ${displayFont}`;
      ctx.textAlign = 'center';
      ctx.fillText(stat.value, bx + boxW / 2, cursorY + 48);

      ctx.fillStyle = COLOR_MUTED;
      ctx.font = `400 28px ${displayFont}`;
      ctx.fillText(stat.label.toUpperCase(), bx + boxW / 2, cursorY + 94);
    });
    cursorY += boxH + 34;
  }

  if (payload.composure) {
    const barX = 76;
    const barW = CARD_W - 152;
    ctx.fillStyle = COLOR_MUTED;
    ctx.font = `400 32px ${displayFont}`;
    ctx.textAlign = 'left';
    ctx.fillText(
      `// COMPOSURE: ${payload.composure.percent}% · ${payload.composure.label}`,
      barX,
      cursorY
    );
    cursorY += 22;

    drawPixelBox(ctx, barX, cursorY, barW, 30, {
      fill: COLOR_DARK,
      border: COLOR_BONE,
      borderWidth: 3,
      shadowOffset: 4,
    });
    const fillW = Math.max(
      0,
      Math.round(((barW - 10) * payload.composure.percent) / 100)
    );
    if (fillW > 0) {
      ctx.fillStyle = COLOR_CRIMSON;
      ctx.fillRect(barX + 5, cursorY + 5, fillW, 20);
    }
    cursorY += 56;
  }

  if (payload.tags && payload.tags.length > 0) {
    ctx.font = `400 28px ${displayFont}`;
    const renderedTags = payload.tags.slice(0, 4).map((t) => `◆ ${t.toUpperCase()}`);
    const tagWidths = renderedTags.map(
      (t) => Math.ceil(ctx.measureText(t).width) + 28
    );
    const totalRowW =
      tagWidths.reduce((s, w) => s + w, 0) + (renderedTags.length - 1) * 14;
    let tx = Math.max(76, Math.round((CARD_W - totalRowW) / 2));

    renderedTags.forEach((tag, idx) => {
      const tw = tagWidths[idx];
      if (tx + tw > CARD_W - 76) return;
      drawPixelBox(ctx, tx, cursorY, tw, 44, {
        fill: COLOR_DARK,
        border: 'rgba(234, 228, 215, 0.45)',
        borderWidth: 3,
        shadowOffset: 4,
      });
      ctx.fillStyle = COLOR_BONE;
      ctx.textAlign = 'center';
      ctx.fillText(tag, tx + tw / 2, cursorY + 23);
      tx += tw + 14;
    });
    cursorY += 68;
  }

  // 6. Clive speech quote box
  const quoteBoxX = 76;
  const quoteBoxW = CARD_W - 152;
  const quoteBoxH = Math.max(175, CARD_H - 165 - cursorY);

  drawPixelBox(ctx, quoteBoxX, cursorY, quoteBoxW, quoteBoxH, {
    fill: '#130F0F',
    border: COLOR_CRIMSON,
    borderWidth: 4,
    shadowOffset: 8,
  });
  ctx.fillStyle = COLOR_SCARLET;
  ctx.fillRect(quoteBoxX, cursorY, 12, quoteBoxH);

  ctx.font = `400 36px ${bodyFont}`;
  const fullQuote = `CLIVE: “${payload.quote}”`;
  const lines = wrapText(ctx, fullQuote, quoteBoxW - 68, 4);
  const lineH = 44;
  const startTextY =
    cursorY + Math.round((quoteBoxH - lines.length * lineH) / 2) + 22;

  ctx.textAlign = 'left';
  lines.forEach((line, i) => {
    const y = startTextY + i * lineH;
    if (i === 0 && line.startsWith('CLIVE:')) {
      ctx.fillStyle = COLOR_SCARLET;
      ctx.fillText('CLIVE:', quoteBoxX + 34, y);
      const prefixW = ctx.measureText('CLIVE:').width;
      ctx.fillStyle = COLOR_BONE;
      ctx.fillText(line.slice(6), quoteBoxX + 34 + prefixW, y);
    } else {
      ctx.fillStyle = COLOR_BONE;
      ctx.fillText(line, quoteBoxX + 34, y);
    }
  });

  // 7. Crisp bottom URL brand stamp
  const footerY = CARD_H - 118;
  ctx.fillStyle = COLOR_DARK;
  ctx.fillRect(42, footerY, CARD_W - 84, 76);
  ctx.fillStyle = COLOR_CRIMSON;
  ctx.fillRect(42, footerY, CARD_W - 84, 4);

  ctx.fillStyle = COLOR_BONE;
  ctx.font = `400 42px ${displayFont}`;
  ctx.textAlign = 'left';
  ctx.fillText(
    (payload.footerUrl ?? 'KITON.ARKODAY.COM').toUpperCase(),
    72,
    footerY + 42
  );

  ctx.fillStyle = COLOR_MUTED;
  ctx.font = `400 30px ${displayFont}`;
  ctx.textAlign = 'right';
  ctx.fillText(
    (
      payload.coachWatermark ??
      payload.footerSub ??
      '4 COMPOUNDS · 2 SETS TO FAILURE'
    ).toUpperCase(),
    CARD_W - 72,
    footerY + 42
  );

  // Subtle horizontal CRT scanlines over entire card
  ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
  for (let sy = 0; sy < CARD_H; sy += 6) {
    ctx.fillRect(0, sy, CARD_W, 2);
  }

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to export PNG'));
      },
      'image/png',
      1
    );
  });
}

export async function shareOrDownloadCard(
  payload: ShareCardPayload,
  cliveSvg: SVGSVGElement | null
): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const blob = await renderShareCardBlob(payload, cliveSvg);
  const file = new File([blob], payload.filename, { type: 'image/png' });

  // Try native Web Share Sheet with PNG file on supported mobile/desktop browsers
  if (
    typeof navigator !== 'undefined' &&
    'share' in navigator &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [file] })
  ) {
    try {
      await navigator.share({
        title: 'Kit On',
        text: payload.shareText,
        files: [file],
      });
      return 'shared';
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return 'cancelled';
      }
      // Fall through to instant download on share failure
    }
  }

  // Fallback: instant PNG download
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = payload.filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'downloaded';
}
