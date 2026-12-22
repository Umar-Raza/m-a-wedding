/**
 * Gulab ki pattiyan: poori screen par upar se girti hain aur khatam ho jati hain.
 * Sirf tab chalti hain jab bulaya jaye, is liye phone ki battery par bojh nahi.
 */
interface Petal {
  x: number;
  y: number;
  size: number;
  fall: number;
  sway: number;
  phase: number;
  turn: number;
  color: string;
}

const COLORS = ['#b3233a', '#d14a5f', '#8f1a2c', '#e58a97'];
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

let canvas: HTMLCanvasElement | null = null;
let list: Petal[] = [];
let last = 0;

export function petals(count: number) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  for (let i = 0; i < count; i++) {
    list.push({
      x: rnd(0, innerWidth),
      y: rnd(-innerHeight * 0.75, -20),
      size: rnd(8, 15),
      fall: rnd(95, 170),
      sway: rnd(12, 34),
      phase: rnd(0, 6.28),
      turn: rnd(0.8, 2),
      color: COLORS[i % COLORS.length],
    });
  }
  if (canvas) return;

  canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:60;pointer-events:none';
  const dpr = Math.min(devicePixelRatio, 2);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  canvas.getContext('2d')!.scale(dpr, dpr);
  document.body.append(canvas);
  last = performance.now();
  requestAnimationFrame(frame);
}

function frame(now: number) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d')!;
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  ctx.clearRect(0, 0, innerWidth, innerHeight);

  for (const p of list) {
    p.y += p.fall * dt;
    p.phase += p.turn * dt;
    ctx.save();
    ctx.translate(p.x + Math.sin(p.phase) * p.sway, p.y);
    ctx.rotate(Math.sin(p.phase * 0.8) * 1.2);
    ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(p.phase * 1.3)));
    ctx.beginPath();
    ctx.moveTo(0, p.size);
    ctx.bezierCurveTo(-p.size * 1.1, p.size * 0.2, -p.size * 0.8, -p.size, 0, -p.size * 0.7);
    ctx.bezierCurveTo(p.size * 0.8, -p.size, p.size * 1.1, p.size * 0.2, 0, p.size);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.restore();
  }

  list = list.filter((p) => p.y < innerHeight + 30);
  if (list.length) requestAnimationFrame(frame);
  else {
    canvas.remove();
    canvas = null;
  }
}
