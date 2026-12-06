import { describe, expect, it } from 'vitest';
import { advance, createFlight, HEIGHT, push } from './simulation';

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
});
