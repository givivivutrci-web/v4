​
const { createCanvas } = require("canvas");
const GIFEncoder = require("gifencoder");
const fs = require("fs-extra");
const os = require("os");
const path = require("path");

const W = 𝟴𝟬𝟬;
const H = 𝟰𝟱𝟬;
const FRAMES = 𝟮𝟰;

const COLORS = {
  𝗯𝗴: "#030815",
  𝗽𝗮𝗻𝗲𝗹: "rgba(𝟱,𝟭𝟱,𝟯𝟰,𝟬.𝟵𝟰)",
  𝗯𝗹𝘂𝗲: "#16bfff",
  𝗰𝘆𝗮𝗻: "#00e5ff",
  𝗽𝘂𝗿𝗽𝗹𝗲: "#a855ff",
  𝘄𝗵𝗶𝘁𝗲: "#dceaff",
  𝗺𝘂𝘁𝗲𝗱: "#788ba9",
  𝗴𝗿𝗲𝗲𝗻: "#25e6bd"
};

// ==============================
// HELPER FUNCTIONS
// ==============================

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function formatUptime(sec) {
  const d = Math.floor(sec / 𝟴𝟲𝟰𝟬𝟬);
  const h = Math.floor((sec % 𝟴𝟲𝟰𝟬𝟬) / 𝟯𝟲𝟬𝟬);
  const m = Math.floor((sec % 𝟯𝟲𝟬𝟬) / 𝟲𝟬);
  const s = Math.floor(sec % 𝟲𝟬);

  return { d, h, m, s };
}

// ==============================
// DRAW HELPERS
// ==============================

function panel(ctx, x, y, w, h, color = COLORS.blue) {
  ctx.save();
  roundRect(ctx, x, y, w, h, 𝟭𝟭);
  ctx.fillStyle = COLORS.panel;
  ctx.fill();

  ctx.strokeStyle = color;
  ctx.lineWidth = 𝟭;
  ctx.shadowColor = color;
  ctx.shadowBlur = 𝟵;
  ctx.stroke();

  ctx.restore();
}

function txt(ctx, text, x, y, size = 𝟭𝟬, color = COLORS.white, align = "left") {
  ctx.save();
  ctx.font = `${size}px sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(String(text), x, y);
  ctx.restore();
}

function line(ctx, x1, y1, x2, y2, color = COLORS.blue, alpha = 𝟬.𝟱) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = 𝟭;
  ctx.stroke();
  ctx.restore();
}

function circle(ctx, x, y, r, color, width = 𝟮) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 𝟬, Math.PI * 𝟮);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.shadowColor = color;
  ctx.shadowBlur = 𝟭𝟬;
  ctx.stroke();
  ctx.restore();
}

function progress(ctx, x, y, w, percent, color) {
  const value = Math.max(𝟬, Math.min(𝟭𝟬𝟬, percent));

  roundRect(ctx, x, y, w, 𝟱, 𝟯);
  ctx.fillStyle = "rgba(𝟮𝟱𝟱,𝟮𝟱𝟱,𝟮𝟱𝟱,𝟬.𝟬𝟵)";
  ctx.fill();

  const width = Math.max(𝟮, w * value / 𝟭𝟬𝟬);

  roundRect(ctx, x, y, width, 𝟱, 𝟯);

  ctx.save();
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 𝟴;
  ctx.fill();
  ctx.restore();
}

// ==============================
// GHOSH CONTROL SYSTEM
// ==============================

function drawFrame(ctx, i, info) {
  const t = i / FRAMES;
  const ang = t * Math.PI * 𝟮;
  const C = COLORS;

  // BACKGROUND
  const bg = ctx.createLinearGradient(𝟬, 𝟬, W, H);
  bg.addColorStop(𝟬, "#020712");
  bg.addColorStop(𝟬.𝟱, "#080b20");
  bg.addColorStop(𝟭, "#030713");

  ctx.fillStyle = bg;
  ctx.fillRect(𝟬, 𝟬, W, H);

  // BACKGROUND GRID
  ctx.save();
  ctx.strokeStyle = "rgba(𝟯𝟱,𝟭𝟭𝟬,𝟭𝟵𝟬,𝟬.𝟭𝟬)";
  ctx.lineWidth = 𝟬.𝟱;

  for (let x = 𝟬; x < W; x += 𝟮𝟬) {
    ctx.beginPath();
    ctx.moveTo(x, 𝟬);
    ctx.lineTo(x, H);
    ctx.stroke();
  }

  for (let y = 𝟬; y < H; y += 𝟮𝟬) {
    ctx.beginPath();
    ctx.moveTo(𝟬, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  ctx.restore();

  // AMBIENT LIGHTS
  const orbs = [
    { x: 𝟭𝟱𝟬, y: 𝟭𝟴𝟬, c: "𝟬,𝟭𝟰𝟬,𝟮𝟱𝟱" },
    { x: 𝟲𝟰𝟬, y: 𝟮𝟬𝟬, c: "𝟭𝟱𝟬,𝟰𝟬,𝟮𝟱𝟱" },
    { x: 𝟰𝟮𝟬, y: 𝟮𝟮𝟬, c: "𝟬,𝟭𝟬𝟬,𝟮𝟱𝟱" }
  ];

  for (const o of orbs) {
    const g = ctx.createRadialGradient(
      o.x, o.y, 𝟬,
      o.x, o.y, 𝟭𝟳𝟬
    );

    g.addColorStop(𝟬, `rgba(${o.c},0.12)`);
    g.addColorStop(𝟭, `rgba(${o.c},0)`);

    ctx.fillStyle = g;
    ctx.fillRect(𝟬, 𝟬, W, H);
  }

  // HEADER
  ctx.fillStyle = "rgba(𝟱,𝟭𝟱,𝟯𝟮,𝟬.𝟵𝟱)";
  ctx.fillRect(𝟬, 𝟬, W, 𝟰𝟴);

  line(ctx, 𝟬, 𝟰𝟴, W, 𝟰𝟴, C.blue, 𝟬.𝟲𝟱);

  circle(ctx, 𝟮𝟰, 𝟮𝟯, 𝟭𝟮, C.blue, 𝟭.𝟱);
  circle(ctx, 𝟮𝟰, 𝟮𝟯, 𝟳, C.purple, 𝟭);

  txt(ctx, "G", 𝟮𝟰, 𝟮𝟳, 𝟭𝟭, C.cyan, "center");

  txt(ctx, "GHOSH", 𝟰𝟰, 𝟮𝟭, 𝟭𝟳, C.white);
  txt(ctx, "CONTROL SYSTEM", 𝟰𝟱, 𝟯𝟯, 𝟳, C.muted);

  txt(ctx, "DASHBOARD", 𝟮𝟰𝟱, 𝟮𝟴, 𝟭𝟬, C.cyan, "center");
  txt(ctx, "ANALYTICS", 𝟯𝟰𝟱, 𝟮𝟴, 𝟵, C.muted, "center");
  txt(ctx, "SYSTEMS", 𝟰𝟯𝟱, 𝟮𝟴, 𝟵, C.muted, "center");
  txt(ctx, "NETWORK", 𝟱𝟭𝟱, 𝟮𝟴, 𝟵, C.muted, "center");

  txt(ctx, "ONLINE", 𝟲𝟴𝟱, 𝟮𝟬, 𝟵, C.green);
  txt(ctx, "NODE ACTIVE", 𝟲𝟴𝟱, 𝟯𝟯, 𝟳, C.muted);

  circle(ctx, 𝟳𝟲𝟱, 𝟮𝟯, 𝟵, C.purple, 𝟭);
  txt(ctx, "𝟳", 𝟳𝟲𝟱, 𝟮𝟳, 𝟵, C.white, "center");

  // MAIN PANELS
  panel(ctx, 𝟭𝟱, 𝟲𝟬, 𝟮𝟯𝟴, 𝟯𝟬𝟱, C.blue);
  panel(ctx, 𝟮𝟲𝟭, 𝟲𝟬, 𝟮𝟳𝟴, 𝟯𝟬𝟱, C.blue);
  panel(ctx, 𝟱𝟰𝟳, 𝟲𝟬, 𝟮𝟯𝟴, 𝟯𝟬𝟱, C.purple);

  // ============================
  // LEFT: SYSTEM OVERVIEW
  // ============================

  txt(ctx, "SYSTEM OVERVIEW", 𝟮𝟵, 𝟴𝟮, 𝟭𝟮);
  txt(ctx, "Real-time system diagnostics", 𝟮𝟵, 𝟵𝟲, 𝟴, C.muted);

  line(ctx, 𝟮𝟵, 𝟭𝟬𝟱, 𝟮𝟯𝟵, 𝟭𝟬𝟱, C.blue, 𝟬.𝟯);

  const cx = 𝟭𝟯𝟰;
  const cy = 𝟭𝟳𝟳;
  const u = info.uptime;

  // UPTIME GAUGE
  for (let r = 𝟰𝟯; r <= 𝟲𝟴; r += 𝟭𝟮) {
    circle(ctx, cx, cy, r, "rgba(𝟯𝟬,𝟭𝟯𝟬,𝟮𝟱𝟱,𝟬.𝟱𝟱)", 𝟭);
  }

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ang);

  ctx.beginPath();
  ctx.arc(𝟬, 𝟬, 𝟲𝟱, 𝟬, Math.PI * 𝟭.𝟲𝟱);
  ctx.strokeStyle = C.cyan;
  ctx.lineWidth = 𝟯;
  ctx.shadowColor = C.cyan;
  ctx.shadowBlur = 𝟭𝟮;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(𝟬, 𝟬, 𝟱𝟳, Math.PI, Math.PI * 𝟭.𝟴);
  ctx.strokeStyle = C.purple;
  ctx.lineWidth = 𝟮;
  ctx.stroke();

  ctx.restore();

  txt(ctx, "BOT UPTIME", cx, cy - 𝟭𝟰, 𝟴, C.muted, "center");
  txt(ctx, `${u.d}D ${u.h}H`, cx, cy + 𝟳, 𝟭𝟳, C.white, "center");
  txt(ctx, "ACTIVE", cx, cy + 𝟮𝟯, 𝟵, C.green, "center");

  // METRICS
  const metrics = [
    { x: 𝟮𝟵, label: "RAM", value: info.ramPercent + "%", color: C.blue },
    { x: 𝟭𝟬𝟬, label: "CPU", value: info.cpuPercent + "%", color: C.purple },
    { x: 𝟭𝟳𝟭, label: "PING", value: info.ping + "ms", color: C.cyan }
  ];

  metrics.forEach(m => {
    panel(ctx, m.x, 𝟮𝟱𝟱, 𝟲𝟱, 𝟯𝟵, m.color);
    txt(ctx, m.label, m.x + 𝟳, 𝟮𝟲𝟵, 𝟴, C.muted);
    txt(ctx, m.value, m.x + 𝟳, 𝟮𝟴𝟰, 𝟭𝟮, C.white);
  });

  // RESOURCE MONITOR
  txt(ctx, "RESOURCE MONITOR", 𝟮𝟵, 𝟯𝟭𝟰, 𝟵, C.cyan);
  txt(ctx, "MEMORY", 𝟮𝟵, 𝟯𝟯𝟭, 𝟴, C.muted);

  txt(
    ctx,
    `${info.ramUsed}/${info.ramTotal} GB`,
    𝟮𝟯𝟵, 𝟯𝟯𝟭, 𝟴, C.white, "right"
  );

  progress(ctx, 𝟮𝟵, 𝟯𝟯𝟴, 𝟮𝟭𝟬, info.ramPercent, C.blue);

  txt(ctx, "PROCESSOR", 𝟮𝟵, 𝟯𝟱𝟰, 𝟴, C.muted);
  txt(ctx, info.cpuPercent + "%", 𝟮𝟯𝟵, 𝟯𝟱𝟰, 𝟴, C.white, "right");

  // ============================
  // CENTER: GLOBAL NETWORK
  // ============================

  txt(ctx, "GLOBAL NETWORK", 𝟮𝟳𝟲, 𝟴𝟮, 𝟭𝟮);
  txt(ctx, "Bot connectivity & system activity", 𝟮𝟳𝟲, 𝟵𝟲, 𝟴, C.muted);

  line(ctx, 𝟮𝟳𝟲, 𝟭𝟬𝟱, 𝟱𝟮𝟰, 𝟭𝟬𝟱, C.blue, 𝟬.𝟯);

  const gx = 𝟰𝟬𝟬;
  const gy = 𝟭𝟵𝟮;

  // GLOBE
  ctx.save();
  ctx.strokeStyle = "rgba(𝟯𝟬,𝟭𝟯𝟬,𝟮𝟱𝟱,𝟬.𝟮𝟮)";
  ctx.lineWidth = 𝟭;

  for (let r = 𝟯𝟬; r <= 𝟴𝟱; r += 𝟭𝟴) {
    ctx.beginPath();
    ctx.ellipse(
      gx, gy,
      r * 𝟭.𝟯𝟱, r * 𝟬.𝟱𝟴,
      𝟬, 𝟬, Math.PI * 𝟮
    );
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.ellipse(gx, gy, 𝟴𝟱, 𝟰𝟬, 𝟬, 𝟬, Math.PI * 𝟮);
  ctx.stroke();
  ctx.restore();

  // NETWORK NODES
  const nodes = [
    [𝟯𝟭𝟬, 𝟭𝟲𝟭],
    [𝟯𝟰𝟳, 𝟭𝟴𝟯],
    [𝟯𝟴𝟬, 𝟭𝟰𝟯],
    [𝟰𝟮𝟮, 𝟭𝟲𝟬],
    [𝟰𝟳𝟬, 𝟭𝟰𝟱],
    [𝟰𝟵𝟴, 𝟭𝟵𝟯],
    [𝟰𝟱𝟭, 𝟮𝟮𝟮],
    [𝟯𝟵𝟲, 𝟮𝟯𝟳],
    [𝟯𝟰𝟬, 𝟮𝟮𝟮],
    [𝟰𝟴𝟱, 𝟮𝟱𝟴],
    [𝟯𝟲𝟵, 𝟮𝟲𝟲],
    [𝟰𝟮𝟰, 𝟭𝟵𝟯]
  ];

  const connections = [
    [𝟬, 𝟭], [𝟭, 𝟮], [𝟮, 𝟯], [𝟯, 𝟰],
    [𝟰, 𝟱], [𝟱, 𝟲], [𝟲, 𝟳], [𝟳, 𝟴],
    [𝟴, 𝟬], [𝟭, 𝟳], [𝟯, 𝟭𝟭], [𝟭𝟭, 𝟲],
    [𝟳, 𝟵], [𝟴, 𝟭𝟬], [𝟮, 𝟭𝟭]
  ];

  connections.forEach(([a, b], idx) => {
    const p = nodes[a];
    const q = nodes[b];

    line(
      ctx,
      p[𝟬], p[𝟭],
      q[𝟬], q[𝟭],
      idx % 𝟯 === 𝟬 ? C.purple : C.blue,
      𝟬.𝟱𝟱
    );
  });

  // MOVING PARTICLES
  connections.forEach(([a, b], idx) => {
    const p = nodes[a];
    const q = nodes[b];

    const v = (t * 𝟮 + idx * 𝟬.𝟭𝟯) % 𝟭;

    const px = p[𝟬] + (q[𝟬] - p[𝟬]) * v;
    const py = p[𝟭] + (q[𝟭] - p[𝟭]) * v;

    ctx.save();
    ctx.beginPath();
    ctx.arc(px, py, 𝟮, 𝟬, Math.PI * 𝟮);

    ctx.fillStyle = C.cyan;
    ctx.shadowColor = C.cyan;
    ctx.shadowBlur = 𝟴;

    ctx.fill();
    ctx.restore();
  });

  nodes.forEach((p, idx) => {
    circle(
      ctx,
      p[𝟬], p[𝟭],
      idx % 𝟯 === 𝟬 ? 𝟱 : 𝟯,
      idx % 𝟮 === 𝟬 ? C.cyan : C.purple,
      𝟭.𝟱
    );
  });

  // NETWORK STATS
  line(ctx, 𝟮𝟳𝟲, 𝟮𝟵𝟬, 𝟱𝟮𝟰, 𝟮𝟵𝟬, C.blue, 𝟬.𝟰);

  const stats = [
    { x: 𝟮𝟴𝟮, title: "USERS", value: info.users, color: C.cyan },
    { x: 𝟯𝟲𝟱, title: "GROUPS", value: info.threads, color: C.purple },
    { x: 𝟰𝟱𝟬, title: "PING", value: info.ping + "ms", color: C.cyan }
  ];

  stats.forEach(s => {
    txt(ctx, s.title, s.x, 𝟯𝟬𝟴, 𝟴, C.muted);
    txt(ctx, s.value, s.x, 𝟯𝟮𝟵, 𝟭𝟱, s.color);
  });

  // NETWORK WAVE
  txt(ctx, "NETWORK ACTIVITY", 𝟮𝟳𝟲, 𝟯𝟱𝟭, 𝟴, C.muted);

  ctx.save();
  ctx.beginPath();

  for (let x = 𝟬; x <= 𝟮𝟯𝟱; x++) {
    const y =
      𝟯𝟱𝟯 +
      Math.sin(x * 𝟬.𝟬𝟵 + ang * 𝟮) * 𝟰 +
      Math.sin(x * 𝟬.𝟬𝟯𝟱 + ang) * 𝟯;

    if (x === 𝟬) {
      ctx.moveTo(𝟮𝟴𝟬 + x, y);
    } else {
      ctx.lineTo(𝟮𝟴𝟬 + x, y);
    }
  }

  ctx.strokeStyle = C.purple;
  ctx.lineWidth = 𝟭.𝟱;
  ctx.shadowColor = C.purple;
  ctx.shadowBlur = 𝟳;
  ctx.stroke();

  ctx.restore();

  // ============================
  // RIGHT: SECURITY STATUS
  // ============================

  txt(ctx, "SECURITY STATUS", 𝟱𝟲𝟮, 𝟴𝟮, 𝟭𝟮);
  txt(ctx, "System protection monitor", 𝟱𝟲𝟮, 𝟵𝟲, 𝟴, C.muted);

  line(ctx, 𝟱𝟲𝟮, 𝟭𝟬𝟱, 𝟳𝟳𝟭, 𝟭𝟬𝟱, C.purple, 𝟬.𝟰);

  // SECURITY SHIELD
  const sx = 𝟲𝟲𝟲;
  const sy = 𝟭𝟳𝟴;

  const pulse = 𝟭 + Math.sin(ang * 𝟮) * 𝟬.𝟬𝟯𝟱;

  ctx.save();
  ctx.translate(sx, sy);
  ctx.scale(pulse, pulse);

  circle(ctx, 𝟬, 𝟬, 𝟱𝟳, C.purple, 𝟮);
  circle(ctx, 𝟬, 𝟬, 𝟰𝟴, C.blue, 𝟭);
  circle(ctx, 𝟬, 𝟬, 𝟯𝟵, C.purple, 𝟭);

  ctx.beginPath();
  ctx.moveTo(𝟬, -𝟯𝟬);
  ctx.lineTo(𝟮𝟲, -𝟭𝟵);
  ctx.lineTo(𝟮𝟯, 𝟭𝟬);

  ctx.quadraticCurveTo(𝟭𝟲, 𝟮𝟵, 𝟬, 𝟯𝟴);
  ctx.quadraticCurveTo(-𝟭𝟲, 𝟮𝟵, -𝟮𝟯, 𝟭𝟬);

  ctx.lineTo(-𝟮𝟲, -𝟭𝟵);
  ctx.closePath();

  ctx.strokeStyle = C.purple;
  ctx.lineWidth = 𝟯;
  ctx.shadowColor = C.purple;
  ctx.shadowBlur = 𝟭𝟰;
  ctx.stroke();

  ctx.restore();

  txt(ctx, "SYSTEM STATUS", sx, 𝟮𝟰𝟱, 𝟴, C.muted, "center");
  txt(ctx, "PROTECTED", sx, 𝟮𝟲𝟱, 𝟭𝟲, C.green, "center");
  txt(ctx, "ALL SYSTEMS OPERATIONAL", sx, 𝟮𝟳𝟵, 𝟳, C.muted, "center");

  line(ctx, 𝟱𝟲𝟮, 𝟮𝟵𝟰, 𝟳𝟳𝟭, 𝟮𝟵𝟰, C.purple, 𝟬.𝟰);

  txt(ctx, "LIVE MONITOR", 𝟱𝟲𝟮, 𝟯𝟭𝟭, 𝟵, C.purple);

  const security = [
    ["Bot Process", "ACTIVE"],
    ["Memory", "NORMAL"],
    ["CPU Load", "MONITORING"],
    ["Connection", "ONLINE"]
  ];

  security.forEach((item, idx) => {
    const y = 𝟯𝟮𝟵 + idx * 𝟭𝟮;

    ctx.beginPath();
    ctx.arc(𝟱𝟲𝟳, y - 𝟯, 𝟮, 𝟬, Math.PI * 𝟮);
    ctx.fillStyle = C.green;
    ctx.fill();

    txt(ctx, item[𝟬], 𝟱𝟳𝟱, y, 𝟳, C.muted);
    txt(ctx, item[𝟭], 𝟳𝟳𝟬, y, 𝟳, C.green, "right");
  });

  // ============================
  // BOTTOM STATUS BAR
  // ============================

  panel(ctx, 𝟭𝟱, 𝟯𝟳𝟲, 𝟳𝟳𝟬, 𝟱𝟳, C.blue);

  circle(ctx, 𝟰𝟬𝟬, 𝟰𝟬𝟰, 𝟮𝟰, C.blue, 𝟮);
  circle(ctx, 𝟰𝟬𝟬, 𝟰𝟬𝟰, 𝟭𝟲, C.purple, 𝟭);

  ctx.save();
  ctx.translate(𝟰𝟬𝟬, 𝟰𝟬𝟰);
  ctx.rotate(-ang);

  ctx.beginPath();
  ctx.rect(-𝟴, -𝟴, 𝟭𝟲, 𝟭𝟲);

  ctx.strokeStyle = C.cyan;
  ctx.lineWidth = 𝟭.𝟱;
  ctx.shadowColor = C.cyan;
  ctx.shadowBlur = 𝟴;

  ctx.stroke();
  ctx.restore();

  // SYSTEM TIME
  txt(ctx, "SYSTEM TIME", 𝟯𝟮, 𝟯𝟵𝟱, 𝟴, C.muted);

  txt(
    ctx,
    new Date().toLocaleTimeString("en-GB", {
      𝘁𝗶𝗺𝗲𝗭𝗼𝗻𝗲: "Asia/Dhaka"
    }),
    𝟯𝟮, 𝟰𝟭𝟱, 𝟭𝟰, C.white
  );

  // UPTIME
  txt(ctx, "UPTIME", 𝟭𝟳𝟰, 𝟯𝟵𝟱, 𝟴, C.muted);
  txt(ctx, `${u.d}d ${u.h}h ${u.m}m`, 𝟭𝟳𝟰, 𝟰𝟭𝟱, 𝟭𝟮, C.white);

  // CPU
  txt(ctx, "SYSTEM LOAD", 𝟯𝟮𝟮, 𝟯𝟵𝟱, 𝟴, C.muted);
  txt(ctx, info.cpuPercent + "%", 𝟯𝟮𝟮, 𝟰𝟭𝟱, 𝟭𝟯, C.cyan);

  // USERS
  txt(ctx, "BOT USERS", 𝟰𝟰𝟬, 𝟯𝟵𝟱, 𝟴, C.muted);
  txt(ctx, info.users, 𝟰𝟰𝟬, 𝟰𝟭𝟱, 𝟭𝟯, C.white);

  // GROUPS
  txt(ctx, "GROUPS", 𝟱𝟱𝟱, 𝟯𝟵𝟱, 𝟴, C.muted);
  txt(ctx, info.threads, 𝟱𝟱𝟱, 𝟰𝟭𝟱, 𝟭𝟯, C.white);

  txt(ctx, "GHOSH V1.𝟬", 𝟳𝟲𝟬, 𝟯𝟵𝟳, 𝟵, C.purple, "right");
  txt(ctx, "GOATBOT SYSTEM", 𝟳𝟲𝟬, 𝟰𝟭𝟱, 𝟳, C.muted, "right");

  // SCANNING LINE
  const scanX = 𝟭𝟱 + ((t * 𝟳𝟳𝟬) % 𝟳𝟳𝟬);

  ctx.fillStyle = "rgba(𝟬,𝟮𝟬𝟬,𝟮𝟱𝟱,𝟬.𝟭𝟬)";
  ctx.fillRect(scanX, 𝟲𝟬, 𝟮, 𝟯𝟬𝟱);
}

// ==============================
// GOATBOT COMMAND
// ==============================

module.exports = {
  𝗰𝗼𝗻𝗳𝗶𝗴: {
    𝗻𝗮𝗺𝗲: "uptime",
    𝗮𝗹𝗶𝗮𝘀𝗲𝘀: ["up", "upt"],
    𝘃𝗲𝗿𝘀𝗶𝗼𝗻: "𝟮.𝟬",
    𝗮𝘂𝘁𝗵𝗼𝗿: "Mostakim",
    𝗰𝗼𝘂𝗻𝘁𝗗𝗼𝘄𝗻: 𝟭𝟬,
    𝗿𝗼𝗹𝗲: 𝟬,

    𝗱𝗲𝘀𝗰𝗿𝗶𝗽𝘁𝗶𝗼𝗻: {
      𝗲𝗻: "GHOSH futuristic animated system dashboard"
    },

    𝗰𝗮𝘁𝗲𝗴𝗼𝗿𝘆: "system",

    𝗴𝘂𝗶𝗱𝗲: {
      𝗲𝗻: "{pn}"
    }
  },

  𝗼𝗻𝗦𝘁𝗮𝗿𝘁: async function ({
    message,
    usersData,
    threadsData,
    api
  }) {
    const start = Date.now();
    let filePath;

    const loading = await message.reply(
      "⏳ GHOSH CONTROL SYSTEM initializing..."
    );

    try {
      // SYSTEM INFORMATION
      const totalMem = os.totalmem() / 𝟭𝟬𝟮𝟰 ** 𝟯;

      const usedMem =
        (os.totalmem() - os.freemem()) / 𝟭𝟬𝟮𝟰 ** 𝟯;

      const cores = os.cpus().length || 𝟭;

      const cpuPercent = Math.min(
        𝟭𝟬𝟬,
        Math.round((os.loadavg()[𝟬] / cores) * 𝟭𝟬𝟬)
      );

      // USERS AND GROUPS
      const [allUsers, allThreads] = await Promise.all([
        usersData.getAll().catch(() => []),
        threadsData.getAll().catch(() => [])
      ]);

      // DASHBOARD DATA
      const info = {
        botName:
          global.GoatBot?.config?.nickNameBot || "GHOSH",

        𝘁𝗶𝗺𝗲: new Date().toLocaleString("en-GB", {
          𝘁𝗶𝗺𝗲𝗭𝗼𝗻𝗲: "Asia/Dhaka"
        }),

        𝘂𝗽𝘁𝗶𝗺𝗲: formatUptime(process.uptime()),

        𝗿𝗮𝗺𝗨𝘀𝗲𝗱: usedMem.toFixed(𝟮),

        𝗿𝗮𝗺𝗧𝗼𝘁𝗮𝗹: totalMem.toFixed(𝟮),

        𝗿𝗮𝗺𝗣𝗲𝗿𝗰𝗲𝗻𝘁: Math.round(
          (usedMem / totalMem) * 𝟭𝟬𝟬
        ),

        cpuPercent,

        𝘂𝘀𝗲𝗿𝘀: allUsers.length,

        𝘁𝗵𝗿𝗲𝗮𝗱𝘀: allThreads.length,

        𝗽𝗶𝗻𝗴: Date.now() - start
      };

      // CACHE DIRECTORY
      const cacheDir = path.join(__dirname, "cache");

      await fs.ensureDir(cacheDir);

      filePath = path.join(
        cacheDir,
        `ghosh_${Date.now()}.gif`
      );

      // GIF ENCODER
      const encoder = new GIFEncoder(W, H);
      const writeStream = fs.createWriteStream(filePath);

      const finished = new Promise((resolve, reject) => {
        writeStream.on("finish", resolve);
        writeStream.on("error", reject);
      });

      encoder.createReadStream().pipe(writeStream);

      encoder.start();
      encoder.setRepeat(𝟬);
      encoder.setDelay(𝟳𝟬);
      encoder.setQuality(𝟭𝟮);

      // CANVAS
      const canvas = createCanvas(W, H);
      const ctx = canvas.getContext("𝟮d");

      // GENERATE FRAMES
      for (let i = 𝟬; i < FRAMES; i++) {
        drawFrame(ctx, i, info);
        encoder.addFrame(ctx);
      }

      encoder.finish();

      await finished;

      // SEND GIF
      await message.reply({
        body:
          `◈ GHOSH CONTROL SYSTEM ◈\n\n` +
          `⏱ Uptime: ${info.uptime.d}d ${info.uptime.h}h ${info.uptime.m}m ${info.uptime.s}s\n` +
          `💾 RAM: ${info.ramUsed}/${info.ramTotal} GB\n` +
          `⚡ CPU: ${info.cpuPercent}%\n` +
          `📡 Ping: ${info.ping}ms\n` +
          `👥 Users: ${info.users}\n` +
          `🌐 Groups: ${info.threads}`,

        𝗮𝘁𝘁𝗮𝗰𝗵𝗺𝗲𝗻𝘁: fs.createReadStream(filePath)
      });

      // REMOVE LOADING MESSAGE
      if (loading?.messageID) {
        api.unsendMessage(loading.messageID);
      }

      // CLEAN CACHE
      await fs.unlink(filePath).catch(() => {});

    } catch (err) {
      console.error("[GHOSH UPTIME ERROR]", err);

      if (filePath) {
        await fs.unlink(filePath).catch(() => {});
      }

      message.reply(
        "❌ GHOSH dashboard তৈরি করতে সমস্যা হয়েছে:\n" +
        err.message
      );
    }
  }
};
