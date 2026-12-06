export const WIDTH = 390;
export const HEIGHT = 680;
export const BALLOON_X = WIDTH / 2;
export const SPIKE_HEIGHT = 40;
export const SPIKE_WIDTH = SPIKE_HEIGHT * 131 / 51;

const GRAVITY_DRIFT = 120;
const PUSH_DISTANCE = 100;
const PUSH_DURATION = 0.2;
const BALLOON_RADIUS = 45;

export interface Flight {
  status: 'flying' | 'popped';
  seconds: number;
  meters: number;
  y: number;
  scale: number;
  rotation: number;
  spikes: number[];
  poppedFor: number;
  pushes: number[];
}

export function createFlight(): Flight {
  return {
    status: 'flying',
    seconds: 0,
    meters: 1,
    y: HEIGHT / 2,
    scale: 1,
    rotation: 115,
    spikes: [WIDTH - WIDTH % Math.floor(SPIKE_WIDTH) + SPIKE_WIDTH],
    poppedFor: 0,
    pushes: [],
  };
}

export function push(flight: Flight): void {
  if (flight.status === 'flying') flight.pushes.push(PUSH_DURATION);
}

function hitsSpikes(flight: Flight, radius: number): boolean {
  for (const x of flight.spikes) {
    const dx = Math.max(0, Math.abs(BALLOON_X - x) - SPIKE_WIDTH / 2);
    const dy = Math.max(0, Math.min(flight.y, HEIGHT - flight.y) - SPIKE_HEIGHT);
    if (dx * dx + dy * dy <= radius * radius) return true;
  }
  return false;
}

export function advance(flight: Flight, elapsed: number): void {
  let remaining = elapsed;
  while (remaining > 1e-9) {
    const dt = Math.min(remaining, 1 / 120);
    remaining -= dt;
    if (flight.status === 'popped') {
      flight.poppedFor += dt;
      continue;
    }

    const previousMeters = flight.meters;
    flight.seconds += dt;
    flight.meters = 1 + Math.floor(flight.seconds + 1e-9);
    for (let i = 0; i < flight.spikes.length; i++) flight.spikes[i] -= SPIKE_WIDTH * dt;
    flight.spikes = flight.spikes.filter(x => x + SPIKE_WIDTH / 2 >= 0);
    if (flight.meters > previousMeters) {
      flight.spikes.push(WIDTH - WIDTH % Math.floor(SPIKE_WIDTH) + SPIKE_WIDTH);
    }

    flight.y += GRAVITY_DRIFT * dt;
    flight.scale *= Math.pow(0.9, dt);
    flight.rotation -= Math.PI / 2 * dt;
    for (let i = flight.pushes.length - 1; i >= 0; i--) {
      const applied = Math.min(dt, flight.pushes[i]);
      flight.y -= PUSH_DISTANCE * applied / PUSH_DURATION;
      flight.scale *= Math.pow(1.15, applied / PUSH_DURATION);
      flight.pushes[i] -= applied;
      if (flight.pushes[i] <= 1e-9) flight.pushes.splice(i, 1);
    }

    const radius = Math.min(HEIGHT / 2, BALLOON_RADIUS * flight.scale);
    flight.y = Math.max(radius, Math.min(HEIGHT - radius, flight.y));
    if (hitsSpikes(flight, radius)) {
      flight.status = 'popped';
      flight.pushes.length = 0;
    }
  }
}
