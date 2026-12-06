import './style.css';
import { createRenderer } from './renderer';
import { advance, createFlight, push } from './simulation';

const canvas = document.querySelector<HTMLCanvasElement>('#game')!;
const draw = createRenderer(canvas);
const recordKey = 'pushy-balloon-best';
let flight = createFlight();
let record = 0;
try { record = Number(localStorage.getItem(recordKey)) || 0; } catch { /* Keep playing without a save. */ }

function finishFlight(): void {
  if (flight.meters > record) {
    record = flight.meters;
    try { localStorage.setItem(recordKey, String(record)); } catch { /* Keep the record for this visit. */ }
  }
  flight = createFlight();
}

canvas.addEventListener('pointerdown', event => {
  if (event.button === 0) push(flight);
});
window.addEventListener('keydown', event => {
  if (event.code !== 'Space' || event.altKey || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  if (!event.repeat) push(flight);
});

let previousTime = performance.now();
function frame(time: number): void {
  const elapsed = Math.min(0.05, (time - previousTime) / 1000);
  previousTime = time;
  if (!document.hidden) {
    advance(flight, elapsed);
    if (flight.poppedFor >= 1) finishFlight();
    draw(flight);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
