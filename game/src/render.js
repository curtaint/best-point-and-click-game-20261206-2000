// render.js — everything the eye sees, painted on one canvas: the harbour at dusk, the
// lamp room, Mara and Old Fen, the hotspots, the dialogue bar, the inventory strip,
// the storm clock, and the title and ending screens. One job: the picture.
import { DIALOGUE_H, FLOOR_Y, INVENTORY_H, PALETTE, SCENES, VIEW_H, VIEW_W } from './config.js';
import { ITEMS } from './inventory.js';
import { OBJECTIVES, SUBTITLE, TITLE } from './story.js';
import { worldHotspots, worldObjectives } from './world.js';
import { mulberry32 } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WON = 'won';
export const SCREEN_LOST = 'lost';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, string, x, y, size, color, align = 'left', weight = '400') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(string, x, y);
}

function wrapText(ctx, string, maxWidth) {
  const words = string.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// ---- the sky, the sea, the light ------------------------------------------------

function drawSky(ctx, world) {
  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, 430);
  // Early stars, fixed by seed so a screenshot is the same every time.
  const random = mulberry32(world.seed + 7);
  ctx.fillStyle = 'rgba(244, 234, 210, 0.8)';
  for (let i = 0; i < 70; i += 1) {
    const x = random() * VIEW_W;
    const y = random() * 180;
    const r = random() * 1.6 + 0.4;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Storm clouds rolling in from the left.
  ctx.fillStyle = 'rgba(20, 16, 12, 0.55)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 340 + world.time * 6) % (VIEW_W + 360)) - 180;
    const cy = 46 + i * 34;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 150, 30, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 90, cy + 12, 110, 24, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSea(ctx, world) {
  const sea = ctx.createLinearGradient(0, 420, 0, 560);
  sea.addColorStop(0, PALETTE.seaLight);
  sea.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = sea;
  ctx.fillRect(0, 420, VIEW_W, 140);
  ctx.strokeStyle = 'rgba(244, 234, 210, 0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row += 1) {
    const y = 440 + row * 30;
    ctx.beginPath();
    for (let x = 0; x <= VIEW_W; x += 16) {
      const wave = Math.sin((x + world.time * 40 + row * 90) / 90) * 5;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
  // The fleet, waiting out in the dark for the light.
  ctx.fillStyle = PALETTE.ink;
  for (let i = 0; i < 3; i += 1) {
    const x = 180 + i * 150 + Math.sin(world.time * 0.5 + i) * 6;
    const y = 448 + (i % 2) * 26;
    ctx.fillRect(x, y, 64, 10);
    ctx.beginPath();
    ctx.moveTo(x + 14, y);
    ctx.lineTo(x + 14, y - 34);
    ctx.lineTo(x + 40, y - 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(242, 193, 78, 0.9)';
    ctx.beginPath();
    ctx.arc(x + 32, y - 40, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
  }
}

function drawLighthouse(ctx, world, lit) {
  const x = 1090;
  const baseY = 470;
  // The cliff it stands on.
  ctx.fillStyle = PALETTE.stoneDark;
  ctx.beginPath();
  ctx.moveTo(1020, 560);
  ctx.lineTo(1060, 330);
  ctx.lineTo(1240, 330);
  ctx.lineTo(1280, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.stone;
  ctx.beginPath();
  ctx.moveTo(1060, 330);
  ctx.lineTo(1120, 300);
  ctx.lineTo(1240, 300);
  ctx.lineTo(1240, 330);
  ctx.closePath();
  ctx.fill();
  // The tower.
  ctx.fillStyle = PALETTE.lighthouse;
  ctx.beginPath();
  ctx.moveTo(1120, 300);
  ctx.lineTo(1132, 130);
  ctx.lineTo(1198, 130);
  ctx.lineTo(1210, 300);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.lighthouseBand;
  ctx.fillRect(1126, 215, 78, 26);
  ctx.fillRect(1130, 165, 70, 14);
  // The lamp room.
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(1128, 96, 74, 36);
  if (lit) {
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(1136, 102, 58, 24);
    const beam = ctx.createLinearGradient(1200, 114, 300, 114);
    beam.addColorStop(0, 'rgba(242, 193, 78, 0.55)');
    beam.addColorStop(1, 'rgba(242, 193, 78, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(1136, 106);
    ctx.lineTo(240, 60);
    ctx.lineTo(240, 170);
    ctx.lineTo(1136, 122);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(242, 193, 78, 0.25)';
    ctx.beginPath();
    ctx.arc(1165, 114, 60, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#2a2f3a';
    ctx.fillRect(1136, 102, 58, 24);
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.moveTo(1124, 96);
  ctx.lineTo(1165, 70);
  ctx.lineTo(1206, 96);
  ctx.closePath();
  ctx.fill();
  // The door at the cliff foot.
  ctx.fillStyle = '#3a2c1e';
  ctx.fillRect(1150, 300, 44, 66);
  ctx.fillStyle = world.flags.doorUnlocked ? PALETTE.gold : '#8a7a5a';
  ctx.beginPath();
  ctx.arc(1186, 334, 4, 0, Math.PI * 2);
  ctx.fill();
}

// ---- the people ------------------------------------------------------------------

function drawMara(ctx, world) {
  const mara = world.mara;
  const bob = mara.walking ? Math.abs(Math.sin(mara.bob)) * 4 : 0;
  const x = mara.x;
  const y = mara.y - bob;
  const face = mara.face;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(face, 1);
  // Cloak.
  ctx.fillStyle = PALETTE.cloak;
  ctx.beginPath();
  ctx.moveTo(0, -78);
  ctx.lineTo(16, -78);
  ctx.lineTo(24, -6);
  ctx.lineTo(-24, -6);
  ctx.lineTo(-16, -78);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.cloakDark;
  ctx.beginPath();
  ctx.moveTo(-24, -6);
  ctx.lineTo(24, -6);
  ctx.lineTo(20, 0);
  ctx.lineTo(-20, 0);
  ctx.closePath();
  ctx.fill();
  // Head and hair.
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath();
  ctx.arc(0, -88, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a2f1d';
  ctx.beginPath();
  ctx.arc(0, -92, 12, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-12, -92, 5, 26);
  // Her own small lantern, always lit.
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(16, -52, 14, 18);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(19, -49, 8, 12);
  ctx.fillStyle = 'rgba(242, 193, 78, 0.18)';
  ctx.beginPath();
  ctx.arc(23, -43, 26, 0, Math.PI * 2);
  ctx.fill();
  // Walking feet.
  ctx.fillStyle = PALETTE.ink;
  const step = mara.walking ? Math.sin(mara.bob) * 7 : 0;
  ctx.fillRect(-10 + step, -4, 8, 5);
  ctx.fillRect(2 - step, -4, 8, 5);
  ctx.restore();
}

function drawFen(ctx, world) {
  const x = 955;
  const y = FLOOR_Y;
  const sway = Math.sin(world.time * 0.8) * 2;
  ctx.save();
  ctx.translate(x + sway, y);
  // Coat.
  ctx.fillStyle = PALETTE.fenCoat;
  ctx.beginPath();
  ctx.moveTo(-20, -96);
  ctx.lineTo(20, -96);
  ctx.lineTo(28, -6);
  ctx.lineTo(-28, -6);
  ctx.closePath();
  ctx.fill();
  // Beard and face.
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath();
  ctx.arc(0, -108, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9d9d9';
  ctx.beginPath();
  ctx.moveTo(-11, -104);
  ctx.lineTo(11, -104);
  ctx.lineTo(0, -82);
  ctx.closePath();
  ctx.fill();
  // Cap and fishing rod.
  ctx.fillStyle = '#2f3a2f';
  ctx.beginPath();
  ctx.arc(0, -118, 13, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-14, -120, 28, 5);
  ctx.strokeStyle = '#5b4632';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(22, -70);
  ctx.lineTo(70, -160);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(244, 234, 210, 0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(70, -160);
  ctx.quadraticCurveTo(60, -90, 48, -20);
  ctx.stroke();
  ctx.restore();
}

// ---- the harbour scene -------------------------------------------------------------

function drawHarbour(ctx, world) {
  drawSky(ctx, world);
  drawSea(ctx, world);
  // The quay.
  ctx.fillStyle = PALETTE.sand;
  ctx.fillRect(0, 540, VIEW_W, 90);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(0, 540, VIEW_W, 10);
  ctx.fillStyle = 'rgba(20, 16, 12, 0.15)';
  for (let x = 0; x < VIEW_W; x += 90) {
    ctx.fillRect(x, 550, 4, 80);
  }
  drawLighthouse(ctx, world, world.flags.lampLit);
  // Notice board.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(150, 330, 12, 140);
  ctx.fillRect(232, 330, 12, 140);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(138, 300, 120, 80);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(150, 316, 96, 4);
  ctx.fillRect(150, 330, 70, 3);
  ctx.fillRect(150, 342, 84, 3);
  ctx.fillRect(150, 354, 56, 3);
  // Rowboat.
  ctx.fillStyle = '#7e3b28';
  ctx.beginPath();
  ctx.moveTo(700, 500);
  ctx.lineTo(890, 500);
  ctx.lineTo(860, 540);
  ctx.lineTo(730, 540);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5b2a1c';
  ctx.fillRect(720, 498, 150, 6);
  // Oil barrel.
  ctx.fillStyle = '#3f5a72';
  ctx.beginPath();
  ctx.ellipse(530, 500, 42, 62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c4256';
  ctx.fillRect(488, 470, 84, 8);
  ctx.fillRect(488, 522, 84, 8);
  ctx.fillStyle = PALETTE.paper;
  text(ctx, 'OIL', 530, 505, 18, PALETTE.paper, 'center', '700');
  if (!world.flags.oilTaken) {
    ctx.fillStyle = '#6b6f75';
    ctx.fillRect(580, 520, 26, 34);
    ctx.fillRect(586, 512, 14, 10);
  }
  drawFen(ctx, world);
  drawMara(ctx, world);
}

// ---- the lamp room -----------------------------------------------------------------

function drawLampRoom(ctx, world) {
  const f = world.flags;
  ctx.fillStyle = '#241d16';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Stone walls.
  ctx.fillStyle = '#3a322a';
  ctx.fillRect(0, 0, VIEW_W, 560);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = 2;
  for (let y = 0; y < 560; y += 70) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
  for (let x = 0; x < VIEW_W; x += 110) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 560);
    ctx.stroke();
  }
  ctx.fillStyle = '#241d16';
  ctx.fillRect(0, 560, VIEW_W, 160);
  // Bay window with the storm sea beyond.
  ctx.fillStyle = PALETTE.skyMid;
  ctx.fillRect(950, 230, 210, 220);
  ctx.fillStyle = PALETTE.seaDeep;
  ctx.fillRect(950, 380, 210, 70);
  ctx.fillStyle = 'rgba(242, 193, 78, 0.8)';
  ctx.beginPath();
  ctx.arc(1000, 400, 3, 0, Math.PI * 2);
  ctx.arc(1080, 420, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#14100c';
  ctx.lineWidth = 10;
  ctx.strokeRect(950, 230, 210, 220);
  ctx.beginPath();
  ctx.moveTo(1055, 230);
  ctx.lineTo(1055, 450);
  ctx.moveTo(950, 340);
  ctx.lineTo(1160, 340);
  ctx.stroke();
  // Keeper's creed, nailed to the wall.
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(60, 120, 150, 190);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(76, 140, 118, 4);
  text(ctx, 'KEEPER’S', 135, 176, 17, PALETTE.ink, 'center', '700');
  text(ctx, 'CREED', 135, 198, 17, PALETTE.ink, 'center', '700');
  ctx.font = "400 13px Georgia, 'Times New Roman', serif";
  text(ctx, 'Oil first.', 135, 226, 13, PALETTE.ink, 'center');
  text(ctx, 'Lens second.', 135, 246, 13, PALETTE.ink, 'center');
  text(ctx, 'Spark last.', 135, 266, 13, PALETTE.ink, 'center');
  text(ctx, 'Never the', 135, 286, 13, PALETTE.ink, 'center');
  text(ctx, 'other way.', 135, 302, 13, PALETTE.ink, 'center');
  // A wall sconce burning low, and a coiled rope by the stairs.
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(430, 180, 16, 26);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(433, 184, 10, 18);
  ctx.fillStyle = 'rgba(242, 193, 78, 0.16)';
  ctx.beginPath();
  ctx.arc(438, 193, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6f4d';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(900, 530, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(900, 530, 16, 0, Math.PI * 2);
  ctx.stroke();
  // Wooden floorboards.
  ctx.fillStyle = '#4a3626';
  ctx.fillRect(0, 560, VIEW_W, 160);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  for (let x = 0; x < VIEW_W; x += 130) ctx.fillRect(x, 560, 3, 160);
  ctx.fillRect(0, 630, VIEW_W, 3);
  // Lens crate.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(180, 420, 170, 140);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(190, 430, 150, 120);
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(190, 430);
  ctx.lineTo(340, 550);
  ctx.moveTo(340, 430);
  ctx.lineTo(190, 550);
  ctx.stroke();
  text(ctx, 'LENS', 265, 500, 20, PALETTE.ink, 'center', '700');
  if (!f.lensTaken) {
    ctx.fillStyle = 'rgba(244, 234, 210, 0.85)';
    ctx.beginPath();
    ctx.arc(265, 462, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(180, 200, 220, 0.9)';
    ctx.beginPath();
    ctx.arc(265, 462, 16, 0, Math.PI * 2);
    ctx.fill();
  }
  // The great lamp, brass-framed, glass waiting for oil, lens and spark.
  const lampX = 640;
  ctx.fillStyle = '#14100c';
  ctx.fillRect(lampX - 90, 470, 180, 90);
  ctx.fillStyle = '#6b5a44';
  ctx.fillRect(lampX - 110, 460, 220, 16);
  ctx.fillStyle = '#2a2f3a';
  ctx.beginPath();
  ctx.moveTo(lampX - 80, 180);
  ctx.lineTo(lampX - 60, 130);
  ctx.lineTo(lampX + 60, 130);
  ctx.lineTo(lampX + 80, 180);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = f.lampLit ? PALETTE.gold : '#3a4a5a';
  ctx.fillRect(lampX - 58, 200, 116, 240);
  // Brass frame and a glass highlight down the pane.
  ctx.strokeStyle = '#a8822f';
  ctx.lineWidth = 6;
  ctx.strokeRect(lampX - 58, 200, 116, 240);
  ctx.fillStyle = 'rgba(244, 234, 210, 0.28)';
  ctx.fillRect(lampX - 48, 210, 12, 220);
  // The wick, waiting.
  ctx.fillStyle = '#14100c';
  ctx.fillRect(lampX - 4, 330, 8, 26);
  if (f.oilFilled && !f.lampLit) {
    ctx.fillStyle = 'rgba(217, 138, 78, 0.85)';
    ctx.fillRect(lampX - 58, 330, 116, 110);
  }
  if (f.lensFitted) {
    ctx.strokeStyle = 'rgba(220, 235, 245, 0.9)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(lampX, 320, 46, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(lampX - 46, 320);
    ctx.lineTo(lampX + 46, 320);
    ctx.moveTo(lampX, 274);
    ctx.lineTo(lampX, 366);
    ctx.stroke();
  }
  if (f.lampLit) {
    ctx.fillStyle = 'rgba(242, 193, 78, 0.22)';
    ctx.beginPath();
    ctx.arc(lampX, 320, 190, 0, Math.PI * 2);
    ctx.fill();
    const beam = ctx.createLinearGradient(lampX, 320, lampX + 480, 320);
    beam.addColorStop(0, 'rgba(242, 193, 78, 0.5)');
    beam.addColorStop(1, 'rgba(242, 193, 78, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(lampX + 40, 290);
    ctx.lineTo(1280, 200);
    ctx.lineTo(1280, 420);
    ctx.lineTo(lampX + 40, 350);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#14100c';
  ctx.fillRect(lampX - 70, 130, 140, 14);
  // Stairs down.
  ctx.fillStyle = '#4a4036';
  for (let i = 0; i < 5; i += 1) {
    ctx.fillRect(1060 + i * 8, 470 + i * 12, 180 - i * 16, 10);
  }
  // Mara stands in the lamp room too, smaller against the great lamp.
  const mara = world.mara;
  const savedX = mara.x;
  const savedY = mara.y;
  mara.x = Math.min(Math.max(mara.x, 120), 1160);
  mara.y = 580;
  drawMara(ctx, world);
  mara.x = savedX;
  mara.y = savedY;
}

// ---- hotspots, HUD, dialogue, inventory --------------------------------------------

function drawHotspots(ctx, world, input) {
  const spots = worldHotspots(world);
  const pulse = 0.6 + 0.4 * Math.sin(world.time * 3);
  for (const spot of spots) {
    const cx = spot.x + spot.w / 2;
    const cy = spot.y + 14;
    const hovered = input.hovered && input.hovered.id === spot.id;
    ctx.fillStyle = hovered ? PALETTE.gold : `rgba(242, 193, 78, ${0.55 + pulse * 0.4})`;
    ctx.beginPath();
    ctx.arc(cx, cy, hovered ? 9 : 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(242, 193, 78, 0.35)';
    ctx.beginPath();
    ctx.arc(cx, cy, hovered ? 16 : 12 + pulse * 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = "600 15px Georgia, 'Times New Roman', serif";
    const labelWidth = ctx.measureText(spot.label).width + 22;
    ctx.fillStyle = hovered ? 'rgba(20, 16, 12, 0.92)' : 'rgba(20, 16, 12, 0.65)';
    roundRect(ctx, cx - labelWidth / 2, cy + 14, labelWidth, 24, 12);
    ctx.fill();
    ctx.fillStyle = hovered ? PALETTE.gold : PALETTE.paper;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(spot.label, cx, cy + 27);
    ctx.textBaseline = 'alphabetic';
  }
}

function drawTopBar(ctx, world) {
  ctx.fillStyle = 'rgba(20, 16, 12, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, 44);
  text(ctx, TITLE, 16, 29, 19, PALETTE.paper, 'left', '700');
  const total = 360;
  const left = Math.max(0, world.stormLeft);
  const fraction = left / total;
  const barX = 720;
  const barW = 280;
  ctx.fillStyle = '#3a2c22';
  roundRect(ctx, barX, 13, barW, 18, 9);
  ctx.fill();
  ctx.fillStyle = fraction > 0.5 ? '#7fb069' : fraction > 0.25 ? PALETTE.gold : '#b3402e';
  roundRect(ctx, barX, 13, barW * fraction, 18, 9);
  ctx.fill();
  const minutes = Math.floor(left / 60);
  const seconds = Math.floor(left % 60).toString().padStart(2, '0');
  text(ctx, `Storm in ${minutes}:${seconds}`, barX + barW + 12, 29, 16, PALETTE.paper);
  text(ctx, `Moves ${world.moves}`, 1180, 29, 14, PALETTE.paperDark, 'right');
}

function drawObjectives(ctx, world) {
  const items = worldObjectives(world);
  const panelW = 262;
  const panelH = 34 + items.length * 26;
  const x = VIEW_W - panelW - 14;
  const y = 56;
  ctx.fillStyle = 'rgba(20, 16, 12, 0.66)';
  roundRect(ctx, x, y, panelW, panelH, 10);
  ctx.fill();
  text(ctx, 'TONIGHT’S WORK', x + 14, y + 24, 13, PALETTE.gold, 'left', '700');
  items.forEach((item, index) => {
    const objective = OBJECTIVES.find((entry) => entry.id === item.id);
    const lineY = y + 50 + index * 26;
    ctx.fillStyle = item.done ? '#7fb069' : 'rgba(244, 234, 210, 0.55)';
    ctx.beginPath();
    ctx.arc(x + 22, lineY - 5, 7, 0, Math.PI * 2);
    ctx.fill();
    if (item.done) {
      ctx.strokeStyle = '#14100c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 18, lineY - 5);
      ctx.lineTo(x + 21, lineY - 1);
      ctx.lineTo(x + 27, lineY - 9);
      ctx.stroke();
    }
    text(ctx, objective.text, x + 36, lineY, 14, item.done ? '#9db89a' : PALETTE.paper);
  });
}

function drawItemIcon(ctx, id, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'key') {
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-6, 0, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.lineTo(20, 0);
    ctx.moveTo(14, 0);
    ctx.lineTo(14, 8);
    ctx.moveTo(20, 0);
    ctx.lineTo(20, 8);
    ctx.stroke();
  } else if (id === 'matches') {
    ctx.fillStyle = '#8a2f23';
    ctx.fillRect(-14, -12, 28, 24);
    ctx.fillStyle = PALETTE.paper;
    ctx.fillRect(-10, -8, 20, 6);
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(-3, 2, 6, 10);
  } else if (id === 'oil') {
    ctx.fillStyle = '#6b6f75';
    ctx.fillRect(-12, -14, 24, 28);
    ctx.fillRect(-16, -18, 10, 8);
    ctx.fillStyle = '#d98a4e';
    ctx.fillRect(-8, -8, 16, 16);
  } else if (id === 'lens') {
    ctx.strokeStyle = '#cfe3ef';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(207, 227, 239, 0.6)';
    ctx.beginPath();
    ctx.moveTo(-13, 0);
    ctx.lineTo(13, 0);
    ctx.moveTo(0, -13);
    ctx.lineTo(0, 13);
    ctx.stroke();
  }
  ctx.restore();
}

function drawInventory(ctx, world, input) {
  const barY = VIEW_H - INVENTORY_H;
  ctx.fillStyle = 'rgba(20, 16, 12, 0.88)';
  ctx.fillRect(0, barY, VIEW_W, INVENTORY_H);
  ctx.fillStyle = PALETTE.goldDim;
  ctx.fillRect(0, barY, VIEW_W, 3);
  text(ctx, 'INVENTORY', 16, barY + 30, 14, PALETTE.gold, 'left', '700');
  const carried = world.inventory.carried;
  const slotW = 86;
  const startX = (VIEW_W - Math.max(carried.length, 1) * slotW) / 2;
  carried.forEach((id, index) => {
    const x = startX + index * slotW;
    const y = barY + 10;
    const selected = world.inventory.selected === id;
    const hovered = input.hoveredItem === id;
    ctx.fillStyle = selected ? 'rgba(242, 193, 78, 0.3)' : hovered ? 'rgba(244, 234, 210, 0.14)' : 'rgba(244, 234, 210, 0.07)';
    roundRect(ctx, x, y, 76, 72, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.gold : 'rgba(244, 234, 210, 0.35)';
    ctx.lineWidth = selected ? 3 : 1;
    roundRect(ctx, x, y, 76, 72, 10);
    ctx.stroke();
    drawItemIcon(ctx, id, x + 38, y + 30, 1);
    text(ctx, ITEMS[id].name, x + 38, y + 62, 13, PALETTE.paper, 'center');
  });
  if (carried.length === 0) {
    text(ctx, 'Nothing yet — talk to Old Fen.', VIEW_W / 2, barY + 48, 16, PALETTE.paperDark, 'center', '400');
  } else if (world.inventory.selected) {
    text(ctx, `Using: ${ITEMS[world.inventory.selected].name} — click something in the scene, or click again to put it away.`, VIEW_W - 16, barY + 30, 14, PALETTE.gold, 'right');
  } else {
    text(ctx, 'Click an object to pick it up, then click where to use it.', VIEW_W - 16, barY + 30, 14, PALETTE.paperDark, 'right');
  }
}

function drawDialogue(ctx, world) {
  const dialogue = world.dialogue;
  if (!dialogue.active) return;
  const barY = VIEW_H - INVENTORY_H - DIALOGUE_H;
  ctx.fillStyle = 'rgba(20, 16, 12, 0.9)';
  ctx.fillRect(0, barY, VIEW_W, DIALOGUE_H);
  ctx.fillStyle = PALETTE.goldDim;
  ctx.fillRect(0, barY, VIEW_W, 3);
  ctx.fillStyle = PALETTE.gold;
  roundRect(ctx, 24, barY + 14, 130, 30, 8);
  ctx.fill();
  text(ctx, dialogue.speaker, 89, barY + 35, 15, PALETTE.ink, 'center', '700');
  ctx.font = "400 20px Georgia, 'Times New Roman', serif";
  const lines = wrapText(ctx, dialogue.text.slice(0, Math.floor(dialogue.shown)), VIEW_W - 220);
  lines.forEach((line, index) => {
    text(ctx, line, 170, barY + 42 + index * 28, 20, PALETTE.paper);
  });
  text(ctx, 'click / Enter ▸', VIEW_W - 24, barY + DIALOGUE_H - 14, 13, PALETTE.paperDark, 'right');
}

// ---- screens ----------------------------------------------------------------------

function drawTitle(ctx, world) {
  drawSky(ctx, world);
  drawSea(ctx, world);
  ctx.fillStyle = 'rgba(20, 16, 12, 0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawLighthouse(ctx, world, false);
  text(ctx, TITLE, VIEW_W / 2, 250, 58, PALETTE.paper, 'center', '700');
  text(ctx, SUBTITLE, VIEW_W / 2, 296, 22, PALETTE.gold, 'center');
  ctx.fillStyle = 'rgba(244, 234, 210, 0.12)';
  roundRect(ctx, VIEW_W / 2 - 320, 330, 640, 92, 12);
  ctx.fill();
  text(ctx, 'The great lamp is dark. The fleet comes home tonight.', VIEW_W / 2, 366, 19, PALETTE.paper, 'center');
  text(ctx, 'Talk, take, and use what you find — light the lamp before the storm arrives.', VIEW_W / 2, 396, 19, PALETTE.paper, 'center');
  ctx.fillStyle = PALETTE.gold;
  roundRect(ctx, VIEW_W / 2 - 130, 460, 260, 56, 28);
  ctx.fill();
  text(ctx, 'BEGIN THE NIGHT', VIEW_W / 2, 496, 21, PALETTE.ink, 'center', '700');
  text(ctx, 'Click to walk · Click a glowing name to act · Tab cycles places · R restarts · M mutes', VIEW_W / 2, 580, 15, PALETTE.paperDark, 'center');
}

function drawEnd(ctx, world, won) {
  drawSky(ctx, world);
  drawSea(ctx, world);
  ctx.fillStyle = 'rgba(20, 16, 12, 0.5)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawLighthouse(ctx, world, won);
  if (won) {
    text(ctx, 'THE LIGHT IS LIT', VIEW_W / 2, 220, 52, PALETTE.gold, 'center', '700');
    text(ctx, 'Out in the dark, the fleet’s lanterns answer one by one.', VIEW_W / 2, 268, 21, PALETTE.paper, 'center');
  } else {
    text(ctx, 'THE STORM TOOK THE NIGHT', VIEW_W / 2, 220, 46, '#d98a4e', 'center', '700');
    text(ctx, 'The fleet’s lights go out one by one. But a keeper gets another night.', VIEW_W / 2, 268, 21, PALETTE.paper, 'center');
  }
  const stats = world.endStats ?? { moves: 0, mistakes: 0, timeLeft: 0 };
  ctx.fillStyle = 'rgba(244, 234, 210, 0.12)';
  roundRect(ctx, VIEW_W / 2 - 280, 310, 560, 110, 12);
  ctx.fill();
  text(ctx, `Moves made: ${stats.moves}    ·    Wrong turns: ${stats.mistakes}    ·    Storm to spare: ${stats.timeLeft}s`, VIEW_W / 2, 350, 18, PALETTE.paper, 'center');
  text(ctx, won ? 'Mara, Lantern Keeper of Tidehollow — the fleet is coming home.' : 'The lamp is still dark. Try again, keeper.', VIEW_W / 2, 388, 18, PALETTE.paper, 'center');
  ctx.fillStyle = PALETTE.gold;
  roundRect(ctx, VIEW_W / 2 - 130, 460, 260, 56, 28);
  ctx.fill();
  text(ctx, 'PLAY AGAIN  (R)', VIEW_W / 2, 496, 21, PALETTE.ink, 'center', '700');
}

function drawVignette(ctx) {
  const gradient = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.45, VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.85);
  gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0.35)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

/** Paint one frame of the game. */
export function renderGame(ctx, world, input) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (world.screen === SCREEN_TITLE) {
    drawTitle(ctx, world);
  } else if (world.screen === SCREEN_WON) {
    drawEnd(ctx, world, true);
    drawDialogue(ctx, world);
  } else if (world.screen === SCREEN_LOST) {
    drawEnd(ctx, world, false);
    drawDialogue(ctx, world);
  } else if (world.scene === SCENES.harbour) {
    drawHarbour(ctx, world);
    drawHotspots(ctx, world, input);
    drawTopBar(ctx, world);
    drawObjectives(ctx, world);
    drawDialogue(ctx, world);
    drawInventory(ctx, world, input);
  } else {
    drawLampRoom(ctx, world);
    drawHotspots(ctx, world, input);
    drawTopBar(ctx, world);
    drawObjectives(ctx, world);
    drawDialogue(ctx, world);
    drawInventory(ctx, world, input);
  }
  drawVignette(ctx);
}
