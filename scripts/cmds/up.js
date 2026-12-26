const { createCanvas } = require("canvas");
const GIFEncoder = require("gifencoder");
const fs = require("fs-extra");
const os = require("os");
const path = require("path");

const W = 800;
const H = 450;
const FRAMES = 24;

const COLORS = {
  bg: "#030815",
  panel: "rgba(5,11,34,0.94)",
  blue: "#16bfff",
  cyan: "#00e5ff",
  purple: "#a855ff",
  white: "#dceaff",
  muted: "#788ba9",
  green: "#25e6bd"
};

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
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  return { d, h, m, s };
}

function panel(ctx, x, y, w, h, color = COLORS.blue) {
  ctx.save();
  roundRect(ctx, x, y, w, h, 11);
  ctx.fillStyle = COLORS.panel;
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.shadowColor = color;
  ctx.shadowBlur = 9;
  ctx.stroke();
  ctx.restore();
}

function txt(ctx, text, x, y, size = 10, color = COLORS.white, align = "left") {
  ctx.save();
  ctx.font = `${size}px sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(String(text), x, y);
  ctx.restore();
}

function line(ctx, x1, y1, x2, y2, color = COLORS.blue, alpha = 0.5) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

function circle(ctx, x, y, r, color, width = 2) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;
  ctx.stroke();
  ctx.restore();
}

function progress(ctx, x, y, w, percent, color) {
  const value = Math.max(0, Math.min(100, percent));
  roundRect(ctx, x, y, w, 5, 3);
  ctx.fillStyle = "rgba(255,255,255,0.09)";
  ctx.fill();
  const width = Math.max(2, w * value / 100);
  roundRect(ctx, x, y, width, 5, 3);
  ctx.save();
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 8;
  ctx.fill();
  ctx.restore();
}

function drawFrame(ctx, i, info) {
  const t = i / FRAMES;
  const ang = t * Math.PI * 2;
  const C = COLORS;

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#020712");
  bg.addColorStop(0.5, "#080b20");
  bg.addColorStop(1, "#030713");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.strokeStyle = "rgba(35,110,190,0.10)";
  ctx.lineWidth = 0.5;
  for (let x = 0; x < W; x += 20) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y < H; y += 20) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.restore();

  const orbs = [
    { x: 150, y: 180, c: "0,140,255" },
    { x: 640, y: 200, c: "150,40,255" },
    { x: 420, y: 220, c: "0,100,255" }
  ];
  for (const o of orbs) {
    const g = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, 170);
    g.addColorStop(0, `rgba(${o.c},0.12)`);
    g.addColorStop(1, `rgba(${o.c},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  ctx.fillStyle = "rgba(5,15,32,0.91)";
  ctx.fillRect(0, 0, W, 48);
  line(ctx, 0, 48, W, 48, C.blue, 0.61);
  circle(ctx, 24, 23, 12, C.blue, 1.5);
  circle(ctx, 24, 23, 7, C.purple, 1);
  txt(ctx, "G", 24, 27, 11, C.cyan, "center");
  txt(ctx, "GHOSH", 44, 21, 17, C.white);
  txt(ctx, "CONTROL SYSTEM", 45, 33, 7, C.muted);
  txt(ctx, "DASHBOARD", 241, 28, 10, C.cyan, "center");
  txt(ctx, "ANALYTICS", 341, 28, 9, C.muted, "center");
  txt(ctx, "SYSTEMS", 431, 28, 9, C.muted, "center");
  txt(ctx, "NETWORK", 511, 28, 9, C.muted, "center");
  txt(ctx, "ONLINE", 685, 20, 9, C.green);
  txt(ctx, "NODE ACTIVE", 685, 33, 7, C.muted);
  circle(ctx, 765, 23, 9, C.purple, 1);
  txt(ctx, "7", 765, 27, 9, C.white, "center");

  panel(ctx, 15, 60, 238, 301, C.blue);
  panel(ctx, 261, 60, 278, 301, C.blue);
  panel(ctx, 547, 60, 238, 301, C.purple);

  txt(ctx, "SYSTEM OVERVIEW", 29, 82, 12);
  txt(ctx, "Real-time system diagnostics", 29, 96, 8, C.muted);
  line(ctx, 29, 101, 239, 101, C.blue, 0.3);

  const cx = 134;
  const cy = 177;
  const u = info.uptime;

  for (let r = 43; r <= 68; r += 12) {
    circle(ctx, cx, cy, r, "rgba(30,130,255,0.55)", 1);
  }

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ang);
  ctx.beginPath();
  ctx.arc(0, 0, 65, 0, Math.PI * 1.65);
  ctx.strokeStyle = C.cyan;
  ctx.lineWidth = 3;
  ctx.shadowColor = C.cyan;
  ctx.shadowBlur = 12;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 57, Math.PI, Math.PI * 1.8);
  ctx.strokeStyle = C.purple;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  txt(ctx, "BOT UPTIME", cx, cy - 14, 8, C.muted, "center");
  txt(ctx, `${u.d}D ${u.h}H`, cx, cy + 7, 17, C.white, "center");
  txt(ctx, "ACTIVE", cx, cy + 23, 9, C.green, "center");

  const metrics = [
    { x: 29, label: "RAM", value: info.ramPercent + "%", color: C.blue },
    { x: 100, label: "CPU", value: info.cpuPercent + "%", color: C.purple },
    { x: 171, label: "PING", value: info.ping + "ms", color: C.cyan }
  ];
  metrics.forEach(m => {
    panel(ctx, m.x, 255, 65, 39, m.color);
    txt(ctx, m.label, m.x + 7, 269, 8, C.muted);
    txt(ctx, m.value, m.x + 7, 284, 12, C.white);
  });

  txt(ctx, "RESOURCE MONITOR", 29, 314, 9, C.cyan);
  txt(ctx, "MEMORY", 29, 331, 8, C.muted);
  txt(ctx, `${info.ramUsed}/${info.ramTotal} GB`, 239, 331, 8, C.white, "right");
  progress(ctx, 29, 338, 210, info.ramPercent, C.blue);
  txt(ctx, "PROCESSOR", 29, 354, 8, C.muted);
  txt(ctx, info.cpuPercent + "%", 239, 354, 8, C.white, "right");

  txt(ctx, "GLOBAL NETWORK", 276, 82, 12);
  txt(ctx, "Bot connectivity & system activity", 276, 96, 8, C.muted);
  line(ctx, 276, 101, 524, 101, C.blue, 0.3);

  const gx = 400;
  const gy = 192;

  ctx.save();
  ctx.strokeStyle = "rgba(30,130,255,0.22)";
  ctx.lineWidth = 1;
  for (let r = 30; r <= 85; r += 18) {
    ctx.beginPath();
    ctx.ellipse(gx, gy, r * 1.35, r * 0.58, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(gx, gy, 85, 40, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  const nodes = [[310,161],[347,183],[380,143],[422,160],[470,145],[498,193],[451,222],[396,237],[340,222],[485,258],[369,266],[424,193]];
  const connections = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,0],[1,7],[3,11],[11,6],[7,9],[8,10],[2,11]];

  connections.forEach(([a,b], idx) => {
    const p = nodes[a]; const q = nodes[b];
    line(ctx, p[0], p[1], q[0], q[1], idx % 3 === 0 ? C.purple : C.blue, 0.55);
  });

  connections.forEach(([a,b], idx) => {
    const p = nodes[a]; const q = nodes[b];
    const v = (t * 2 + idx * 0.13) % 1;
    const px = p[0] + (q[0] - p[0]) * v;
    const py = p[1] + (q[1] - p[1]) * v;
    ctx.save();
    ctx.beginPath();
    ctx.arc(px, py, 2, 0, Math.PI * 2);
    ctx.fillStyle = C.cyan;
    ctx.shadowColor = C.cyan;
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.restore();
  });

  nodes.forEach((p, idx) => {
    circle(ctx, p[0], p[1], idx % 3 === 0 ? 5 : 3, idx % 2 === 0 ? C.cyan : C.purple, 1.5);
  });

  line(ctx, 276, 290, 524, 290, C.blue, 0.4);
  const stats = [
    { x: 282, title: "USERS", value: info.users, color: C.cyan },
    { x: 365, title: "GROUPS", value: info.threads, color: C.purple },
    { x: 410, title: "PING", value: info.ping + "ms", color: C.cyan }
  ];
  stats.forEach(s => {
    txt(ctx, s.title, s.x, 308, 8, C.muted);
    txt(ctx, s.value, s.x, 329, 15, s.color);
  });

  txt(ctx, "NETWORK ACTIVITY", 276, 351, 8, C.muted);
  ctx.save();
  ctx.beginPath();
  for (let x = 0; x <= 231; x++) {
    const y = 353 + Math.sin(x * 0.09 + ang * 2) * 4 + Math.sin(x * 0.035 + ang) * 3;
    if (x === 0) ctx.moveTo(280 + x, y);
    else ctx.lineTo(280 + x, y);
  }
  ctx.strokeStyle = C.purple;
  ctx.lineWidth = 1.5;
  ctx.shadowColor = C.purple;
  ctx.shadowBlur = 7;
  ctx.stroke();
  ctx.restore();

  txt(ctx, "SECURITY STATUS", 562, 82, 12);
  txt(ctx, "System protection monitor", 562, 96, 8, C.muted);
  line(ctx, 562, 101, 771, 101, C.purple, 0.4);

  const sx = 666;
  const sy = 178;
  const pulse = 1 + Math.sin(ang * 2) * 0.035;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.scale(pulse, pulse);
  circle(ctx, 0, 0, 57, C.purple, 2);
  circle(ctx, 0, 0, 48, C.blue, 1);
  circle(ctx, 0, 0, 39, C.purple, 1);
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.lineTo(26, -19);
  ctx.lineTo(23, 10);
  ctx.quadraticCurveTo(16, 29, 0, 38);
  ctx.quadraticCurveTo(-16, 29, -23, 10);
  ctx.lineTo(-26, -19);
  ctx.closePath();
  ctx.strokeStyle = C.purple;
  ctx.lineWidth = 3;
  ctx.shadowColor = C.purple;
  ctx.shadowBlur = 14;
  ctx.stroke();
  ctx.restore();

  txt(ctx, "SYSTEM STATUS", sx, 245, 8, C.muted, "center");
  txt(ctx, "PROTECTED", sx, 265, 16, C.green, "center");
  txt(ctx, "ALL SYSTEMS OPERATIONAL", sx, 279, 7, C.muted, "center");
  line(ctx, 562, 294, 771, 294, C.purple, 0.4);
  txt(ctx, "LIVE MONITOR", 562, 311, 9, C.purple);

  const security = [["Bot Process","ACTIVE"],["Memory","NORMAL"],["CPU Load","MONITORING"],["Connection","ONLINE"]];
  security.forEach((item, idx) => {
    const y = 329 + idx * 12;
    ctx.beginPath();
    ctx.arc(567, y - 3, 2, 0, Math.PI * 2);
    ctx.fillStyle = C.green;
    ctx.fill();
    txt(ctx, item[0], 575, y, 7, C.muted);
    txt(ctx, item[1], 770, y, 7, C.green, "right");
  });

  panel(ctx, 15, 376, 770, 57, C.blue);
  circle(ctx, 400, 404, 24, C.blue, 2);
  circle(ctx, 400, 404, 16, C.purple, 1);
  ctx.save();
  ctx.translate(400, 404);
  ctx.rotate(-ang);
  ctx.beginPath();
  ctx.rect(-8, -8, 16, 16);
  ctx.strokeStyle = C.cyan;
  ctx.lineWidth = 1.5;
  ctx.shadowColor = C.cyan;
  ctx.shadowBlur = 8;
  ctx.stroke();
  ctx.restore();

  txt(ctx, "SYSTEM TIME", 32, 395, 8, C.muted);
  txt(ctx, new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Dhaka" }), 32, 415, 14, C.white);
  txt(ctx, "UPTIME", 174, 395, 8, C.muted);
  txt(ctx, `${u.d}d ${u.h}h ${u.m}m`, 174, 415, 12, C.white);
  txt(ctx, "SYSTEM LOAD", 322, 395, 8, C.muted);
  txt(ctx, info.cpuPercent + "%", 322, 415, 13, C.cyan);
  txt(ctx, "BOT USERS", 440, 395, 8, C.muted);
  txt(ctx, info.users, 440, 415, 13, C.white);
  txt(ctx, "GROUPS", 555, 395, 8, C.muted);
  txt(ctx, info.threads, 555, 415, 13, C.white);
  txt(ctx, "GHOSH V1.0", 760, 397, 9, C.purple, "right");
  txt(ctx, "GOATBOT SYSTEM", 760, 415, 7, C.muted, "right");

  const scanX = 15 + ((t * 770) % 770);
  ctx.fillStyle = "rgba(0,200,255,0.10)";
  ctx.fillRect(scanX, 60, 2, 301);
}

module.exports = {
  config: {
    name: "uptime",
    aliases: ["up", "upt"],
    version: "2.0",
    author: "Mostakim",
    countDown: 10,
    role: 0,
    description: { en: "GHOSH futuristic animated system dashboard" },
    category: "system",
    guide: { en: "{pn}" }
  },

  onStart: async function ({ message, usersData, threadsData, api }) {
    const start = Date.now();
    let filePath;
    const loading = await message.reply("⏳ GHOSH CONTROL SYSTEM initializing...");
    try {
      const totalMem = os.totalmem() / 1024 ** 3;
      const usedMem = (os.totalmem() - os.freemem()) / 1024 ** 3;
      const cores = os.cpus().length || 1;
      const cpuPercent = Math.min(100, Math.round((os.loadavg()[0] / cores) * 100));
      const [allUsers, allThreads] = await Promise.all([
        usersData.getAll().catch(() => []),
        threadsData.getAll().catch(() => [])
      ]);
      const info = {
        botName: global.GoatBot?.config?.nickNameBot || "GHOSH",
        time: new Date().toLocaleString("en-GB", { timeZone: "Asia/Dhaka" }),
        uptime: formatUptime(process.uptime()),
        ramUsed: usedMem.toFixed(2),
        ramTotal: totalMem.toFixed(2),
        ramPercent: Math.round((usedMem / totalMem) * 100),
        cpuPercent,
        users: allUsers.length,
        threads: allThreads.length,
        ping: Date.now() - start
      };
      const cacheDir = path.join(__dirname, "cache");
      await fs.ensureDir(cacheDir);
      filePath = path.join(cacheDir, `ghosh_${Date.now()}.gif`);
      const encoder = new GIFEncoder(W, H);
      const writeStream = fs.createWriteStream(filePath);
      const finished = new Promise((resolve, reject) => {
        writeStream.on("finish", resolve);
        writeStream.on("error", reject);
      });
      encoder.createReadStream().pipe(writeStream);
      encoder.start();
      encoder.setRepeat(0);
      encoder.setDelay(70);
      encoder.setQuality(12);
      const canvas = createCanvas(W, H);
      const ctx = canvas.getContext("2d");
      for (let i = 0; i < FRAMES; i++) {
        drawFrame(ctx, i, info);
        encoder.addFrame(ctx);
      }
      encoder.finish();
      await finished;
      await message.reply({
        body: `◈ GHOSH CONTROL SYSTEM ◈\n\n⏱ Uptime: ${info.uptime.d}d ${info.uptime.h}h ${info.uptime.m}m ${info.uptime.s}s\n💾 RAM: ${info.ramUsed}/${info.ramTotal} GB\n⚡ CPU: ${info.cpuPercent}%\n📡 Ping: ${info.ping}ms\n👥 Users: ${info.users}\n🌐 Groups: ${info.threads}`,
        attachment: fs.createReadStream(filePath)
      });
      if (loading?.messageID) {
        api.unsendMessage(loading.messageID);
      }
      await fs.unlink(filePath).catch(() => {});
    } catch (err) {
      console.error("[GHOSH UPTIME ERROR]", err);
      if (filePath) {
        await fs.unlink(filePath).catch(() => {});
      }
      message.reply("❌ GHOSH dashboard তৈরি করতে সমস্যা হয়েছে:\n" + err.message);
				   }
  }
};
