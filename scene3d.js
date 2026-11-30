// =========================================================================
// SMARTSIGHTKIT — THREE.JS 3D WORKBENCH, HARDWARE MODELS & CLASSROOM ARENA
// =========================================================================
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

function createCuttingMatTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 640;
  const ctx = c.getContext('2d');

  // Classic drafting/soldering dark emerald mat
  ctx.fillStyle = '#2d6a54';
  ctx.fillRect(0, 0, c.width, c.height);

  // Subtle speckle / matte grain
  ctx.fillStyle = 'rgba(255,255,255,0.025)';
  for (let i = 0; i < 1600; i++) {
    ctx.fillRect(Math.random() * c.width, Math.random() * c.height, 2, 2);
  }

  // Minor 1 cm grid
  const pad = 44;
  const gw = c.width - pad * 2;
  const gh = c.height - pad * 2;
  const cols = 30;
  const rows = 18;
  const dx = gw / cols;
  const dy = gh / rows;

  ctx.strokeStyle = 'rgba(235, 248, 240, 0.22)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= cols; i++) {
    const x = pad + i * dx;
    ctx.beginPath();
    ctx.moveTo(x, pad);
    ctx.lineTo(x, c.height - pad);
    ctx.stroke();
  }
  for (let j = 0; j <= rows; j++) {
    const y = pad + j * dy;
    ctx.beginPath();
    ctx.moveTo(pad, y);
    ctx.lineTo(c.width - pad, y);
    ctx.stroke();
  }

  // Major 5 cm lines
  ctx.strokeStyle = 'rgba(240, 252, 245, 0.56)';
  ctx.lineWidth = 1.8;
  for (let i = 0; i <= cols; i += 5) {
    const x = pad + i * dx;
    ctx.beginPath();
    ctx.moveTo(x, pad);
    ctx.lineTo(x, c.height - pad);
    ctx.stroke();
  }
  for (let j = 0; j <= rows; j += 6) {
    const y = pad + j * dy;
    ctx.beginPath();
    ctx.moveTo(pad, y);
    ctx.lineTo(c.width - pad, y);
    ctx.stroke();
  }

  // Outer crisp frame
  ctx.strokeStyle = 'rgba(245, 255, 248, 0.85)';
  ctx.lineWidth = 2.6;
  ctx.strokeRect(pad, pad, gw, gh);

  // Metric markings along top and bottom borders
  ctx.fillStyle = 'rgba(245, 255, 248, 0.85)';
  ctx.font = 'bold 16px "Roboto Condensed", sans-serif';
  ctx.textAlign = 'center';
  for (let i = 0; i <= cols; i += 5) {
    const x = pad + i * dx;
    ctx.fillText(String(i), x, pad - 12);
    ctx.fillText(String(i), x, c.height - pad + 24);
  }
  ctx.textAlign = 'left';
  ctx.font = 'bold 15px "Oswald", sans-serif';
  ctx.fillText('SMARTSIGHT AI · SELF-HEALING CUTTING MAT (CM)', pad, pad - 24);

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFloorGridTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f6f3e8';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#e5e0d1';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(22, 22);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSilkLabelTexture(title, sub, bg = '#0f172a', fg = '#f8fafc') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 248, 120);
  ctx.fillStyle = fg;
  ctx.font = 'bold 34px "Oswald", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 128, 60);
  if (sub) {
    ctx.font = 'bold 20px "JetBrains Mono", monospace';
    ctx.fillStyle = '#fdc94f';
    ctx.fillText(sub, 128, 96);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function tagPartRecursive(group, partId) {
  group.userData.partId = partId;
  group.traverse((child) => {
    child.userData.partId = partId;
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  return group;
}

// =========================================================================
// PROCEDURAL 3D HARDWARE BUILDERS
// =========================================================================
function buildWhiteCane() {
  const g = new THREE.Group();

  // Cane runs along the local X axis from x = -4.2 (Grip Top) to x = +4.6 (Roller Tip)
  // 1. Rubber Grip (Zone 1): x from -4.2 to -2.4
  const gripMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78, metalness: 0.08 });
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.17, 1.85, 24), gripMat);
  grip.rotation.z = Math.PI / 2;
  grip.position.set(-3.28, 0, 0);
  g.add(grip);

  // Subtle grip ridges
  const ridgeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });
  for (let i = 0; i < 6; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.176, 0.015, 10, 24), ridgeMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(-3.95 + i * 0.26, 0, 0);
    g.add(ring);
  }

  // Wrist strap loop at handle top
  const strap = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.025, 10, 24, Math.PI * 1.4),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 })
  );
  strap.position.set(-4.35, 0, 0);
  strap.rotation.z = Math.PI * 0.3;
  g.add(strap);

  // 2. White Reflective Shaft (Zone 2 & middle): x from -2.35 to +2.45
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.15 });
  const whiteShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 4.85, 24), whiteMat);
  whiteShaft.rotation.z = Math.PI / 2;
  whiteShaft.position.set(0.05, 0, 0);
  g.add(whiteShaft);

  // Metallic ferrule joint bands
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.75 });
  [-2.35, 0.2, 2.45].forEach((jx) => {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.128, 0.128, 0.14, 24), metalMat);
    band.rotation.z = Math.PI / 2;
    band.position.set(jx, 0, 0);
    g.add(band);
  });

  // 3. Red Reflective Lower Shaft (Zone 3): x from +2.45 to +4.35
  const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.28, metalness: 0.18 });
  const redShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.11, 1.9, 24), redMat);
  redShaft.rotation.z = Math.PI / 2;
  redShaft.position.set(3.4, 0, 0);
  g.add(redShaft);

  // 4. Marshmallow / Roller Tip: x = +4.55
  const tipMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35, metalness: 0.05 });
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 18), tipMat);
  tip.scale.set(1.2, 0.95, 0.95);
  tip.position.set(4.55, 0, 0);
  g.add(tip);

  return tagPartRecursive(g, 'cane');
}

function buildUpperEnclosure() {
  const g = new THREE.Group();
  const shellMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.42,
    metalness: 0.08
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x1e3a5c,
    roughness: 0.45,
    metalness: 0.15
  });

  // Main upper tray shell (open top so components inside are visible!)
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.12, 1.28), shellMat);
  base.position.set(0, -0.22, 0);
  g.add(base);

  // Side walls (inset length so zero corner z-fighting with end walls!)
  const wallF = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.34, 0.08), shellMat);
  wallF.position.set(0, -0.05, 0.6);
  g.add(wallF);

  const wallB = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.34, 0.08), shellMat);
  wallB.position.set(0, -0.05, -0.6);
  g.add(wallB);

  const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 1.28), trimMat);
  wallL.position.set(-1.04, -0.05, 0);
  g.add(wallL);

  const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 1.28), trimMat);
  wallR.position.set(1.04, -0.05, 0);
  g.add(wallR);

  // Shaft clamp collars underneath
  [-0.72, 0.72].forEach((cx) => {
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.045, 12, 24), trimMat);
    collar.rotation.y = Math.PI / 2;
    collar.position.set(cx, -0.34, 0);
    g.add(collar);
  });

  return tagPartRecursive(g, 'enclosure');
}

function buildTofClamp() {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0x1e3a5c, roughness: 0.45, metalness: 0.12 });
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.44, 24), mat);
  ring.rotation.z = Math.PI / 2;
  g.add(ring);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.42), mat);
  arm.position.set(0, 0.18, 0);
  g.add(arm);

  return tagPartRecursive(g, 'enclosure');
}

function buildEsp32() {
  const g = new THREE.Group();
  const pcbMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.45, metalness: 0.2 });
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.06, 0.58), pcbMat);
  g.add(pcb);

  // Wi-Fi RF Metal Shield Can
  const shieldTex = createSilkLabelTexture('ESP32', 'WROOM-32', '#cbd5e1', '#0f172a');
  const shield = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.09, 0.44),
    new THREE.MeshStandardMaterial({ map: shieldTex, roughness: 0.3, metalness: 0.65 })
  );
  shield.position.set(-0.24, 0.075, 0);
  g.add(shield);

  // PCB Antenna gold meander strip
  const ant = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.015, 0.42),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3, metalness: 0.85 })
  );
  ant.position.set(-0.5, 0.036, 0);
  g.add(ant);

  // USB-C / Micro-USB Silver Connector
  const usb = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.07, 0.2),
    new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.25, metalness: 0.85 })
  );
  usb.position.set(0.54, 0.06, 0);
  g.add(usb);

  // Two rows of 15 gold pin headers
  const pinMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.88 });
  const plasticMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 });
  [-0.24, 0.24].forEach((pz) => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.07, 0.06), plasticMat);
    strip.position.set(0.03, 0.06, pz);
    g.add(strip);
    for (let i = 0; i < 12; i++) {
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.12, 8), pinMat);
      pin.position.set(-0.42 + i * 0.082, 0.08, pz);
      g.add(pin);
    }
  });

  // Boot & EN micro buttons + Power LED
  const btnMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.5, roughness: 0.3 });
  [-0.14, 0.14].forEach((bz) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.06), btnMat);
    b.position.set(0.38, 0.05, bz);
    g.add(b);
  });

  const led = new THREE.Mesh(
    new THREE.SphereGeometry(0.025, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.7 })
  );
  led.position.set(0.28, 0.05, -0.05);
  g.add(led);

  return tagPartRecursive(g, 'esp32');
}

function buildMpu6050() {
  const g = new THREE.Group();
  const tex = createSilkLabelTexture('MPU-6050', '0x68 I2C', '#1d4ed8', '#ffffff');
  const pcb = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.055, 0.42),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, metalness: 0.15 })
  );
  g.add(pcb);

  // QFN MEMS IC center chip
  const chip = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.04, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.5 })
  );
  chip.position.set(0, 0.045, 0);
  g.add(chip);

  // 8-pin header along edge
  const pinMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.25 });
  for (let i = 0; i < 6; i++) {
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.12, 8), pinMat);
    pin.position.set(-0.2 + i * 0.08, 0.06, 0.17);
    g.add(pin);
  }

  return tagPartRecursive(g, 'mpu6050');
}

function buildVl53l0x() {
  const g = new THREE.Group();
  const pcb = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.055, 0.34),
    new THREE.MeshStandardMaterial({ color: 0x4c1d95, roughness: 0.38, metalness: 0.18 })
  );
  g.add(pcb);

  // Optical ToF sensor housing with dual dark apertures
  const opt = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.07, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.25, metalness: 0.5 })
  );
  opt.position.set(0, 0.06, 0);
  g.add(opt);

  const lensMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x10b981,
    emissiveIntensity: 0.65,
    roughness: 0.1
  });
  [-0.035, 0.035].forEach((lx) => {
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 14), lensMat);
    lens.position.set(lx, 0.095, 0);
    g.add(lens);
  });

  // Mounting screw eyelets
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.25 });
  [-0.18, 0.18].forEach((ex) => {
    const eyelet = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.01, 8, 16), goldMat);
    eyelet.rotation.x = Math.PI / 2;
    eyelet.position.set(ex, 0.03, 0);
    g.add(eyelet);
  });

  return tagPartRecursive(g, 'vl53l0x');
}

function buildCoinMotor() {
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0xdbe2ea, roughness: 0.25, metalness: 0.85 });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 28), metal);
  g.add(disc);

  // Subtle top cap ring
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.09, 24),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.75 })
  );
  g.add(cap);

  // Short red & blue motor leads
  const leadR = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 0.32, 8),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 })
  );
  leadR.rotation.z = Math.PI / 2;
  leadR.position.set(0.32, 0, -0.04);
  g.add(leadR);

  const leadB = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 0.32, 8),
    new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.5 })
  );
  leadB.rotation.z = Math.PI / 2;
  leadB.position.set(0.32, 0, 0.04);
  g.add(leadB);

  return tagPartRecursive(g, 'motor');
}

function buildDriverStage(variant = 'mosfet') {
  const g = new THREE.Group();

  if (variant === 'tb6612') {
    // Classic Red SparkFun TB6612FNG breakout board (matches user's Cirkit schematic!)
    const tex = createSilkLabelTexture('TB6612', 'DRIVER', '#b91c1c', '#ffffff');
    const pcb = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.055, 0.52),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.38, metalness: 0.15 })
    );
    g.add(pcb);

    const ic = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.045, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.45 })
    );
    ic.position.set(0, 0.045, 0);
    g.add(ic);

    const pinMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.25 });
    [-0.21, 0.21].forEach((pz) => {
      for (let i = 0; i < 6; i++) {
        const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.1, 8), pinMat);
        pin.position.set(-0.2 + i * 0.08, 0.05, pz);
        g.add(pin);
      }
    });
  } else {
    // Compact Green Perfboard MOSFET Driver (2N7000 + 220Ω + 10kΩ + 1N4007 flyback diode)
    const pcb = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.055, 0.44),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.45, metalness: 0.15 })
    );
    g.add(pcb);

    // TO-92 MOSFET body
    const fet = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.15, 14),
      new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.4 })
    );
    fet.position.set(-0.12, 0.12, -0.05);
    g.add(fet);

    // 1N4007 Flyback Diode (black body + silver band)
    const diode = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.18, 12),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 })
    );
    diode.rotation.z = Math.PI / 2;
    diode.position.set(0.1, 0.07, 0.08);
    g.add(diode);

    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.034, 0.034, 0.035, 12),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.7, roughness: 0.2 })
    );
    band.rotation.z = Math.PI / 2;
    band.position.set(0.16, 0.07, 0.08);
    g.add(band);

    // Two tan resistors (220Ω & 10kΩ)
    const resMat = new THREE.MeshStandardMaterial({ color: 0xd9a066, roughness: 0.5 });
    [-0.08, 0.06].forEach((rz) => {
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.16, 10), resMat);
      r.rotation.z = Math.PI / 2;
      r.position.set(0.09, 0.06, rz - 0.08);
      g.add(r);
    });
  }

  return tagPartRecursive(g, 'driver');
}

function buildBatteryPack() {
  const g = new THREE.Group();
  // Silver LiPo pouch cell
  const tex = createSilkLabelTexture('3.7V LiPo', '1000 mAh', '#d97706', '#ffffff');
  const cell = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.14, 0.5),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, metalness: 0.45 })
  );
  g.add(cell);

  // Small blue TP4056 USB-C charger board next to pouch
  const tp = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.05, 0.28),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.4 })
  );
  tp.position.set(0.68, -0.02, 0);
  g.add(tp);

  const port = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.06, 0.14),
    new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.8, roughness: 0.2 })
  );
  port.position.set(0.84, 0.01, 0);
  g.add(port);

  return tagPartRecursive(g, 'battery');
}

function buildJumperBundle() {
  const g = new THREE.Group();
  const colors = [0xef4444, 0x1e293b, 0x0ea5e9, 0xeab308, 0x10b981, 0xec4899, 0xa855f7];
  colors.forEach((col, i) => {
    const w = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 1.5, 8),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.45 })
    );
    w.rotation.z = Math.PI / 2;
    w.position.set(0, 0.02, -0.21 + i * 0.07);
    g.add(w);

    [-0.76, 0.76].forEach((ex) => {
      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.045, 0.045),
        new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.7 })
      );
      cap.position.set(ex, 0.02, -0.21 + i * 0.07);
      g.add(cap);
    });
  });
  return tagPartRecursive(g, 'wires');
}

function makeWireTube(points, colorHex, radius = 0.022) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  const geom = new THREE.TubeGeometry(curve, 36, radius, 10, false);
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.35,
    metalness: 0.1,
    emissive: colorHex,
    emissiveIntensity: 0.08
  });
  const mesh = new THREE.Mesh(geom, mat);
  mesh.castShadow = true;
  return mesh;
}

// =========================================================================
// MAIN 3D SCENE CONTROLLER CLASS
// =========================================================================
export class SmartSightScene {
  constructor(container, labelOverlay, callbacks) {
    this.container = container;
    this.labelOverlay = labelOverlay;
    this.callbacks = callbacks;

    this.currentStepIndex = 0;
    this.driverVariant = 'mosfet';
    this.exploded = false;
    this.animPlaying = true;
    this.animSpeed = 1;
    this.stepAnimProgress = 1;
    this.hoveredPartId = null;
    this.activeWireId = null;
    this.showPartLabels = true;
    this.showLaserBeam = true;
    this.chaseView = false;

    // Arena simulation state
    this.simState = {
      level: 3,
      mlClass: 'C1',
      obstacleDistCm: 55,
      buzzTimer: 0,
      simTime: 0,
      sweepAngleDeg: 0,
      gzDps: 0,
      ayG: 0,
      packets: []
    };

    this._initRenderer();
    this._initLighting();
    this._initEnvironments();
    this._initParts();
    this._initWires();
    this._initArenaObjects();
    this._initInteractions();

    this.targetCamPos = new THREE.Vector3(0, 7.6, 8.2);
    this.targetControlsLook = new THREE.Vector3(0, 0.2, 0.2);
    this.cameraLerpAlpha = 0.08;

    this.clock = new THREE.Clock();
    this._animate();
  }

  _initRenderer() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xf6f3e8);
    this.scene.fog = new THREE.Fog(0xf6f3e8, 18, 42);

    const w = this.container.clientWidth || 800;
    const h = this.container.clientHeight || 560;
    this.camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 100);
    this.camera.position.set(0, 7.6, 8.2);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.minDistance = 2.6;
    this.controls.maxDistance = 19;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.04;
    this.controls.target.set(0, 0.2, 0.2);

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();

    window.addEventListener('resize', () => this.resize());
    if (window.ResizeObserver) {
      this._ro = new ResizeObserver(() => this.resize());
      this._ro.observe(this.container);
    }
  }

  resize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  _initLighting() {
    const hemi = new THREE.HemisphereLight(0xfffdf7, 0xd9d2c0, 1.05);
    this.scene.add(hemi);

    const dir = new THREE.DirectionalLight(0xffffff, 1.15);
    dir.position.set(6, 12, 7);
    dir.castShadow = true;
    dir.shadow.mapSize.set(2048, 2048);
    dir.shadow.camera.near = 1;
    dir.shadow.camera.far = 32;
    dir.shadow.camera.left = -10;
    dir.shadow.camera.right = 10;
    dir.shadow.camera.top = 10;
    dir.shadow.camera.bottom = -10;
    dir.shadow.bias = -0.0005;
    this.scene.add(dir);

    const fill = new THREE.DirectionalLight(0xe0f2fe, 0.35);
    fill.position.set(-7, 5, -5);
    this.scene.add(fill);
  }

  _initEnvironments() {
    // Infinite cream drafting desk floor
    const floorTex = createFloorGridTexture();
    this.deskFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(65, 65),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.92, metalness: 0.0 })
    );
    this.deskFloor.rotation.x = -Math.PI / 2;
    this.deskFloor.position.y = -0.02;
    this.deskFloor.receiveShadow = true;
    this.scene.add(this.deskFloor);

    // Classic emerald cutting mat (Workbench Steps 1-7)
    const matTex = createCuttingMatTexture();
    this.cuttingMat = new THREE.Mesh(
      new THREE.BoxGeometry(10.8, 0.05, 6.6),
      new THREE.MeshStandardMaterial({ map: matTex, roughness: 0.85, metalness: 0.02 })
    );
    this.cuttingMat.position.set(0, 0, 0);
    this.cuttingMat.receiveShadow = true;
    this.scene.add(this.cuttingMat);
  }

  _initParts() {
    // Workbench Root (holds assembled/exploded/knolled cane hardware)
    this.workbenchRoot = new THREE.Group();
    this.scene.add(this.workbenchRoot);

    this.parts = {
      cane: buildWhiteCane(),
      enclosure: buildUpperEnclosure(),
      tofClamp: buildTofClamp(),
      esp32: buildEsp32(),
      mpu6050: buildMpu6050(),
      vl53l0x: buildVl53l0x(),
      motor: buildCoinMotor(),
      driver: buildDriverStage(this.driverVariant),
      battery: buildBatteryPack(),
      wires: buildJumperBundle()
    };

    Object.values(this.parts).forEach((p) => this.workbenchRoot.add(p));

    // Knolled Flat Layout Positions (Step 1: Gather the Parts on the cutting mat)
    this.knollLayouts = {
      cane:      { pos: [0.0, 0.24, -1.85], rot: [0, 0, 0] },
      enclosure: { pos: [-3.1, 0.36, 0.15], rot: [0, 0, 0] },
      tofClamp:  { pos: [-1.1, 0.22, 0.25], rot: [0, 0, 0] },
      esp32:     { pos: [0.55, 0.12, 0.2],  rot: [0, 0, 0] },
      mpu6050:   { pos: [2.2, 0.12, -0.15], rot: [0, 0, 0] },
      vl53l0x:   { pos: [3.45, 0.12, -0.15],rot: [0, 0, 0] },
      motor:     { pos: [2.2, 0.12, 0.95],  rot: [0, 0, 0] },
      driver:    { pos: [3.45, 0.12, 0.95], rot: [0, 0, 0] },
      battery:   { pos: [-2.6, 0.15, 1.75], rot: [0, 0, 0] },
      wires:     { pos: [0.65, 0.1, 1.75],  rot: [0, 0, 0] }
    };

    // Assembled Positions on the Horizontal Cane (Steps 2-7)
    // Cane center sits at y = 0.65 above cutting mat
    this.assembledLayouts = {
      cane:      { pos: [0.0, 0.65, 0.0],    rot: [0, 0, 0] },
      motor:     { pos: [-3.15, 0.87, 0.0],  rot: [0, 0, 0] },
      enclosure: { pos: [-1.15, 1.0, 0.0],   rot: [0, 0, 0] },
      esp32:     { pos: [-1.35, 0.88, -0.16],rot: [0, 0, 0] },
      mpu6050:   { pos: [-0.42, 0.88, -0.22],rot: [0, 0, 0] },
      driver:    { pos: [-0.42, 0.88, 0.27], rot: [0, 0, 0] },
      battery:   { pos: [-1.35, 0.92, 0.29], rot: [0, 0, 0] },
      tofClamp:  { pos: [3.35, 0.65, 0.0],   rot: [0, 0, 0] },
      vl53l0x:   { pos: [3.35, 0.98, 0.0],   rot: [0, 0, 0] },
      wires:     { pos: [0.0, -5.0, 0.0],    rot: [0, 0, 0] } // replaced by routed 3D wires when assembled
    };

    // Exploded offsets (added vertically when Exploded View is toggled ON)
    this.explodeOffsets = {
      cane:      [0, 0, 0],
      motor:     [0, 1.15, 0],
      enclosure: [0, 0.45, 0],
      esp32:     [0, 1.45, -0.35],
      mpu6050:   [0, 1.7, -0.55],
      driver:    [0, 1.45, 0.45],
      battery:   [0, 1.1, 0.55],
      tofClamp:  [0, 0.55, 0],
      vl53l0x:   [0, 1.35, 0],
      wires:     [0, 0, 0]
    };

    // Callout metadata for Step 1 floating labels
    this.calloutSpecs = [
      { id: 'cane',      text: 'White cane (Zones 1–3)', offset: [0, 0.48, 0] },
      { id: 'enclosure', text: 'Upper shaft enclosure',  offset: [0, 0.42, 0] },
      { id: 'tofClamp',  text: 'ToF clamp',              offset: [0, 0.42, 0] },
      { id: 'esp32',     text: 'ESP32 DevKit V1',        offset: [0, 0.35, 0] },
      { id: 'mpu6050',   text: 'MPU-6050 IMU',           offset: [0, 0.32, 0] },
      { id: 'vl53l0x',   text: 'VL53L0X ToF',            offset: [0, 0.32, 0] },
      { id: 'motor',     text: 'Coin vibration motor',   offset: [0, 0.3, 0] },
      { id: 'driver',    text: 'Motor driver stage',     offset: [0, 0.32, 0] },
      { id: 'battery',   text: '3.7V LiPo + TP4056',     offset: [0, 0.35, 0] },
      { id: 'wires',     text: '4-core cable & jumpers', offset: [0, 0.3, 0] }
    ];

    this._createCalloutElements();
  }

  _createCalloutElements() {
    this.labelOverlay.innerHTML = '';
    this.calloutEls = {};
    this.calloutSpecs.forEach((spec) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'part-callout';
      btn.textContent = spec.text;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const inspectId = spec.id === 'tofClamp' ? 'enclosure' : spec.id;
        this.callbacks.onPartClick?.(inspectId);
      });
      this.labelOverlay.appendChild(btn);
      this.calloutEls[spec.id] = { el: btn, spec };
    });
  }

  _initWires() {
    this.wiresGroup = new THREE.Group();
    this.workbenchRoot.add(this.wiresGroup);

    // Precision 3D jumper & shaft-routed wires matching SmartSight AI pinout
    this.wireMeshes = {
      wire_i2c_sda: makeWireTube([
        [-1.08, 0.94, -0.35],
        [-0.76, 1.16, -0.34],
        [-0.42, 0.96, -0.10],
        [0.10, 0.80, -0.12],
        [1.60, 0.77, -0.12],
        [3.15, 0.82, -0.10],
        [3.35, 0.99, -0.08]
      ], 0x0ea5e9, 0.023),

      wire_i2c_scl: makeWireTube([
        [-1.00, 0.94, -0.35],
        [-0.70, 1.22, -0.30],
        [-0.36, 0.96, -0.06],
        [0.12, 0.80, -0.06],
        [1.60, 0.77, -0.06],
        [3.15, 0.82, -0.04],
        [3.35, 0.99, -0.02]
      ], 0xeab308, 0.023),

      wire_power_3v3: makeWireTube([
        [-1.70, 0.94, -0.35],
        [-1.10, 1.25, -0.22],
        [-0.48, 0.95, -0.18],
        [0.15, 0.80, 0.08],
        [1.60, 0.77, 0.08],
        [3.20, 0.83, 0.08],
        [3.35, 0.99, 0.08]
      ], 0xef4444, 0.023),

      wire_gnd: makeWireTube([
        [-1.78, 0.94, 0.06],
        [-1.45, 1.14, 0.28],
        [-0.90, 1.05, 0.25],
        [-0.42, 0.94, 0.22],
        [0.15, 0.78, 0.13],
        [1.60, 0.76, 0.13],
        [3.35, 0.98, 0.12]
      ], 0x1e293b, 0.023),

      wire_motor_ctrl: makeWireTube([
        [-1.25, 0.94, 0.06],
        [-0.88, 1.22, 0.18],
        [-0.45, 0.95, 0.25]
      ], 0x10b981, 0.025),

      wire_motor_drive: makeWireTube([
        [-0.42, 0.95, 0.34],
        [-1.30, 1.15, 0.42],
        [-2.35, 0.95, 0.18],
        [-2.95, 0.90, 0.04]
      ], 0xec4899, 0.026),

      wire_xshut: makeWireTube([
        [-0.92, 0.94, 0.06],
        [0.10, 0.83, 0.02],
        [1.60, 0.79, 0.02],
        [3.35, 0.99, 0.03]
      ], 0xa855f7, 0.019)
    };

    Object.entries(this.wireMeshes).forEach(([id, mesh]) => {
      mesh.userData.wireId = id;
      this.wiresGroup.add(mesh);
    });
  }

  _initArenaObjects() {
    // Step 8: 3D Classroom Practice Station Arena
    this.arenaRoot = new THREE.Group();
    this.arenaRoot.visible = false;
    this.scene.add(this.arenaRoot);

    // Practice Station Floor Mat (2m x 2m equivalent = 9 x 7 units)
    const matBase = new THREE.Mesh(
      new THREE.BoxGeometry(9.6, 0.05, 6.4),
      new THREE.MeshStandardMaterial({ color: 0xf0ece0, roughness: 0.85 })
    );
    matBase.position.set(0.6, 0.0, 0);
    matBase.receiveShadow = true;
    this.arenaRoot.add(matBase);

    // Border low classroom trim walls (north & south)
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xe6e0cf, roughness: 0.7 });
    const wallBack = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.35, 0.16), wallMat);
    wallBack.position.set(0.6, 0.18, -3.28);
    this.arenaRoot.add(wallBack);

    const wallRight = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.35, 6.72), wallMat);
    wallRight.position.set(5.48, 0.18, 0);
    this.arenaRoot.add(wallRight);

    // Target Distance Band on Floor (40–70 cm from cane tip reference x = -0.3)
    // Scale: 1 unit = 20 cm -> 40 cm = 2.0 units, 70 cm = 3.5 units
    this.arenaTipOriginX = -0.25;
    this.arenaUnitsPerCm = 0.05;

    const bandWidth = (70 - 40) * this.arenaUnitsPerCm; // 1.5 units
    const bandCenterX = this.arenaTipOriginX + 55 * this.arenaUnitsPerCm; // 2.5
    this.targetBandMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(bandWidth, 4.4),
      new THREE.MeshBasicMaterial({ color: 0x1f9a78, transparent: true, opacity: 0.18 })
    );
    this.targetBandMesh.rotation.x = -Math.PI / 2;
    this.targetBandMesh.position.set(bandCenterX, 0.036, 0);
    this.arenaRoot.add(this.targetBandMesh);

    const bandOutline = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.PlaneGeometry(bandWidth, 4.4)),
      new THREE.LineBasicMaterial({ color: 0x1f9a78 })
    );
    bandOutline.rotation.x = -Math.PI / 2;
    bandOutline.position.set(bandCenterX, 0.04, 0);
    this.arenaRoot.add(bandOutline);

    // Reference Sweep Arc Fan on Floor (±30 deg around student pivot)
    const arcShape = new THREE.Shape();
    arcShape.moveTo(0, 0);
    arcShape.absarc(0, 0, 3.05, -Math.PI / 6, Math.PI / 6, false);
    arcShape.closePath();
    const arcMesh = new THREE.Mesh(
      new THREE.ShapeGeometry(arcShape, 32),
      new THREE.MeshBasicMaterial({ color: 0xfdc94f, transparent: true, opacity: 0.16, side: THREE.DoubleSide })
    );
    arcMesh.rotation.x = Math.PI / 2;
    arcMesh.position.set(-3.1, 0.035, 0);
    this.arenaRoot.add(arcMesh);

    // Stylized 3D Young Learner (Aged 5–8) holding the SmartSight AI Cane
    this.studentGroup = new THREE.Group();
    this.studentGroup.position.set(-3.35, 0, 0);
    this.arenaRoot.add(this.studentGroup);

    // Legs & sneakers
    const legMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x1f9a78, roughness: 0.5 });
    [-0.18, 0.18].forEach((lz) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 1.05, 16), legMat);
      leg.position.set(0, 0.55, lz);
      leg.castShadow = true;
      this.studentGroup.add(leg);

      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.15, 0.2), shoeMat);
      shoe.position.set(0.08, 0.08, lz);
      shoe.castShadow = true;
      this.studentGroup.add(shoe);
    });

    // School shirt torso
    const torso = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.28, 0.65, 10, 20),
      new THREE.MeshStandardMaterial({ color: 0x1e3a5c, roughness: 0.55 })
    );
    torso.position.set(0, 1.55, 0);
    torso.castShadow = true;
    this.studentGroup.add(torso);

    // Head + dark glasses
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.27, 24, 20),
      new THREE.MeshStandardMaterial({ color: 0xf5cba7, roughness: 0.65 })
    );
    head.position.set(0, 2.32, 0);
    head.castShadow = true;
    this.studentGroup.add(head);

    const glasses = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.1, 0.38),
      new THREE.MeshStandardMaterial({ color: 0x0e1932, roughness: 0.2, metalness: 0.4 })
    );
    glasses.position.set(0.21, 2.35, 0);
    this.studentGroup.add(glasses);

    // Right arm & pivoting SmartSight AI Cane Assembly
    this.canePivot = new THREE.Group();
    this.canePivot.position.set(-2.9, 1.52, 0.24);
    this.arenaRoot.add(this.canePivot);

    // Mini forearm attached to pivot
    const arm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.068, 0.55, 14),
      new THREE.MeshStandardMaterial({ color: 0x284a70, roughness: 0.55 })
    );
    arm.rotation.z = Math.PI / 2;
    arm.position.set(-0.22, 0.06, 0);
    this.canePivot.add(arm);

    // Angled 3D SmartSight Cane inside the pivot (sloping down from hand at origin to floor tip)
    this.arenaCaneArm = new THREE.Group();
    this.arenaCaneArm.rotation.z = -0.47; // angles diagonally downward to floor
    this.canePivot.add(this.arenaCaneArm);

    const aCane = buildWhiteCane();
    aCane.scale.setScalar(0.36);
    aCane.position.set(1.52, 0, 0);
    this.arenaCaneArm.add(aCane);

    const aBox = buildUpperEnclosure();
    aBox.scale.setScalar(0.34);
    aBox.position.set(1.12, 0.12, 0);
    this.arenaCaneArm.add(aBox);

    const aEsp = buildEsp32();
    aEsp.scale.setScalar(0.34);
    aEsp.position.set(1.06, 0.08, -0.04);
    this.arenaCaneArm.add(aEsp);

    const aTof = buildVl53l0x();
    aTof.scale.setScalar(0.42);
    aTof.position.set(2.68, 0.1, 0);
    this.arenaCaneArm.add(aTof);

    // Haptic vibration glowing rings around the grip (visible when buzzing!)
    this.buzzRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.025, 12, 28),
      new THREE.MeshBasicMaterial({ color: 0xd9384a, transparent: true, opacity: 0.0 })
    );
    this.buzzRing.rotation.y = Math.PI / 2;
    this.buzzRing.position.set(0.15, 0, 0);
    this.arenaCaneArm.add(this.buzzRing);

    // Soft Classroom Practice Obstacle Box (cardboard / foam block like RoverKit!)
    this.obstacleBox = new THREE.Group();
    const obsBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 1.35, 1.75),
      new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.78 })
    );
    obsBody.position.set(0.575, 0.675, 0);
    obsBody.castShadow = true;
    obsBody.receiveShadow = true;
    this.obstacleBox.add(obsBody);

    // Packing tape stripe on top of obstacle box
    const tape = new THREE.Mesh(
      new THREE.BoxGeometry(1.16, 0.02, 0.24),
      new THREE.MeshStandardMaterial({ color: 0xb08968, roughness: 0.6 })
    );
    tape.position.set(0.575, 1.36, 0);
    this.obstacleBox.add(tape);

    this.obstacleBox.position.set(this.arenaTipOriginX + 55 * this.arenaUnitsPerCm, 0.02, 0);
    this.arenaRoot.add(this.obstacleBox);

    // Volumetric VL53L0X Laser Beam Cone + Glowing Hit Dot on Obstacle!
    const beamGeom = new THREE.ConeGeometry(0.32, 1.0, 24, 1, true);
    beamGeom.translate(0, -0.5, 0);
    beamGeom.rotateZ(Math.PI / 2); // apex at origin, opens along +X
    this.laserBeamMat = new THREE.MeshBasicMaterial({
      color: 0x1f9a78,
      transparent: true,
      opacity: 0.26,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    this.laserBeamMesh = new THREE.Mesh(beamGeom, this.laserBeamMat);
    this.arenaRoot.add(this.laserBeamMesh);

    this.laserHitDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0x1f9a78 })
    );
    this.arenaRoot.add(this.laserHitDot);

    // Floating Cloud / Wi-Fi Target Marker (for animated JSON packet sync!)
    this.wifiPacketsGroup = new THREE.Group();
    this.arenaRoot.add(this.wifiPacketsGroup);
  }

  _initInteractions() {
    const dom = this.renderer.domElement;
    let downX = 0;
    let downY = 0;

    dom.addEventListener('pointerdown', (e) => {
      downX = e.clientX;
      downY = e.clientY;
    });

    dom.addEventListener('pointerup', (e) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 5) return; // user orbited, not clicked
      if (this.currentStepIndex === 7) return; // Simulate mode

      const rect = dom.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);

      const hits = this.raycaster.intersectObjects(this.workbenchRoot.children, true);
      for (const hit of hits) {
        const pid = hit.object.userData.partId;
        if (pid) {
          this.callbacks.onPartClick?.(pid);
          break;
        }
      }
    });
  }

  // =======================================================================
  // PUBLIC CONTROLS CALLED FROM APP.JS
  // =======================================================================
  setDriverVariant(variant) {
    if (this.driverVariant === variant) return;
    this.driverVariant = variant;

    const oldDriver = this.parts.driver;
    const pos = oldDriver.position.clone();
    const rot = oldDriver.rotation.clone();
    const vis = oldDriver.visible;
    this.workbenchRoot.remove(oldDriver);

    const nextDriver = buildDriverStage(variant);
    nextDriver.position.copy(pos);
    nextDriver.rotation.copy(rot);
    nextDriver.visible = vis;
    this.parts.driver = nextDriver;
    this.workbenchRoot.add(nextDriver);
  }

  setStep(stepIdx) {
    this.currentStepIndex = stepIdx;
    this.stepAnimProgress = 0;
    this.activeWireId = null;

    const isArena = stepIdx === 7;
    this.cuttingMat.visible = !isArena;
    this.workbenchRoot.visible = !isArena;
    this.arenaRoot.visible = isArena;
    this.labelOverlay.style.display = stepIdx === 0 && this.showPartLabels ? 'block' : 'none';

    // Reset ghosting unless on Step 6 (Wiring)
    this._applyXrayMode(stepIdx === 5);

    // Determine which parts are visible at each build step
    const visByStep = {
      0: ['cane', 'enclosure', 'tofClamp', 'esp32', 'mpu6050', 'vl53l0x', 'motor', 'driver', 'battery', 'wires'],
      1: ['cane', 'motor'],
      2: ['cane', 'motor', 'enclosure', 'esp32', 'mpu6050'],
      3: ['cane', 'motor', 'enclosure', 'esp32', 'mpu6050', 'tofClamp', 'vl53l0x'],
      4: ['cane', 'motor', 'enclosure', 'esp32', 'mpu6050', 'tofClamp', 'vl53l0x', 'driver', 'battery'],
      5: ['cane', 'motor', 'enclosure', 'esp32', 'mpu6050', 'tofClamp', 'vl53l0x', 'driver', 'battery'],
      6: ['cane', 'motor', 'enclosure', 'esp32', 'mpu6050', 'tofClamp', 'vl53l0x', 'driver', 'battery'],
      7: []
    };

    const allowed = new Set(visByStep[stepIdx] || []);
    Object.entries(this.parts).forEach(([k, mesh]) => {
      mesh.visible = allowed.has(k);
    });
    this.wiresGroup.visible = stepIdx === 5 || stepIdx === 6;

    // Reset exploded view whenever switching steps so Step 6/7 sit crisply assembled!
    this.exploded = false;

    // Reset highlight on all wires
    this.highlightWire(null);

    // Set tailored camera preset per step
    this.resetCameraForStep();
  }

  resetCameraForStep() {
    const s = this.currentStepIndex;
    if (s === 0) {
      this.setCameraTarget([0.0, 8.2, 6.2], [0.0, 0.1, 0.2]);
    } else if (s === 1) {
      this.setCameraTarget([-3.1, 3.2, 4.4], [-2.9, 0.75, 0.0]);
    } else if (s === 2) {
      this.setCameraTarget([-1.0, 4.1, 5.2], [-1.05, 1.15, 0.0]);
    } else if (s === 3) {
      this.setCameraTarget([3.2, 2.9, 3.8], [3.2, 0.85, 0.0]);
    } else if (s === 4) {
      this.setCameraTarget([-0.9, 3.9, 5.0], [-0.95, 1.1, 0.1]);
    } else if (s === 5) {
      this.setCameraTarget([0.0, 4.6, 5.8], [0.1, 0.85, 0.0]);
    } else if (s === 6) {
      this.setCameraTarget([0.2, 4.8, 7.4], [0.0, 0.78, 0.0]);
    } else if (s === 7) {
      if (this.chaseView) {
        this.setCameraTarget([-6.2, 3.8, 3.8], [0.0, 0.8, 0.0]);
      } else {
        this.setCameraTarget([-0.9, 5.4, 8.8], [-0.4, 0.9, 0.0]);
      }
    }
  }

  setCameraTarget(pos, look) {
    this.targetCamPos.set(pos[0], pos[1], pos[2]);
    this.targetControlsLook.set(look[0], look[1], look[2]);
    this.cameraLerpAlpha = 0.09;
  }

  focusPart(partKey) {
    const map = {
      motor:     { pos: [-3.1, 2.2, 2.5], look: [-3.15, 0.8, 0] },
      grip:      { pos: [-3.4, 2.4, 2.8], look: [-3.1, 0.7, 0] },
      cane:      { pos: [0.0, 4.6, 7.2],  look: [0.0, 0.65, 0] },
      enclosure: { pos: [-1.15, 2.8, 2.8],look: [-1.15, 0.9, 0] },
      esp32:     { pos: [-1.45, 2.3, 2.1],look: [-1.35, 0.9, -0.15] },
      mpu6050:   { pos: [-0.42, 2.2, 2.0],look: [-0.42, 0.9, -0.2] },
      vl53l0x:   { pos: [3.35, 2.1, 2.2], look: [3.35, 0.9, 0] },
      driver:    { pos: [-0.35, 2.2, 2.2],look: [-0.42, 0.9, 0.25] },
      battery:   { pos: [-1.45, 2.3, 2.3],look: [-1.35, 0.92, 0.28] }
    };
    const preset = map[partKey];
    if (preset) this.setCameraTarget(preset.pos, preset.look);
  }

  zoom(delta) {
    const dir = new THREE.Vector3().subVectors(this.camera.position, this.controls.target);
    const len = THREE.MathUtils.clamp(dir.length() * (delta > 0 ? 0.84 : 1.18), 2.5, 18);
    dir.setLength(len);
    this.camera.position.copy(this.controls.target).add(dir);
    this.targetCamPos.copy(this.camera.position);
  }

  setExploded(val) {
    this.exploded = val;
    if (val && this.currentStepIndex > 0 && this.currentStepIndex < 7) {
      this.setCameraTarget([-0.5, 4.8, 6.8], [-0.5, 1.35, 0.0]);
    } else if (!val && this.currentStepIndex > 0 && this.currentStepIndex < 7) {
      this.resetCameraForStep();
    }
  }

  setChaseView(val) {
    this.chaseView = val;
    if (this.currentStepIndex === 7) this.resetCameraForStep();
  }

  setHoveredPart(partId) {
    this.hoveredPartId = partId;
    if (this.currentStepIndex !== 0) return;

    Object.entries(this.parts).forEach(([k, group]) => {
      const effectiveId = k === 'tofClamp' ? 'enclosure' : k;
      const dimmed = partId && effectiveId !== partId;
      group.traverse((child) => {
        if (child.isMesh && child.material) {
          if (!child.userData.origOpacity) child.userData.origOpacity = child.material.opacity ?? 1;
          child.material.transparent = dimmed;
          child.material.opacity = dimmed ? 0.24 : 1.0;
        }
      });
    });

    Object.entries(this.calloutEls).forEach(([k, { el }]) => {
      const effectiveId = k === 'tofClamp' ? 'enclosure' : k;
      el.classList.toggle('highlighted', Boolean(partId && effectiveId === partId));
      el.classList.toggle('dimmed', Boolean(partId && effectiveId !== partId));
    });
  }

  highlightWire(wireId) {
    this.activeWireId = wireId;
    Object.entries(this.wireMeshes).forEach(([id, mesh]) => {
      const isFocused = !wireId || id === wireId;
      mesh.material.transparent = !isFocused;
      mesh.material.opacity = isFocused ? 1.0 : 0.12;
      mesh.material.depthWrite = isFocused;
      mesh.material.emissiveIntensity = wireId && id === wireId ? 0.75 : 0.08;
      mesh.material.needsUpdate = true;
    });
  }

  _applyXrayMode(enabled) {
    const ghostParts = ['cane', 'enclosure', 'tofClamp'];
    Object.entries(this.parts).forEach(([k, group]) => {
      const makeGhost = enabled && ghostParts.includes(k);
      group.traverse((child) => {
        if (child.isMesh && child.material) {
          child.material.transparent = makeGhost;
          child.material.opacity = makeGhost ? 0.16 : 1.0;
          child.material.depthWrite = !makeGhost;
          child.material.needsUpdate = true;
        }
      });
    });
  }

  updateSimConfig({ level, mlClass, obstacleDistCm }) {
    if (level !== undefined) this.simState.level = level;
    if (mlClass !== undefined) this.simState.mlClass = mlClass;
    if (obstacleDistCm !== undefined) this.simState.obstacleDistCm = obstacleDistCm;
  }

  triggerBuzzVisual(durationFrames = 42) {
    this.simState.buzzTimer = durationFrames;
  }

  spawnFirebasePacket(isSuccess) {
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 14, 14),
      new THREE.MeshBasicMaterial({ color: isSuccess ? 0x1f9a78 : 0xd9384a })
    );
    ball.position.set(-1.8, 1.3, 0.2);
    this.wifiPacketsGroup.add(ball);
    this.simState.packets.push({ mesh: ball, t: 0 });
  }

  // =======================================================================
  // RENDER & ANIMATION LOOP
  // =======================================================================
  _animate() {
    requestAnimationFrame(() => this._animate());
    const dt = Math.min(this.clock.getDelta(), 0.05);

    // Smooth camera glide when step or focus changes
    if (this.cameraLerpAlpha > 0.001) {
      this.camera.position.lerp(this.targetCamPos, this.cameraLerpAlpha);
      this.controls.target.lerp(this.targetControlsLook, this.cameraLerpAlpha);
      if (
        this.camera.position.distanceTo(this.targetCamPos) < 0.04 &&
        this.controls.target.distanceTo(this.targetControlsLook) < 0.04
      ) {
        this.cameraLerpAlpha = 0;
      }
    }

    this.controls.update();

    if (this.currentStepIndex < 7) {
      this._updateWorkbenchPositions(dt);
      if (this.currentStepIndex === 0 && this.showPartLabels) {
        this._updateCalloutProjections();
      }
    } else {
      this._updateClassroomArena(dt);
    }

    this.renderer.render(this.scene, this.camera);
  }

  _updateWorkbenchPositions(dt) {
    if (this.animPlaying && this.stepAnimProgress < 1) {
      this.stepAnimProgress = Math.min(1, this.stepAnimProgress + dt * 0.9 * this.animSpeed);
    }

    const newlyAddedByStep = {
      1: ['motor'],
      2: ['enclosure', 'esp32', 'mpu6050'],
      3: ['tofClamp', 'vl53l0x'],
      4: ['driver', 'battery']
    };
    const freshSet = new Set(newlyAddedByStep[this.currentStepIndex] || []);

    const layoutMap = this.currentStepIndex === 0 ? this.knollLayouts : this.assembledLayouts;

    Object.entries(this.parts).forEach(([k, group]) => {
      const cfg = layoutMap[k];
      if (!cfg) return;
      let tx = cfg.pos[0];
      let ty = cfg.pos[1];
      let tz = cfg.pos[2];

      if (this.currentStepIndex > 0 && this.exploded) {
        const off = this.explodeOffsets[k] || [0, 0, 0];
        tx += off[0];
        ty += off[1];
        tz += off[2];
      }

      // Drop-in animation for newly added parts on Steps 2–5
      if (freshSet.has(k) && this.stepAnimProgress < 1) {
        const ease = 1 - Math.pow(1 - this.stepAnimProgress, 3);
        ty += (1 - ease) * 2.2;
      }

      group.position.lerp(new THREE.Vector3(tx, ty, tz), 0.14);
    });
  }

  _updateCalloutProjections() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    const v = new THREE.Vector3();

    Object.entries(this.calloutEls).forEach(([id, { el, spec }]) => {
      const obj = this.parts[id];
      if (!obj || !obj.visible) {
        el.style.display = 'none';
        return;
      }
      v.copy(obj.position);
      v.x += spec.offset[0];
      v.y += spec.offset[1];
      v.z += spec.offset[2];
      v.project(this.camera);

      if (v.z > 1) {
        el.style.display = 'none';
        return;
      }
      const x = (v.x * 0.5 + 0.5) * w;
      const y = (-v.y * 0.5 + 0.5) * h;
      el.style.display = 'block';
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
    });
  }

  _updateClassroomArena(dt) {
    const st = this.simState;
    st.simTime += dt;
    const t = st.simTime;

    let angleDeg = 0;
    let gzDps = 0;
    let ayG = 0;
    let pitchLift = 0;

    if (st.mlClass === 'C1') {
      angleDeg = 30 * Math.sin(t * 2.4);
      gzDps = 30 * 2.4 * Math.cos(t * 2.4);
      ayG = 0.65 * Math.sin(t * 2.4);
    } else if (st.mlClass === 'C2') {
      angleDeg = 11 * Math.sin(t * 2.4) - 10;
      gzDps = 11 * 2.4 * Math.cos(t * 2.4);
      ayG = 0.22 * Math.sin(t * 2.4);
    } else if (st.mlClass === 'C3') {
      angleDeg = -28 * Math.sin(t * 2.4);
      gzDps = -28 * 2.4 * Math.cos(t * 2.4);
      ayG = -0.60 * Math.sin(t * 2.4);
    } else {
      angleDeg = 20 * Math.sin(t * 3.5) + 12 * Math.cos(t * 9.2) + 5 * Math.sin(t * 17.0);
      gzDps = 70 * Math.cos(t * 3.5) - 95 * Math.sin(t * 9.2);
      ayG = 0.85 * Math.cos(t * 8.0);
      pitchLift = Math.abs(Math.sin(t * 8.0)) * 0.14;
    }

    st.sweepAngleDeg = angleDeg;
    st.gzDps = gzDps;
    st.ayG = ayG;

    // Pivot cane left/right (yaw around Y axis) + slight erratic lift for C4
    const jitter = st.buzzTimer > 0 ? (Math.random() - 0.5) * 0.035 : 0;
    this.canePivot.rotation.y = (-angleDeg * Math.PI) / 180 + jitter;
    this.arenaCaneArm.rotation.z = -0.47 + pitchLift;

    // Update haptic ring visual on cane grip
    if (st.buzzTimer > 0) {
      st.buzzTimer--;
      this.buzzRing.material.opacity = 0.85;
      const pulse = 1 + Math.sin(t * 48) * 0.24;
      this.buzzRing.scale.setScalar(pulse);
    } else {
      this.buzzRing.material.opacity = 0;
    }

    // Update obstacle visibility & position based on curriculum level (Levels 3 & 4 use VL53L0X)
    const useLaser = st.level >= 3;
    this.obstacleBox.visible = useLaser;
    this.targetBandMesh.visible = useLaser;
    const obsFrontX = this.arenaTipOriginX + st.obstacleDistCm * this.arenaUnitsPerCm;
    this.obstacleBox.position.x = obsFrontX;

    // Update volumetric VL53L0X laser beam & hit dot!
    const showBeam = useLaser && this.showLaserBeam;
    this.laserBeamMesh.visible = showBeam;
    this.laserHitDot.visible = showBeam;

    if (showBeam) {
      const tofWorld = new THREE.Vector3(2.68, 0.1, 0);
      this.arenaCaneArm.localToWorld(tofWorld);

      const inBand = st.obstacleDistCm >= 40 && st.obstacleDistCm <= 70;
      const beamColor = inBand ? 0x1f9a78 : 0xd9384a;
      this.laserBeamMat.color.setHex(beamColor);
      this.laserHitDot.material.color.setHex(beamColor);

      const distUnits = Math.max(0.35, obsFrontX - tofWorld.x);
      this.laserBeamMesh.position.copy(tofWorld);
      this.laserBeamMesh.scale.set(distUnits, 1, 1);

      this.laserHitDot.position.set(obsFrontX - 0.02, tofWorld.y, tofWorld.z);
    }

    // Animate flying Firebase JSON packets
    for (let i = st.packets.length - 1; i >= 0; i--) {
      const p = st.packets[i];
      p.t += dt * 1.4;
      p.mesh.position.set(
        THREE.MathUtils.lerp(-1.8, 3.8, p.t),
        1.3 + Math.sin(p.t * Math.PI) * 2.2,
        THREE.MathUtils.lerp(0.2, -2.5, p.t)
      );
      if (p.t >= 1) {
        this.wifiPacketsGroup.remove(p.mesh);
        st.packets.splice(i, 1);
      }
    }

    this.callbacks.onArenaTick?.(st);
  }
}
