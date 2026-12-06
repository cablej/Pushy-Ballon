import balloonUrl from '../../Pushy Ballon/Images.xcassets/balloon.imageset/balloon.png';
import spikeUrl from '../../Pushy Ballon/Images.xcassets/spikes.imageset/spikes.png';
import backgroundUrl from '../../Pushy Ballon/Images.xcassets/pBackgroundHorizontal.imageset/pBackgroundHorizontal.png';
import middleUrl from '../../Pushy Ballon/Images.xcassets/pMiddleHorizontal.imageset/pMiddleHorizontal.png';
import foregroundUrl from '../../Pushy Ballon/Images.xcassets/pForegroundHorizontal.imageset/pForegroundHorizontal.png';
import bird1 from '../../Pushy Ballon/Images.xcassets/bird.atlas/bird1.png';
import bird2 from '../../Pushy Ballon/Images.xcassets/bird.atlas/bird2.png';
import bird3 from '../../Pushy Ballon/Images.xcassets/bird.atlas/bird3.png';
import bird4 from '../../Pushy Ballon/Images.xcassets/bird.atlas/bird4.png';
import bird5 from '../../Pushy Ballon/Images.xcassets/bird.atlas/bird5.png';
import bird6 from '../../Pushy Ballon/Images.xcassets/bird.atlas/bird6.png';
import bird7 from '../../Pushy Ballon/Images.xcassets/bird.atlas/bird7.png';
import bird8 from '../../Pushy Ballon/Images.xcassets/bird.atlas/bird8.png';
import bubbleUrl from '../../Pushy Ballon/bubble.png';
import shredsUrl from '../../balloonShreds.png';
import { BALLOON_X, difficulty, FIRST_BIRD_METER, type Flight, HEIGHT, SPIKE_WIDTH, WIDTH } from './simulation';

function bitmap(src: string): HTMLImageElement {
  const image = new Image();
  image.src = src;
  return image;
}

const balloon = bitmap(balloonUrl);
const spike = bitmap(spikeUrl);
const bubble = bitmap(bubbleUrl);
const shreds = bitmap(shredsUrl);
const birds = [bird1, bird2, bird3, bird4, bird5, bird6, bird7, bird8].map(bitmap);
const layers = [
  { sprite: bitmap(backgroundUrl), speed: 33 },
  { sprite: bitmap(middleUrl), speed: 63 },
  { sprite: bitmap(foregroundUrl), speed: 120 },
];

function ready(image: HTMLImageElement): boolean {
  return image.complete && image.naturalWidth !== 0;
}

export function createRenderer(canvas: HTMLCanvasElement): (flight: Flight) => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is unavailable');
  function resize() {
    const { width, height } = canvas.getBoundingClientRect();
    const pixelRatio = Math.min(3, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(width * pixelRatio));
    canvas.height = Math.max(1, Math.round(height * pixelRatio));
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  return flight => {
    const time = flight.seconds + flight.poppedFor;
    ctx.setTransform(canvas.width / WIDTH, 0, 0, canvas.height / HEIGHT, 0, 0);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    for (const { sprite, speed } of layers) {
      if (!ready(sprite)) continue;
      const w = sprite.naturalWidth;
      const h = sprite.naturalHeight;
      let x = (WIDTH - w) / 2 - (time * speed) % w;
      while (x + w <= 0) x += w;
      for (; x < WIDTH; x += w) ctx.drawImage(sprite, x, (HEIGHT - h) / 2);
    }

    const bird = birds[Math.floor(time * 10) % birds.length];
    if (ready(bird)) {
      if (flight.meters < FIRST_BIRD_METER) ctx.drawImage(bird, (WIDTH - 95) / 2, (HEIGHT - 86) / 2, 95, 86);
      for (const hazard of flight.birds) ctx.drawImage(bird, hazard.x - 33, hazard.y - 30, 66, 60);
    }

    ctx.fillStyle = '#fff';
    ctx.font = '900 36px "Avenir Next", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    const label = `${flight.meters}m`;
    const metrics = ctx.measureText(label);
    ctx.fillText(label, WIDTH / 2, 60 + (metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent) / 2);

    if (flight.status === 'flying' && ready(balloon)) {
      ctx.save();
      ctx.translate(BALLOON_X, flight.y);
      ctx.rotate(flight.rotation);
      ctx.scale(flight.scale, flight.scale);
      ctx.drawImage(balloon, -45, -60, 90, 120);
      ctx.restore();
    }

    if (flight.status === 'flying' && ready(bubble)) {
      for (let i = 0; i < 15; i++) {
        const age = ((time + i / 15) % 1);
        const angle = flight.rotation + Math.PI / 2 + Math.sin(i * 1.9) * 0.2;
        const size = 8 + i % 6;
        ctx.globalAlpha = 0.8 - (i % 4) * 0.13;
        ctx.drawImage(bubble, BALLOON_X - 50 + age * Math.cos(angle) * 80, flight.y - 14 + age * Math.sin(angle) * 80, size, size);
      }
      ctx.globalAlpha = 1;
    }

    if (ready(spike)) {
      const { spikeHeight } = difficulty(flight.meters);
      for (const x of flight.spikes) {
        ctx.drawImage(spike, x - SPIKE_WIDTH / 2, HEIGHT - spikeHeight, SPIKE_WIDTH, spikeHeight);
        ctx.save();
        ctx.translate(x, spikeHeight);
        ctx.rotate(Math.PI);
        ctx.drawImage(spike, -SPIKE_WIDTH / 2, 0, SPIKE_WIDTH, spikeHeight);
        ctx.restore();
      }
    }

    if (flight.status === 'popped' && flight.poppedFor < 0.28 && ready(shreds)) {
      const age = flight.poppedFor;
      for (let i = 0; i < 28; i++) {
        const angle = i * Math.PI / 14;
        const distance = (age % 0.03) * (375 + i % 7 * 80);
        ctx.save();
        ctx.translate(BALLOON_X + Math.cos(angle) * distance, flight.y + Math.sin(angle) * distance);
        ctx.rotate(angle * 3.1);
        ctx.globalAlpha = Math.max(0, 0.95 - age * 3);
        ctx.drawImage(shreds, -12, -6, 24, 12);
        ctx.restore();
      }
    }
  };
}
