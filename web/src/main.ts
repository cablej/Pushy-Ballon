import './style.css';
import { createRenderer } from './renderer';
import { advance, createFlight, push } from './simulation';

const canvas = document.querySelector<HTMLCanvasElement>('#game')!;
const overlay = document.querySelector<HTMLDivElement>('#overlay')!;
const start = document.querySelector<HTMLButtonElement>('#start')!;
const title = document.querySelector<HTMLHeadingElement>('#title')!;
const eyebrow = document.querySelector<HTMLParagraphElement>('#eyebrow')!;
const prompt = document.querySelector<HTMLParagraphElement>('#prompt')!;
const distance = document.querySelector<HTMLDivElement>('#distance')!;
const meters = distance.querySelector('strong')!;
const best = document.querySelector<HTMLElement>('#best')!;
const recordKey = 'pushy-balloon-best';
const render = createRenderer(canvas);
let flight = createFlight();
let mode: 'ready' | 'active' | 'over' = 'ready';
let record = 0;
try {
  record = Number(localStorage.getItem(recordKey)) || 0;
} catch {
  // The game is still playable when storage is unavailable.
}
best.textContent = `${record} m`;

function startFlight(): void {
  flight = createFlight();
  mode = 'active';
  start.blur();
  overlay.hidden = true;
  distance.hidden = false;
  meters.textContent = `${flight.meters} m`;
}

function showResult(): void {
  mode = 'over';
  if (flight.meters > record) {
    record = flight.meters;
    best.textContent = `${record} m`;
    try {
      localStorage.setItem(recordKey, String(record));
    } catch {
      // Keep the best score in memory for this visit.
    }
  }
  eyebrow.textContent = 'FLIGHT COMPLETE';
  title.textContent = `${flight.meters} m`;
  prompt.textContent = 'The balloon popped! How far can you fly next time?';
  start.firstChild!.textContent = 'Fly again ';
  distance.hidden = true;
  overlay.hidden = false;
  start.focus({ preventScroll: true });
}

start.addEventListener('click', startFlight);
canvas.addEventListener('pointerdown', event => {
  if (event.button !== 0 || mode !== 'active') return;
  push(flight);
});

window.addEventListener('keydown', event => {
  if (event.code !== 'Space' || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.target === start && mode !== 'active') return;
  event.preventDefault();
  if (event.repeat) return;
  if (mode === 'active') push(flight);
  else startFlight();
});

let previousTime = performance.now();
function frame(time: number): void {
  const elapsed = Math.min(0.05, (time - previousTime) / 1000);
  previousTime = time;
  if (mode === 'active' && !document.hidden) {
    const previousMeters = flight.meters;
    advance(flight, elapsed);
    if (flight.meters !== previousMeters) meters.textContent = `${flight.meters} m`;
    if (flight.poppedFor >= 1) showResult();
  }
  render(flight, time / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
