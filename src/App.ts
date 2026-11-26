import { generateBeatMap, playSynthTick } from "./audio/beatMap";

const LANE_KEYS = ["d", "f", "j", "k"];

export function mountApp(root: HTMLElement): void {
  root.innerHTML = `
    <div style="padding:16px;display:flex;flex-direction:column;align-items:center;gap:10px;">
      <h1 style="margin:0;font-size:18px;">Rhythm Lane Runner</h1>
      <div id="hud" style="font-size:12px;color:#94a3b8;">Keys: D F J K | Combo: 0</div>
      <canvas id="ry-canvas" width="360" height="480" style="border:1px solid #1e293b;border-radius:10px;"></canvas>
    </div>
  `;

  const canvas = root.querySelector<HTMLCanvasElement>("#ry-canvas")!;
  const hud = root.querySelector<HTMLElement>("#hud")!;
  const ctx = canvas.getContext("2d")!;
  const notes = generateBeatMap(120, 16);
  let audioCtx: AudioContext | null = null;
  let combo = 0;
  const start = performance.now();

  window.addEventListener("keydown", (e) => {
    const lane = LANE_KEYS.indexOf(e.key.toLowerCase());
    if (lane === -1) return;
    if (!audioCtx) audioCtx = new AudioContext();
    const elapsed = (performance.now() - start) / 1000;
    const target = notes.find((n) => !n.hit && n.lane === lane && Math.abs(n.timeSec - elapsed) < 0.22);
    if (target) {
      target.hit = true;
      combo++;
      playSynthTick(audioCtx, 330 + lane * 110);
    } else {
      combo = 0;
    }
  });

  const loop = (now: number) => {
    const elapsed = (now - start) / 1000;
    ctx.clearRect(0, 0, 360, 480);
    ctx.strokeStyle = "#334155";
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 90, 0);
      ctx.lineTo(i * 90, 480);
      ctx.stroke();
    }
    ctx.fillStyle = "#22c55e";
    ctx.fillRect(0, 410, 360, 6);

    ctx.fillStyle = "#38bdf8";
    for (const n of notes) {
      if (n.hit) continue;
      const y = 410 - (n.timeSec - elapsed) * 220;
      if (y > -20 && y < 500) {
        ctx.fillRect(n.lane * 90 + 12, y - 10, 66, 20);
      }
    }
    hud.textContent = `Keys: D F J K | Combo: ${combo}`;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
