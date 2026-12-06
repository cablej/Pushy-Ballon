export const WIDTH = 320;
export const HEIGHT = 568;
export const BALLOON_X = WIDTH / 2;
export const SPIKE_HEIGHT = 40;
export const SPIKE_WIDTH = SPIKE_HEIGHT * 131 / 51;
export const FIRST_BIRD_METER = 8;

const GRAVITY_DRIFT = 120;
const PUSH_DISTANCE = 100;
const PUSH_DURATION = 0.2;
const BALLOON_RADIUS = 45;
export const MIN_SCALE = 0.72;
export const MAX_SCALE = 1.23;

export type Bird = { x: number; y: number; lane: -1 | 1 };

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
  birds: Bird[];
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
    birds: [],
  };
}

export function difficulty(meters: number): { spikeHeight: number; birdSpeed: number; birdInterval: number; wind: number } {
  const tier = Math.min(5, Math.max(0, Math.floor((meters - 1) / 10)));
  return {
    spikeHeight: SPIKE_HEIGHT + tier * 4,
    birdSpeed: 95 + tier * 11,
    birdInterval: 7 - Math.floor(tier / 2),
    wind: meters >= 18 ? Math.sin((meters - 18) * Math.PI / 8) * Math.min(24, tier * 8) : 0,
  };
}

export function push(flight: Flight): void {
  if (flight.status === 'flying') flight.pushes.push(PUSH_DURATION);
}

function hitsSpikes(flight: Flight, radius: number, spikeHeight: number): boolean {
  for (const x of flight.spikes) {
    const dx = Math.max(0, Math.abs(BALLOON_X - x) - SPIKE_WIDTH / 2);
    const dy = Math.max(0, Math.min(flight.y, HEIGHT - flight.y) - spikeHeight);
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
    const hazard = difficulty(flight.meters);
    for (let i = 0; i < flight.spikes.length; i++) flight.spikes[i] -= SPIKE_WIDTH * dt;
    flight.spikes = flight.spikes.filter(x => x + SPIKE_WIDTH / 2 >= 0);
    if (flight.meters > previousMeters) {
      flight.spikes.push(WIDTH - WIDTH % Math.floor(SPIKE_WIDTH) + SPIKE_WIDTH);
      if (flight.meters === FIRST_BIRD_METER ||
          (flight.meters > FIRST_BIRD_METER && flight.meters % hazard.birdInterval === 0)) {
        const lane = flight.meters % 2 === 0 ? -1 : 1;
        if (!flight.birds.some(bird => bird.x > WIDTH * 0.65)) {
          flight.birds.push({ x: WIDTH + 48, y: HEIGHT / 2 + lane * 140, lane });
        }
      }
    }
    for (const bird of flight.birds) {
      bird.x -= hazard.birdSpeed * dt;
      bird.y = HEIGHT / 2 + bird.lane * (140 + Math.sin((WIDTH - bird.x) / 30) * 18);
    }
    flight.birds = flight.birds.filter(bird => bird.x > -48);

    flight.y += (GRAVITY_DRIFT + hazard.wind) * dt;
    flight.scale *= Math.pow(0.9, dt);
    flight.rotation -= Math.PI / 2 * dt;
    for (let i = flight.pushes.length - 1; i >= 0; i--) {
      const applied = Math.min(dt, flight.pushes[i]);
      flight.y -= PUSH_DISTANCE * applied / PUSH_DURATION;
      flight.scale *= Math.pow(1.15, applied / PUSH_DURATION);
      flight.pushes[i] -= applied;
      if (flight.pushes[i] <= 1e-9) flight.pushes.splice(i, 1);
    }
    flight.scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, flight.scale));

    const radius = Math.min(HEIGHT / 2, BALLOON_RADIUS * flight.scale);
    flight.y = Math.max(radius, Math.min(HEIGHT - radius, flight.y));
    if (hitsSpikes(flight, radius, hazard.spikeHeight) ||
        flight.birds.some(bird => Math.hypot(bird.x - BALLOON_X, bird.y - flight.y) < radius + 20)) {
      flight.status = 'popped';
      flight.pushes.length = 0;
    }
  }
}
