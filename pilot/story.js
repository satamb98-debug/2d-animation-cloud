
G.config({
  W: 1080,
  H: 1920,
  FPS: 24,
  DURATION: 60,
  slug: 'paper-boat-little-bird',
  paper: '#DCEAF0'
});

const W = 1080;
const H = 1920;

function segment(t, a, b) {
  const x = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
}

function mix(a, b, p) {
  return a + (b - a) * p;
}

function ellipse(ctx, x, y, rx, ry, color, rotation = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function path(ctx, points, fill, stroke = null, lineWidth = 2) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i][0], points[i][1]);
  }
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function background(ctx, t) {
  const sunrise = segment(t, 40, 58);

  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#667F91');
  sky.addColorStop(0.48, '#A9C2C8');
  sky.addColorStop(1, '#D2DCD6');

  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  if (sunrise > 0) {
    const glow = ctx.createRadialGradient(
      540, 720, 30,
      540, 720, 900
    );
    glow.addColorStop(0, `rgba(255,220,157,${sunrise * 0.8})`);
    glow.addColorStop(1, 'rgba(255,220,157,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
  }

  // Distant soft hills
  ctx.fillStyle = '#829A99';
  ctx.beginPath();
  ctx.moveTo(0, 1100);
  ctx.quadraticCurveTo(260, 850, 530, 1090);
  ctx.quadraticCurveTo(800, 850, 1080, 1050);
  ctx.lineTo(1080, 1600);
  ctx.lineTo(0, 1600);
  ctx.fill();

  ctx.fillStyle = '#9EB4AD';
  ctx.beginPath();
  ctx.moveTo(0, 1280);
  ctx.quadraticCurveTo(300, 1050, 570, 1300);
  ctx.quadraticCurveTo(850, 1080, 1080, 1250);
  ctx.lineTo(1080, 1700);
  ctx.lineTo(0, 1700);
  ctx.fill();

  // Water
  const water = ctx.createLinearGradient(0, 1250, 0, H);
  water.addColorStop(0, '#779A9F');
  water.addColorStop(1, '#526F7B');
  ctx.fillStyle = water;
  ctx.fillRect(0, 1250, W, 670);

  // Warm reflection near the ending
  if (sunrise > 0) {
    ctx.fillStyle = `rgba(255,215,151,${sunrise * 0.2})`;
    ctx.fillRect(0, 1250, W, 670);
  }

  // Soft paper-like flecks
  for (let i = 0; i < 90; i++) {
    const x = (i * 137) % W;
    const y = (i * 251) % H;
    ellipse(ctx, x, y, 2 + (i % 3), 2 + (i % 4),
      'rgba(255,255,255,0.07)');
  }
}

function drawRain(ctx, t, strength) {
  if (strength <= 0) return;

  ctx.save();
  ctx.strokeStyle = `rgba(225,240,245,${strength * 0.48})`;
  ctx.lineWidth = 3;

  for (let i = 0; i < 95; i++) {
    const x = (i * 127 + t * 95) % W;
    const y = (i * 211 + t * 260) % H;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 18, y + 55);
    ctx.stroke();
  }
  ctx.restore();
}

function boatPosition(t) {
  const p = segment(t, 0, 40);
  return [
    mix(250, 470, p),
    mix(1450, 1420, p)
  ];
}

function drawRipples(ctx, x, y, t, strength = 1) {
  ctx.save();
  ctx.strokeStyle = `rgba(226,242,238,${0.35 * strength})`;
  ctx.lineWidth = 4;

  for (let i = 0; i < 3; i++) {
    const r = 35 + ((t * 35 + i * 45) % 110);
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.25, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBoat(ctx, x, y, t, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Shadow
  ellipse(ctx, 0, 42, 175, 28, 'rgba(25,45,52,0.24)');

  // Lower hull
  path(ctx, [
    [-165, -5], [165, -5], [105, 65], [-105, 65]
  ], '#A95F43', '#75483C', 5);

  // Paper body
  path(ctx, [
    [-155, -10], [0, -175], [155, -10]
  ], '#F2E5C8', '#BBAE95', 5);

  // Folded triangles
  path(ctx, [
    [-155, -10], [0, -175], [0, -10]
  ], '#D7C8A8');

  path(ctx, [
    [155, -10], [0, -175], [0, -10]
  ], '#FFF3D9');

  // Paper folds
  ctx.strokeStyle = 'rgba(130,105,80,0.45)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -175);
  ctx.lineTo(0, -10);
  ctx.moveTo(-155, -10);
  ctx.lineTo(0, 35);
  ctx.lineTo(155, -10);
  ctx.stroke();

  // Small water highlights
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-100, 85);
  ctx.quadraticCurveTo(0, 105, 100, 85);
  ctx.stroke();

  ctx.restore();
}

function drawBird(ctx, x, y, t, scale = 1, flying = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Body
  ellipse(ctx, 0, 0, 58, 43, '#E8B957');
  ellipse(ctx, -8, 9, 39, 27, '#F4D58A');

  // Wing movement
  const flap = flying
    ? Math.sin(t * 12) * 0.65
    : Math.sin(t * 2) * 0.08;

  ctx.save();
  ctx.translate(-12, -5);
  ctx.rotate(flap);
  ellipse(ctx, -8, 0, 30, 18, '#C58D42', -0.3);
  ctx.restore();

  // Head
  ellipse(ctx, 37, -28, 32, 31, '#EDC56F');

  // Beak
  path(ctx, [
    [63, -28], [91, -19], [64, -10]
  ], '#D98249');

  // Eye
  ellipse(ctx, 45, -34, 5, 6, '#302E2B');

  // Tiny highlight
  ellipse(ctx, 47, -36, 2, 2, '#FFFFFF');

  // Tail
  path(ctx, [
    [-48, -3], [-78, -23], [-69, 8]
  ], '#D29A4C');

  ctx.restore();
}

function drawAtmosphere(ctx, t) {
  const warm = segment(t, 42, 58);
  if (warm <= 0) return;

  ctx.fillStyle = `rgba(255,218,155,${warm * 0.13})`;
  ctx.fillRect(0, 0, W, H);
}

window.STORY = {
  finish() {},

  paint: [],

  setup() {},

  frame({ ctx, t }) {
    ctx.save();

    const rainFade = 1 - segment(t, 37, 48);
    const [boatX, boatY] = boatPosition(t);

    background(ctx, t);

    if (t < 48) {
      drawRain(ctx, t, rainFade * 0.85);
    }

    drawRipples(ctx, boatX, boatY + 85, t, 0.8);

    let birdX = 820;
    let birdY = 1350;
    let birdScale = 0.85;

    if (t >= 10 && t < 20) {
      birdX = 820;
      birdY = 1360 + Math.sin(t * 3) * 7;
    } else if (t < 30) {
      const p = segment(t, 20, 30);
      birdX = mix(820, 650, p);
      birdY = mix(1360, 1285, p);
    } else if (t < 40) {
      const p = segment(t, 30, 40);
      birdX = mix(650, 555, p);
      birdY = mix(1285, 1260, p);
    } else if (t < 50) {
      birdX = 555;
      birdY = 1260 + Math.sin(t * 2) * 4;
    } else {
      const p = segment(t, 50, 60);
      birdX = mix(555, 1120, p);
      birdY = mix(1260, 620, p) - Math.sin(p * Math.PI) * 130;
      birdScale = mix(0.85, 0.48, p);
    }

    const bob = Math.sin(t * 2.1) * 9;

    drawBoat(ctx, boatX, boatY + bob, t, 1);

    if (t >= 30 && t < 50) {
      drawBird(ctx, birdX, birdY + bob - 30, t, birdScale, false);
    } else if (t >= 10 && t < 30) {
      drawBird(ctx, birdX, birdY, t, birdScale, false);
    } else if (t >= 50) {
      drawBird(ctx, birdX, birdY, t, birdScale, true);
    }

    // Small rain splashes
    if (t < 40) {
      for (let i = 0; i < 15; i++) {
        const x = (i * 89 + t * 45) % W;
        const y = 1450 + (i % 4) * 80;
        ellipse(ctx, x, y, 4, 10,
          'rgba(231,245,244,0.5)', -0.4);
      }
    }

    drawAtmosphere(ctx, t);

    // Soft cinematic vignette
    const vignette = ctx.createRadialGradient(
      W / 2, H / 2, 350,
      W / 2, H / 2, 1250
    );
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, 'rgba(25,39,46,0.24)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, W, H);

    ctx.restore();
  },

  track(t) {
    const [x, y] = boatPosition(t);
    return {
      x,
      y: y + Math.sin(t * 2.1) * 9,
      birdFlying: t >= 50 ? 1 : 0
    };
  },

  cues() {
    return {
      hops: [],
      lands: [],
      blinks: [],
      rainStart: 0,
      birdAppears: 10,
      rescueStarts: 20,
      rescueComplete: 30,
      sunrise: 42,
      birdFlies: 50,
      ending: 60
    };
  }
};
