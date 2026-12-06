import { describe, expect, it } from 'vitest';
import { advance, BALLOON_X, createFlight, difficulty, FIRST_BIRD_METER, HEIGHT, MAX_SCALE, MIN_SCALE, push } from './simulation';

describe('Pushy Balloon flight', () => {
  it('counts meters, drifts downward, and shrinks without a push', () => {
    const flight = createFlight();
    advance(flight, 1);
    expect(flight.meters).toBe(2);
    expect(flight.y).toBeCloseTo(HEIGHT / 2 + 120);
    expect(flight.scale).toBeCloseTo(0.9);
    expect(flight.spikes).toHaveLength(2);
  });

  it('rises and grows on a push over the original 200 ms action', () => {
    const flight = createFlight();
    push(flight);
    advance(flight, 0.2);
    expect(flight.y).toBeCloseTo(HEIGHT / 2 - 100 + 24);
    expect(flight.scale).toBeCloseTo(1.15 * Math.pow(0.9, 0.2));
    expect(flight.pushes).toHaveLength(0);
  });

  it('pops on either scrolling spike row and freezes the run', () => {
    for (const top of [true, false]) {
      const flight = createFlight();
      advance(flight, 2);
      flight.y = top ? 55 : HEIGHT - 55;
      advance(flight, 0.05);
      expect(flight.status).toBe('popped');
      const meters = flight.meters;
      push(flight);
      advance(flight, 1);
      expect(flight.meters).toBe(meters);
      expect(flight.poppedFor).toBeGreaterThan(1);
      expect(flight.pushes).toHaveLength(0);
    }
  });

  it('can survive the spike field with regularly timed pushes', () => {
    const flight = createFlight();
    for (let second = 0; second < 6; second++) {
      push(flight);
      advance(flight, 1);
    }
    expect(flight.status).toBe('flying');
    expect(flight.meters).toBe(7);
  });

  it('spawns the first hazard bird at the cutoff, not before', () => {
    const flight = createFlight();
    while (flight.meters < FIRST_BIRD_METER - 1 && flight.status === 'flying') {
      push(flight);
      advance(flight, 1);
    }
    expect(flight.meters).toBe(FIRST_BIRD_METER - 1);
    expect(flight.birds).toHaveLength(0);
    push(flight);
    advance(flight, 1);
    expect(flight.meters).toBe(FIRST_BIRD_METER);
    expect(flight.birds).toHaveLength(1);
  });

  it('keeps perfectly sustained flight bounded through 100 meters', () => {
    const flight = createFlight();
    let birds = false;
    for (let i = 0; i < 2000; i++) {
      if (flight.y > HEIGHT / 2 + 34 && !flight.pushes.length) push(flight);
      advance(flight, .05);
      birds ||= flight.birds.length > 0;
      expect(flight.scale).toBeGreaterThanOrEqual(MIN_SCALE);
      expect(flight.scale).toBeLessThanOrEqual(MAX_SCALE);
    }
    expect(flight.status).toBe('flying');
    expect(flight.meters).toBe(101);
    expect(birds).toBe(true);
  });

  it('introduces faster birds and narrower gaps and detects bird collisions', () => {
    expect(difficulty(40).spikeHeight).toBeGreaterThan(difficulty(1).spikeHeight);
    expect(difficulty(40).birdSpeed).toBeGreaterThan(difficulty(1).birdSpeed);
    const flight = createFlight();
    flight.y = HEIGHT / 2 - 140;
    flight.birds.push({ x: BALLOON_X, y: flight.y, lane: -1 });
    advance(flight, .01);
    expect(flight.status).toBe('popped');
  });
});
