import type { CaballeroProfile, CaballeroProgress } from '../types/caballeros';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  focusY = 0.2
) {
  const imgRatio = img.width / img.height;
  const boxRatio = dw / dh;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) * focusY;
  }

  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

/**
 * Generates a high-resolution (1080x1350) Kingsman-style Secret Order
 * Official Knight of Honor Credential PNG for a verified groomsman.
 */
export async function generateCaballeroCredential(
  profile: CaballeroProfile,
  progress: CaballeroProgress
): Promise<{ dataUrl: string; blob: Blob; filename: string }> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D no disponible');

  // 1. Deep Obsidian & Emerald Kingsman Background
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, '#050908');
  bgGrad.addColorStop(0.5, '#0b1411');
  bgGrad.addColorStop(1, '#040706');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle gold radial glow behind portrait
  const glow = ctx.createRadialGradient(W / 2, 470, 30, W / 2, 470, 480);
  glow.addColorStop(0, 'rgba(212, 175, 55, 0.24)');
  glow.addColorStop(0.55, 'rgba(212, 175, 55, 0.06)');
  glow.addColorStop(1, 'rgba(5, 9, 8, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // 2. Double Gilded Borders & Corner Marks
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.85)';
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 42, W - 84, H - 84);

  ctx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(58, 58, W - 116, H - 116);

  // 3. Top Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#d4af37';
  ctx.font = '600 22px "Cinzel", Georgia, serif';
  ctx.fillText('LA ORDEN SECRETA  ·  OPERACIÓN 31·01·27', W / 2, 122);

  ctx.fillStyle = 'rgba(245, 224, 158, 0.65)';
  ctx.font = '500 17px "Montserrat", sans-serif';
  ctx.fillText('CREDENCIAL OFICIAL DE IDENTIDAD VERIFICADA', W / 2, 158);

  // Thin horizontal gold divider
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(220, 182);
  ctx.lineTo(W - 220, 182);
  ctx.stroke();

  // 4. Portrait Frame
  const frameW = 420;
  const frameH = 520;
  const frameX = (W - frameW) / 2;
  const frameY = 220;

  // Outer gold frame
  ctx.fillStyle = '#0d1512';
  ctx.fillRect(frameX - 10, frameY - 10, frameW + 20, frameH + 20);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 3;
  ctx.strokeRect(frameX - 10, frameY - 10, frameW + 20, frameH + 20);

  try {
    const portrait = await loadImage(profile.portraitUrl);
    ctx.save();
    ctx.beginPath();
    ctx.rect(frameX, frameY, frameW, frameH);
    ctx.clip();
    drawCoverImage(ctx, portrait, frameX, frameY, frameW, frameH, 0.18);

    // Subtle noir-gold vignette on portrait bottom
    const pVig = ctx.createLinearGradient(0, frameY + frameH * 0.65, 0, frameY + frameH);
    pVig.addColorStop(0, 'rgba(5, 9, 8, 0)');
    pVig.addColorStop(1, 'rgba(5, 9, 8, 0.82)');
    ctx.fillStyle = pVig;
    ctx.fillRect(frameX, frameY, frameW, frameH);
    ctx.restore();
  } catch {
    ctx.fillStyle = '#121c18';
    ctx.fillRect(frameX, frameY, frameW, frameH);
  }

  // Stamp badge on portrait bottom
  const orderText = progress.passedOrder
    ? `DIGNO #${progress.passedOrder} DE 6`
    : 'IDENTIDAD VERIFICADA';
  ctx.fillStyle = '#d4af37';
  ctx.font = '700 20px "Cinzel", Georgia, serif';
  ctx.fillText(orderText, W / 2, frameY + frameH - 22);

  // 5. Name & Codename
  ctx.fillStyle = '#d4af37';
  ctx.font = '600 22px "Cinzel", Georgia, serif';
  ctx.fillText(
    `EXPEDIENTE ${profile.agentNumber}  ·  ${profile.codename.toUpperCase()}`,
    W / 2,
    808
  );

  ctx.fillStyle = '#fdf6e3';
  ctx.font = '600 72px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(profile.name.toUpperCase(), W / 2, 886);

  ctx.fillStyle = 'rgba(245, 224, 158, 0.9)';
  ctx.font = '600 26px "Cinzel", Georgia, serif';
  ctx.fillText('CABALLERO DE HONOR OFICIAL', W / 2, 942);

  // 6. Classified Meeting Banner
  const boxX = 110;
  const boxY = 988;
  const boxW = W - 220;
  const boxH = 175;
  ctx.fillStyle = 'rgba(212, 175, 55, 0.08)';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  ctx.fillStyle = '#f5dc8c';
  ctx.font = '700 21px "Cinzel", Georgia, serif';
  ctx.fillText('ACCESO CONCEDIDO A LA REUNIÓN SECRETA', W / 2, boxY + 52);

  ctx.fillStyle = 'rgba(245, 240, 225, 0.85)';
  ctx.font = '400 23px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(
    '«Has superado la prueba y demostrado tu valía ante la Orden.',
    W / 2,
    boxY + 100
  );
  ctx.fillText(
    'Las coordenadas de la Reunión del Consejo te serán reveladas pronto.»',
    W / 2,
    boxY + 136
  );

  // 7. Footer
  ctx.fillStyle = '#d4af37';
  ctx.font = '600 22px "Cinzel", Georgia, serif';
  ctx.fillText('BODA RAÚL ERNESTO & MARÍA CAMILA', W / 2, 1228);

  ctx.fillStyle = 'rgba(245, 224, 158, 0.65)';
  ctx.font = '500 18px "Montserrat", sans-serif';
  ctx.fillText('31 DE ENERO DE 2027  ·  COPACABANA, ANTIOQUIA', W / 2, 1264);

  const dataUrl = canvas.toDataURL('image/png');
  const blob: Blob = await new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Error generando PNG'))), 'image/png');
  });

  return {
    dataUrl,
    blob,
    filename: `credencial-caballero-${profile.id}.png`,
  };
}
