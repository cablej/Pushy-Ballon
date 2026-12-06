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
import { BALLOON_X, type Flight, HEIGHT, SPIKE_HEIGHT, SPIKE_WIDTH, WIDTH } from './simulation';

function bitmap(src: string): HTMLImageElement {
  const image = new Image();
  image.src = src;
  return image;
}

const balloon = bitmap(balloonUrl);
const spike = bitmap(spikeUrl);
const birds = [bird1, bird2, bird3, bird4, bird5, bird6, bird7, bird8].map(bitmap);
const layers = [
  { sprite: bitmap(backgroundUrl), speed: 13 },
  { sprite: bitmap(middleUrl), speed: 31 },
  { sprite: bitmap(foregroundUrl), speed: 58 },
];

function ready(image: HTMLImageElement): boolean {
  return image.complete && image.naturalWidth !== 0;
}

export function createRenderer(canvas: HTMLCanvasElement): (flight: Flight, time: number) => void {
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

  return (flight, time) => {
    ctx.setTransform(canvas.width / WIDTH, 0, 0, canvas.height / HEIGHT, 0, 0);
    ctx.fillStyle = '#72c0e5';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    for (const { sprite, speed } of layers) {
      if (!ready(sprite)) continue;
      const tileWidth = HEIGHT * sprite.naturalWidth / sprite.naturalHeight;
      const offset = (flight.seconds * speed) % tileWidth;
      for (let x = -offset; x < WIDTH; x += tileWidth) {
        ctx.drawImage(sprite, x, 0, tileWidth + 0.5, HEIGHT);
      }
    }

    const bird = birds[Math.floor(time * 10) % birds.length];
    if (ready(bird)) ctx.drawImage(bird, WIDTH / 2 + 22, HEIGHT / 2 - 68, 70, 64);

    if (ready(spike)) {
      for (const x of flight.spikes) {
        ctx.drawImage(spike, x - SPIKE_WIDTH / 2, HEIGHT - SPIKE_HEIGHT, SPIKE_WIDTH, SPIKE_HEIGHT);
        ctx.save();
        ctx.translate(x, SPIKE_HEIGHT);
        ctx.rotate(Math.PI);
        ctx.drawImage(spike, -SPIKE_WIDTH / 2, 0, SPIKE_WIDTH, SPIKE_HEIGHT);
        ctx.restore();
      }
    }

    if (flight.status === 'popped') {
      const age = flight.poppedFor;
      ctx.globalAlpha = Math.max(0, 1 - age);
      for (let i = 0; i < 12; i++) {
        const angle = i * Math.PI / 6;
        const distance = age * (70 + (i % 4) * 35);
        ctx.fillStyle = ['#ba1d45', '#f85a61', '#ffd8ae'][i % 3];
        ctx.beginPath();
        ctx.arc(BALLOON_X + Math.cos(angle) * distance, flight.y + Math.sin(angle) * distance, 3 + i % 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      return;
    }

    ctx.strokeStyle = '#fff9d8aa';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const phase = (time * (40 + i * 4) + i * 15) % 113;
      const x = BALLOON_X - 28 - phase;
      const y = flight.y + 8 + Math.sin(i * 1.7) * (phase / 3 + 6);
      ctx.globalAlpha = (1 - phase / 113) * 0.85;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 5 - i % 4, y + 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    if (ready(balloon)) {
      ctx.save();
      ctx.translate(BALLOON_X, flight.y);
      ctx.rotate(flight.rotation);
      ctx.scale(flight.scale, flight.scale);
      ctx.drawImage(balloon, -45, -60, 90, 120);
      ctx.restore();
    }
  };
}
