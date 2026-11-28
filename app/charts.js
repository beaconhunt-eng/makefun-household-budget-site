// charts.js — the site's charts, drawn straight onto <canvas> with the
// Canvas 2D API. No chart library is used: a donut for spending by category
// and grouped bars for the six-month income-versus-spending trend.

import { moneyShort } from './format.js';

function fitCanvas(canvas) {
  const ratio = window.devicePixelRatio || 1;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return null;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { ctx, width, height };
}

// Donut: one slice per category with spending, biggest slice first, with a
// hole in the middle that shows the month's total spending.
export function drawDonut(canvas, slices) {
  const fit = fitCanvas(canvas);
  if (!fit) return;
  const { ctx, width, height } = fit;
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const cx = width / 2;
  const cy = height / 2;
  const outer = Math.min(width, height) / 2 - 8;
  const inner = outer * 0.62;
  ctx.clearRect(0, 0, width, height);
  if (total <= 0) {
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('No spending yet', cx, cy);
    return;
  }
  let angle = -Math.PI / 2;
  for (const slice of slices) {
    const sweep = (slice.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = slice.color;
    ctx.fill();
    angle += sweep;
  }
  // Punch the hole and label the total.
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#1e293b';
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(moneyShort(total), cx, cy - 2);
  ctx.fillStyle = '#64748b';
  ctx.font = '500 12px system-ui, sans-serif';
  ctx.fillText('spent in Nov', cx, cy + 16);
}

// Grouped bars: income (green) beside spending (amber) for each month,
// with the month name under each pair and the value on top of each bar.
export function drawTrendBars(canvas, months) {
  const fit = fitCanvas(canvas);
  if (!fit) return;
  const { ctx, width, height } = fit;
  const padLeft = 8;
  const padRight = 8;
  const padTop = 26;
  const padBottom = 26;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const maxValue = Math.max(...months.map((m) => Math.max(m.income, m.spent)), 1);
  const slot = plotW / months.length;
  const barW = Math.min(22, (slot - 18) / 2);
  ctx.clearRect(0, 0, width, height);
  // Baseline.
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padLeft, padTop + plotH);
  ctx.lineTo(width - padRight, padTop + plotH);
  ctx.stroke();
  months.forEach((m, i) => {
    const x0 = padLeft + i * slot + (slot - barW * 2 - 6) / 2;
    const incomeH = (m.income / maxValue) * plotH;
    const spentH = (m.spent / maxValue) * plotH;
    ctx.fillStyle = '#2f6f5e';
    ctx.fillRect(x0, padTop + plotH - incomeH, barW, incomeH);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(x0 + barW + 6, padTop + plotH - spentH, barW, spentH);
    ctx.fillStyle = '#334155';
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(moneyShort(m.income), x0 + barW / 2, padTop + plotH - incomeH - 5);
    ctx.fillText(moneyShort(m.spent), x0 + barW + 6 + barW / 2, padTop + plotH - spentH - 5);
    ctx.fillStyle = '#64748b';
    ctx.font = '500 12px system-ui, sans-serif';
    ctx.fillText(m.month, x0 + barW + 3, height - 8);
  });
}
