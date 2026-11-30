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
// SPECIAL-ED CLASSROOM TEXTURES & CUTE 3D CHARACTER BUILDERS
// =========================================================================
function createWoodFloorTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ead8bc';
  ctx.fillRect(0, 0, 512, 512);
  const plankH = 64;
  for (let row = 0; row < 8; row++) {
    ctx.fillStyle = row % 2 === 0 ? '#e8d4b4' : '#e2cba7';
    ctx.fillRect(0, row * plankH, 512, plankH - 2);
    ctx.strokeStyle = '#d1b58c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, row * plankH);
    ctx.lineTo(512, row * plankH);
    ctx.stroke();
    // Staggered plank seam
    const seamX = ((row * 173 + 90) % 420) + 45;
    ctx.beginPath();
    ctx.moveTo(seamX, row * plankH);
    ctx.lineTo(seamX, (row + 1) * plankH);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createClassroomWhiteboardTexture() {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 384;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fffef9';
  ctx.fillRect(0, 0, 768, 384);

  // Top banner
  ctx.fillStyle = '#1f9a78';
  ctx.fillRect(0, 0, 768, 56);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px "Oswald", sans-serif';
  ctx.fillText('O&M SPECIAL EDUCATION · WHITE CANE TRAINING', 24, 38);

  // Cute tactile sweep guide diagram
  ctx.fillStyle = '#0e1932';
  ctx.font = 'bold 21px "Roboto Condensed", sans-serif';
  ctx.fillText('TODAY\'S LESSON: PROGRESSIVE LEVELS', 28, 96);

  const items = [
    ['LEVEL 1', 'Hold Cane & Posture', '#38bdf8'],
    ['LEVEL 2', 'Full Left ↔ Right Sweep (C1)', '#fdc94f'],
    ['LEVEL 3', 'Sweep + Stop at 40–70 cm', '#1f9a78'],
    ['GOAL', '5 Consecutive ✓ → Teacher Approval!', '#ec4899']
  ];
  items.forEach(([tag, txt, col], i) => {
    const y = 122 + i * 54;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.roundRect(28, y, 108, 36, 8);
    ctx.fill();
    ctx.fillStyle = tag === 'LEVEL 2' ? '#0e1932' : '#ffffff';
    ctx.font = 'bold 17px "Oswald", sans-serif';
    ctx.fillText(tag, 44, y + 25);

    ctx.fillStyle = '#1e293b';
    ctx.font = '600 20px "Roboto Condensed", sans-serif';
    ctx.fillText(txt, 152, y + 25);
  });

  // Right side Braille & Gold Star motif
  ctx.fillStyle = '#f6f3e8';
  ctx.strokeStyle = '#d4c9b0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(512, 82, 228, 266, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0e1932';
  ctx.font = 'bold 19px "Oswald", sans-serif';
  ctx.fillText('BRAILLE A · B · C', 554, 118);

  // Tactile raised Braille dots for A, B, C
  const braille = [
    [[1, 0], [0, 0], [0, 0]], // A
    [[1, 0], [1, 0], [0, 0]], // B
    [[1, 1], [0, 0], [0, 0]]  // C
  ];
  braille.forEach((cell, ci) => {
    const bx = 540 + ci * 64;
    for (let r = 0; r < 3; r++) {
      for (let col = 0; col < 2; col++) {
        ctx.beginPath();
        ctx.arc(bx + col * 18, 146 + r * 20, cell[r][col] ? 6.5 : 3.2, 0, Math.PI * 2);
        ctx.fillStyle = cell[r][col] ? '#0e1932' : '#cbd5e1';
        ctx.fill();
      }
    }
  });

  // Encouraging stars & sticker note
  ctx.fillStyle = '#fdc94f';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('★ ★ ★ ★ ★', 536, 264);
  ctx.fillStyle = '#1f9a78';
  ctx.font = 'bold 18px "Roboto Condensed", sans-serif';
  ctx.fillText('Great job, Aina! ♡', 556, 308);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSensoryPosterTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 320;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff5f7';
  ctx.fillRect(0, 0, 256, 320);
  ctx.strokeStyle = '#f472b6';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 240, 304);

  // Rainbow tactile arcs
  const cols = ['#f43f5e', '#f59e0b', '#10b981', '#38bdf8'];
  cols.forEach((col, i) => {
    ctx.beginPath();
    ctx.arc(128, 155, 84 - i * 16, Math.PI, 0);
    ctx.strokeStyle = col;
    ctx.lineWidth = 12;
    ctx.stroke();
  });

  ctx.fillStyle = '#0e1932';
  ctx.font = 'bold 24px "Oswald", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SAFE SWEEP ZONE', 128, 212);
  ctx.font = '600 18px "Roboto Condensed", sans-serif';
  ctx.fillStyle = '#64748b';
  ctx.fillText('Feel · Listen · Explore', 128, 246);
  ctx.fillStyle = '#f472b6';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('♥  ☀  ★', 128, 286);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCuteGirlFaceTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  // Warm peachy child skin tone
  ctx.fillStyle = '#fad2b4';
  ctx.fillRect(0, 0, 256, 256);

  // Rosy kawaii blush cheeks (centered on UV front x = 128)
  ctx.fillStyle = 'rgba(244, 114, 156, 0.5)';
  ctx.beginPath(); ctx.ellipse(98, 146, 14, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(158, 146, 14, 8, 0, 0, Math.PI * 2); ctx.fill();

  // Happy gentle curved smile
  ctx.strokeStyle = '#a3485a';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(128, 146, 14, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();

  // Soft bangs shadow along forehead
  ctx.fillStyle = '#3b2417';
  ctx.fillRect(0, 0, 256, 72);
  // Cute curved fringe arcs
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(40 + i * 35, 72, 22, 0, Math.PI);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPrettyTeacherFaceTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  // Warm porcelain skin
  ctx.fillStyle = '#f8cfa9';
  ctx.fillRect(0, 0, 256, 256);

  // Soft eyebrows
  ctx.strokeStyle = '#3d251a';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(105, 112, 13, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
  ctx.beginPath(); ctx.arc(151, 112, 13, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();

  // Bright expressive eyes with cute sparkle & eyelashes
  [105, 151].forEach((ex, idx) => {
    ctx.fillStyle = '#1e1b2e';
    ctx.beginPath(); ctx.ellipse(ex, 126, 7.5, 9, 0, 0, Math.PI * 2); ctx.fill();
    // Eye sparkle
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(ex - 2.5, 123, 2.8, 0, Math.PI * 2); ctx.fill();
    // Little winged lash
    ctx.strokeStyle = '#1e1b2e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    const dir = idx === 0 ? -1 : 1;
    ctx.moveTo(ex + dir * 7, 122);
    ctx.lineTo(ex + dir * 13, 118);
    ctx.stroke();
  });

  // Warm peach blush
  ctx.fillStyle = 'rgba(244, 114, 156, 0.42)';
  ctx.beginPath(); ctx.ellipse(92, 144, 13, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(164, 144, 13, 7, 0, 0, Math.PI * 2); ctx.fill();

  // Warm rose lipstick smile
  ctx.strokeStyle = '#c24163';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(128, 146, 13, 0.18 * Math.PI, 0.82 * Math.PI);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildCuteGirlStudent() {
  const g = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xfad2b4, roughness: 0.6 });
  const sockMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.42 }); // cute pink Mary Janes
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0xfffdf7, roughness: 0.65 }); // crisp cream blouse
  const pinaforeMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.55 }); // sweet pastel-rose pinafore dress
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x3b2417, roughness: 0.55 });
  const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xfdc94f, roughness: 0.35 }); // sunny yellow hair bows!

  // Articulated short child-proportioned legs + white socks + cute pink shoes (hip-pivoted for walking!)
  const legPivots = [];
  [-0.14, 0.14].forEach((lz) => {
    const hipPivot = new THREE.Group();
    hipPivot.position.set(0, 0.72, lz);
    g.add(hipPivot);

    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.54, 16), skinMat);
    leg.position.set(0, -0.28, 0);
    leg.castShadow = true;
    hipPivot.add(leg);

    const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.068, 0.2, 16), sockMat);
    sock.position.set(0, -0.52, 0);
    hipPivot.add(sock);

    const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.14, 8, 14), shoeMat);
    shoe.rotation.z = Math.PI / 2;
    shoe.position.set(0.06, -0.64, 0);
    shoe.castShadow = true;
    hipPivot.add(shoe);

    // Cute white bow strap on shoe
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.14), sockMat);
    strap.position.set(0.05, -0.59, 0);
    hipPivot.add(strap);

    legPivots.push(hipPivot);
  });

  // Flared cute pinafore skirt
  const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.37, 0.56, 24), pinaforeMat);
  skirt.position.set(0, 0.92, 0);
  skirt.castShadow = true;
  g.add(skirt);

  // Upper blouse & pinafore bodice
  const bodice = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.42, 20), pinaforeMat);
  bodice.position.set(0, 1.24, 0);
  bodice.castShadow = true;
  g.add(bodice);

  // Cute round Peter-Pan white collar
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.042, 10, 22), shirtMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 1.44, 0);
  g.add(collar);

  // Left arm (shoulder-pivoted so it swings naturally while walking!)
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(0, 1.36, -0.25);
  g.add(leftArmPivot);

  const leftPuff = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), shirtMat);
  leftArmPivot.add(leftPuff);

  const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.048, 0.44, 12), skinMat);
  leftArm.position.set(0.03, -0.24, -0.02);
  leftArm.castShadow = true;
  leftArmPivot.add(leftArm);

  const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), skinMat);
  leftHand.position.set(0.03, -0.46, -0.03);
  leftArmPivot.add(leftHand);

  g.userData.leftLeg = legPivots[0];
  g.userData.rightLeg = legPivots[1];
  g.userData.leftArm = leftArmPivot;

  // Right shoulder puff (connects smoothly to the animated cane arm!)
  const rightPuff = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), shirtMat);
  rightPuff.position.set(0.02, 1.36, 0.24);
  g.add(rightPuff);

  // Cute big child head with face texture oriented toward +X
  const faceTex = createCuteGirlFaceTexture();
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.27, 28, 24),
    new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.55 })
  );
  head.position.set(0, 1.72, 0);
  head.rotation.y = Math.PI / 2; // align UV center to +X forward
  head.castShadow = true;
  g.add(head);

  // Hair cap on back/top of head
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.285, 24, 20, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  );
  hairCap.position.set(-0.02, 1.74, 0);
  hairCap.rotation.z = 0.25;
  hairCap.castShadow = true;
  g.add(hairCap);

  // Cute twin pigtails + sunny yellow hair bows!
  [-1, 1].forEach((side) => {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 16), hairMat);
    bun.position.set(-0.12, 1.82, side * 0.27);
    bun.castShadow = true;
    g.add(bun);

    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.28, 14), hairMat);
    tail.position.set(-0.14, 1.66, side * 0.31);
    tail.rotation.x = side * 0.25;
    tail.castShadow = true;
    g.add(tail);

    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.024, 8, 16), ribbonMat);
    bow.position.set(-0.09, 1.87, side * 0.24);
    bow.rotation.y = side * 0.5;
    g.add(bow);
  });

  // Cute pastel-pink framed protective sunglasses (visually impaired young learner)
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.3, metalness: 0.2 });
  const lensMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.55 });
  [-0.095, 0.095].forEach((ez) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.014, 10, 20), frameMat);
    rim.rotation.y = Math.PI / 2;
    rim.position.set(0.255, 1.75, ez);
    g.add(rim);

    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.016, 18), lensMat);
    lens.rotation.z = Math.PI / 2;
    lens.position.set(0.253, 1.75, ez);
    g.add(lens);
  });
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.018, 0.06), frameMat);
  bridge.position.set(0.26, 1.76, 0);
  g.add(bridge);

  // Tiny cute backpack on her back!
  const pack = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.32, 0.28),
    new THREE.MeshStandardMaterial({ color: 0xfdc94f, roughness: 0.55 })
  );
  pack.position.set(-0.27, 1.18, 0);
  pack.castShadow = true;
  g.add(pack);

  return g;
}

function buildPrettyTeacherWithDesk() {
  const root = new THREE.Group();

  // ---- 1. Teacher's Neat Light-Wood Desk ----
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xdeb887, roughness: 0.55 });
  const legMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4, metalness: 0.25 });

  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.09, 0.92), woodMat);
  deskTop.position.set(0, 1.24, 0);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  root.add(deskTop);

  [[-0.78, -0.38], [0.78, -0.38], [-0.78, 0.38], [0.78, 0.38]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 1.22, 12), legMat);
    leg.position.set(lx, 0.61, lz);
    leg.castShadow = true;
    root.add(leg);
  });

  // Cute Pastel Mug & Pen Holder on Desk
  const mug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.055, 0.14, 16),
    new THREE.MeshStandardMaterial({ color: 0xfda4af, roughness: 0.3 })
  );
  mug.position.set(0.58, 1.35, 0.22);
  mug.castShadow = true;
  root.add(mug);

  // ---- 2. Open Teacher Laptop with Live Updating Dashboard Texture ----
  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(-0.08, 1.29, 0.08);
  laptopGroup.rotation.y = 0.22; // angled slightly toward student & camera!
  root.add(laptopGroup);

  const silverMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.72 });
  const kbMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });

  const lapBase = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.035, 0.52), silverMat);
  lapBase.castShadow = true;
  laptopGroup.add(lapBase);

  const kb = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.01, 0.26), kbMat);
  kb.position.set(0, 0.02, -0.04);
  laptopGroup.add(kb);

  // Hinged Laptop Screen Lid (tilted open)
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 0.02, -0.25);
  lidGroup.rotation.x = -0.28; // slightly reclined screen
  laptopGroup.add(lidGroup);

  const lidBack = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.48, 0.025), silverMat);
  lidBack.position.set(0, 0.24, 0);
  lidBack.castShadow = true;
  lidGroup.add(lidBack);

  // Live Canvas Texture for the Teacher Laptop Screen!
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 320;
  screenCanvas.height = 200;
  const screenTex = new THREE.CanvasTexture(screenCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;

  const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.7, 0.42),
    new THREE.MeshBasicMaterial({ map: screenTex })
  );
  screenMesh.position.set(0, 0.24, 0.015);
  lidGroup.add(screenMesh);

  // Glowing SmartSight emblem on back of laptop lid (so visible from front angle too!)
  const logoDot = new THREE.Mesh(
    new THREE.CircleGeometry(0.055, 20),
    new THREE.MeshBasicMaterial({ color: 0x1f9a78 })
  );
  logoDot.rotation.y = Math.PI;
  logoDot.position.set(0, 0.25, -0.015);
  lidGroup.add(logoDot);

  // ---- 3. Pretty Special-Ed Teacher (Cikgu!) Standing Warmly Behind/Beside Desk ----
  const teacher = new THREE.Group();
  teacher.position.set(-0.08, 0, -0.66);
  root.add(teacher);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf8cfa9, roughness: 0.58 });
  const bajuMat = new THREE.MeshStandardMaterial({ color: 0x14b8a6, roughness: 0.52 }); // elegant soft-teal kebaya/baju kurung modern
  const skirtMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.58 }); // deeper teal skirt
  const hijabMat = new THREE.MeshStandardMaterial({ color: 0xfce7f3, roughness: 0.55 }); // soft blush-cream shawl hijab!
  const heelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 });
  const lanyardMat = new THREE.MeshStandardMaterial({ color: 0xfdc94f, roughness: 0.4 });

  // Elegant long skirt + neat shoes
  const tSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 1.15, 22), skirtMat);
  tSkirt.position.set(0, 0.65, 0);
  tSkirt.castShadow = true;
  teacher.add(tSkirt);

  [-0.12, 0.12].forEach((sx) => {
    const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.15, 8, 12), heelMat);
    shoe.rotation.x = Math.PI / 2;
    shoe.position.set(sx, 0.07, 0.06);
    teacher.add(shoe);
  });

  // Fitted graceful tunic top
  const tTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.26, 0.72, 22), bajuMat);
  tTorso.position.set(0, 1.56, 0);
  tTorso.castShadow = true;
  teacher.add(tTorso);

  // Teacher ID Lanyard badge on chest
  const idCard = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.15, 0.02), new THREE.MeshStandardMaterial({ color: 0xffffff }));
  idCard.position.set(0.06, 1.56, 0.23);
  teacher.add(idCard);
  const lanyard = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.012, 8, 18, Math.PI), lanyardMat);
  lanyard.rotation.z = Math.PI;
  lanyard.position.set(0.04, 1.8, 0.2);
  teacher.add(lanyard);

  // Draped Blush-Cream Hijab Shawl over Shoulders & Chest
  const shawlDrape = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.48, 22), hijabMat);
  shawlDrape.position.set(0, 1.88, -0.02);
  shawlDrape.castShadow = true;
  teacher.add(shawlDrape);

  // Head with pretty smiling face looking warmly forward (+Z) toward the student & camera!
  const tHeadGroup = new THREE.Group();
  tHeadGroup.position.set(0, 2.22, 0);
  teacher.add(tHeadGroup);

  const tFaceTex = createPrettyTeacherFaceTexture();
  const tHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.245, 28, 24),
    new THREE.MeshStandardMaterial({ map: tFaceTex, roughness: 0.52 })
  );
  // Three.js SphereGeometry u=0.5 sits at +X; rotate -Math.PI/2 around Y so face center faces +Z!
  tHead.rotation.y = -Math.PI / 2;
  tHead.castShadow = true;
  tHeadGroup.add(tHead);

  // Sculpted blush-cream Hijab: back crown + side framing + chin drape (NEVER covers the +Z face!)
  const hijabBack = new THREE.Mesh(
    new THREE.SphereGeometry(0.275, 24, 20),
    hijabMat
  );
  hijabBack.position.set(0, 0.03, -0.085); // offset behind head so full pretty face shows cleanly in front!
  hijabBack.scale.set(1.04, 1.06, 1.02);
  hijabBack.castShadow = true;
  tHeadGroup.add(hijabBack);

  // Soft hijab awning/frame hugging around her cheeks & forehead
  const hijabFrame = new THREE.Mesh(
    new THREE.TorusGeometry(0.23, 0.048, 12, 28),
    hijabMat
  );
  hijabFrame.position.set(0, 0.0, 0.045);
  tHeadGroup.add(hijabFrame);

  // Cute gold brooch pin under chin
  const pearl = new THREE.Mesh(
    new THREE.SphereGeometry(0.03, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xfdc94f, metalness: 0.65, roughness: 0.2 })
  );
  pearl.position.set(0.0, -0.22, 0.17);
  tHeadGroup.add(pearl);

  // Right arm (neatly monitoring the laptop!)
  const tRightArm = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.052, 0.52, 14), bajuMat);
  tRightArm.position.set(-0.26, 1.56, 0.2);
  tRightArm.rotation.x = 1.0;
  tRightArm.castShadow = true;
  teacher.add(tRightArm);

  const tRightHand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), skinMat);
  tRightHand.position.set(-0.26, 1.42, 0.42);
  teacher.add(tRightHand);

  // Left arm (animated cheering/encouraging gesture arm — sleeve & hand share exact local coordinate chain!)
  const tCheerArm = new THREE.Group();
  tCheerArm.position.set(0.25, 1.72, 0.04);
  teacher.add(tCheerArm);

  const tLeftSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.052, 0.48, 14), bajuMat);
  tLeftSleeve.position.set(0, -0.24, 0);
  tLeftSleeve.castShadow = true;
  tCheerArm.add(tLeftSleeve);

  const tLeftHand = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 12), skinMat);
  tLeftHand.position.set(0, -0.5, 0); // securely attached right at the wrist end of sleeve!
  tCheerArm.add(tLeftHand);

  // Floating Mini Feedback Badge above Teacher (shows "Bagus Aina!" or "Try full sweep!")
  const bubbleCanvas = document.createElement('canvas');
  bubbleCanvas.width = 256;
  bubbleCanvas.height = 80;
  const bubbleTex = new THREE.CanvasTexture(bubbleCanvas);
  bubbleTex.colorSpace = THREE.SRGBColorSpace;
  const bubbleSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: bubbleTex, transparent: true, opacity: 0 })
  );
  bubbleSprite.scale.set(1.55, 0.5, 1);
  bubbleSprite.position.set(-0.08, 2.82, -0.55);
  root.add(bubbleSprite);

  return {
    root,
    teacher,
    tHeadGroup,
    tCheerArm,
    screenCanvas,
    screenTex,
    bubbleCanvas,
    bubbleTex,
    bubbleSprite
  };
}

function drawTeacherLaptopScreen(canvas, tex, st, streak, awaitingTeacher) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  ctx.fillStyle = '#0e1932';
  ctx.fillRect(0, 0, w, h);

  // Top Dashboard Bar
  ctx.fillStyle = '#1d3557';
  ctx.fillRect(0, 0, w, 30);
  ctx.fillStyle = '#22b58e';
  ctx.beginPath(); ctx.arc(16, 15, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px "Oswald", sans-serif';
  ctx.fillText('SMARTSIGHT TEACHER UI · LRN-042', 28, 20);

  // Live ML Class Card
  const isC1 = st.mlClass === 'C1';
  ctx.fillStyle = isC1 ? '#1f9a78' : '#d9384a';
  ctx.beginPath(); ctx.roundRect(14, 42, 138, 62, 8); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText('EDGE ML CLASS', 24, 60);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px "Oswald", sans-serif';
  ctx.fillText(st.mlClass + (isC1 ? ' ✓' : ' !'), 24, 92);

  // Live ToF Distance Card
  const useLaser = st.level >= 3;
  const inBand = st.obstacleDistCm >= 40 && st.obstacleDistCm <= 70;
  ctx.fillStyle = '#162442';
  ctx.strokeStyle = !useLaser ? '#475569' : inBand ? '#22b58e' : '#f43f5e';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(164, 42, 142, 62, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText('VL53L0X RANGE', 174, 60);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px "Oswald", sans-serif';
  ctx.fillText(useLaser ? `${st.obstacleDistCm.toFixed(0)} cm` : `LVL ${st.level} OFF`, 174, 92);

  // 5-Consecutive-Success Progress Dots
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText(`5-SUCCESS GATE (${streak}/5):`, 14, 128);

  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i < streak ? '#22b58e' : '#1e293b';
    ctx.beginPath();
    ctx.roundRect(14 + i * 59, 138, 50, 26, 6);
    ctx.fill();
    ctx.fillStyle = i < streak ? '#0e1932' : '#64748b';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(i < streak ? '✓' : String(i + 1), 34 + i * 59, 156);
  }

  // Bottom Status Strip
  ctx.fillStyle = awaitingTeacher ? '#fdc94f' : '#1e293b';
  ctx.fillRect(0, 174, w, 26);
  ctx.fillStyle = awaitingTeacher ? '#0e1932' : '#94a3b8';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText(
    awaitingTeacher ? '★ 5/5 READY — CLICK APPROVE!' : `Firebase Sync: Live · Level ${st.level}`,
    14,
    191
  );

  tex.needsUpdate = true;
}

function drawTeacherSpeechBubble(canvas, tex, text, tone = 'ok') {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = tone === 'ok' ? '#1f9a78' : '#d9384a';
  ctx.beginPath();
  ctx.roundRect(6, 6, canvas.width - 12, canvas.height - 20, 16);
  ctx.fill();

  // Speech pointer triangle
  ctx.beginPath();
  ctx.moveTo(116, canvas.height - 14);
  ctx.lineTo(128, canvas.height - 2);
  ctx.lineTo(140, canvas.height - 14);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px "Roboto Condensed", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, canvas.width / 2, 42);
  tex.needsUpdate = true;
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
      liveDistCm: 105,
      studentWalkX: 0,      // 0 = starting mat (-3.45), up to +2.9 units forward
      walkingAuto: false,
      walkDir: 0,           // +1 forward (W), -1 back (S), 0 idle
      walkPhase: 0,
      streak: 0,
      awaitingTeacher: false,
      buzzTimer: 0,
      teacherCheerTimer: 0,
      bubbleTimer: 0,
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
    // Step 8: Special-Education O&M Classroom Practice Station
    this.arenaRoot = new THREE.Group();
    this.arenaRoot.visible = false;
    this.scene.add(this.arenaRoot);

    // ---- 1. Warm Classroom Timber Floor & Tactile Practice Rug ----
    const woodTex = createWoodFloorTexture();
    const matBase = new THREE.Mesh(
      new THREE.BoxGeometry(10.6, 0.06, 7.2),
      new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.78 })
    );
    matBase.position.set(0.4, 0.0, -0.2);
    matBase.receiveShadow = true;
    this.arenaRoot.add(matBase);

    // Soft pastel mint tactile practice lane mat on the floor
    const laneMat = new THREE.Mesh(
      new THREE.BoxGeometry(7.8, 0.025, 3.3),
      new THREE.MeshStandardMaterial({ color: 0xe6f4ef, roughness: 0.88 })
    );
    laneMat.position.set(0.15, 0.032, 0.45);
    laneMat.receiveShadow = true;
    this.arenaRoot.add(laneMat);

    // Yellow Tactile Guidance Paving Strip (authentic O&M orientation floor tiles!)
    const tactileMat = new THREE.MeshStandardMaterial({ color: 0xfdc94f, roughness: 0.6 });
    const tactileBase = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.028, 0.32), tactileMat);
    tactileBase.position.set(-0.2, 0.036, 0.45);
    this.arenaRoot.add(tactileBase);
    for (let i = 0; i < 18; i++) {
      const bump = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 10), tactileMat);
      bump.position.set(-3.1 + i * 0.34, 0.052, 0.45);
      this.arenaRoot.add(bump);
    }

    // ---- 2. Special-Education Classroom Walls, Whiteboard, Window & Decor ----
    const wallCreamMat = new THREE.MeshStandardMaterial({ color: 0xfdf8ee, roughness: 0.85 });
    const wainscotMat = new THREE.MeshStandardMaterial({ color: 0xd4ece3, roughness: 0.75 }); // soft sage-mint lower wall
    const trimWoodMat = new THREE.MeshStandardMaterial({ color: 0xd6b485, roughness: 0.6 });

    // Back Classroom Wall (z = -3.72)
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(10.8, 3.6, 0.16), wallCreamMat);
    backWall.position.set(0.4, 1.8, -3.72);
    backWall.receiveShadow = true;
    this.arenaRoot.add(backWall);

    const backWainscot = new THREE.Mesh(new THREE.BoxGeometry(10.76, 1.15, 0.18), wainscotMat);
    backWainscot.position.set(0.4, 0.58, -3.7);
    this.arenaRoot.add(backWainscot);

    const backRail = new THREE.Mesh(new THREE.BoxGeometry(10.78, 0.08, 0.22), trimWoodMat);
    backRail.position.set(0.4, 1.17, -3.69);
    this.arenaRoot.add(backRail);

    // Right Classroom Wall (x = 5.72)
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.6, 7.36), wallCreamMat);
    rightWall.position.set(5.72, 1.8, -0.12);
    rightWall.receiveShadow = true;
    this.arenaRoot.add(rightWall);

    const rightWainscot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.15, 7.32), wainscotMat);
    rightWainscot.position.set(5.7, 0.58, -0.12);
    this.arenaRoot.add(rightWainscot);

    const rightRail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 7.34), trimWoodMat);
    rightRail.position.set(5.69, 1.17, -0.12);
    this.arenaRoot.add(rightRail);

    // Special-Ed O&M Whiteboard on Back Wall
    const wbFrame = new THREE.Mesh(new THREE.BoxGeometry(3.9, 2.02, 0.08), trimWoodMat);
    wbFrame.position.set(-0.9, 2.32, -3.6);
    wbFrame.castShadow = true;
    this.arenaRoot.add(wbFrame);

    const wbCanvas = new THREE.Mesh(
      new THREE.PlaneGeometry(3.72, 1.84),
      new THREE.MeshBasicMaterial({ map: createClassroomWhiteboardTexture() })
    );
    wbCanvas.position.set(-0.9, 2.32, -3.55);
    this.arenaRoot.add(wbCanvas);

    // Cute Classroom Pennant Bunting Garland hanging above whiteboard!
    const buntingColors = [0xf472b6, 0xfdc94f, 0x38bdf8, 0x34d399, 0xa78bfa];
    for (let i = 0; i < 11; i++) {
      const bx = -4.2 + i * 0.92;
      const by = 3.44 - Math.sin((i / 10) * Math.PI) * 0.22;
      const flag = new THREE.Mesh(
        new THREE.ConeGeometry(0.17, 0.26, 3),
        new THREE.MeshStandardMaterial({ color: buntingColors[i % buntingColors.length], roughness: 0.6 })
      );
      flag.rotation.z = Math.PI;
      flag.position.set(bx, by, -3.56);
      this.arenaRoot.add(flag);
    }

    // Sunny Classroom Window on Back-Right Wall
    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.75, 0.09), trimWoodMat);
    winFrame.position.set(3.2, 2.38, -3.6);
    this.arenaRoot.add(winFrame);

    const skyPane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.94, 1.54),
      new THREE.MeshBasicMaterial({ color: 0xbfe7ff })
    );
    skyPane.position.set(3.2, 2.38, -3.545);
    this.arenaRoot.add(skyPane);

    // Window Mullions (Cross bars)
    const mulV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.58, 0.05), trimWoodMat);
    mulV.position.set(3.2, 2.38, -3.54);
    this.arenaRoot.add(mulV);
    const mulH = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.06, 0.05), trimWoodMat);
    mulH.position.set(3.2, 2.38, -3.54);
    this.arenaRoot.add(mulH);

    // Cute Tactile Rainbow Poster on Right Wall
    const posterMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.4, 1.75),
      new THREE.MeshBasicMaterial({ map: createSensoryPosterTexture() })
    );
    posterMesh.rotation.y = -Math.PI / 2;
    posterMesh.position.set(5.6, 2.3, -1.2);
    this.arenaRoot.add(posterMesh);

    // Low Sensory Toy Cubby Shelf along Back-Right Wall + Potted Classroom Plant!
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.85, 0.56), trimWoodMat);
    shelf.position.set(3.35, 0.45, -3.28);
    shelf.castShadow = true;
    this.arenaRoot.add(shelf);

    [0xf472b6, 0xfdc94f, 0x38bdf8].forEach((binCol, bi) => {
      const bin = new THREE.Mesh(
        new THREE.BoxGeometry(0.56, 0.45, 0.46),
        new THREE.MeshStandardMaterial({ color: binCol, roughness: 0.6 })
      );
      bin.position.set(2.65 + bi * 0.7, 0.38, -3.22);
      this.arenaRoot.add(bin);
    });

    // Potted Leafy Plant in the corner
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.18, 0.36, 16),
      new THREE.MeshStandardMaterial({ color: 0xe07a5f, roughness: 0.75 })
    );
    pot.position.set(5.05, 0.21, -3.1);
    pot.castShadow = true;
    this.arenaRoot.add(pot);

    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x1f9a78, roughness: 0.65 });
    [[0, 0.55, 0, 0.28], [-0.14, 0.48, 0.1, 0.2], [0.15, 0.5, -0.08, 0.22]].forEach(([fx, fy, fz, fr]) => {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(fr, 14, 12), foliageMat);
      leaf.position.set(5.05 + fx, fy, -3.1 + fz);
      leaf.castShadow = true;
      this.arenaRoot.add(leaf);
    });

    // ---- 3. Target Distance Band & Sweep Arc Fan on Floor ----
    // Fixed obstacle sits near the right end of the practice mat (x = 3.15).
    // Aina starts at x = -3.45 (cane tip ≈ -0.60, ~105 cm from obstacle) and walks forward along the yellow tactile strip!
    this.arenaUnitsPerCm = 0.036;
    this.arenaObstacleX = 3.2;

    const bandWidth = (70 - 40) * this.arenaUnitsPerCm; // 30 cm zone in front of obstacle
    const bandCenterX = this.arenaObstacleX - 55 * this.arenaUnitsPerCm;
    this.targetBandMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(bandWidth, 3.0),
      new THREE.MeshBasicMaterial({ color: 0x1f9a78, transparent: true, opacity: 0.18 })
    );
    this.targetBandMesh.rotation.x = -Math.PI / 2;
    this.targetBandMesh.position.set(bandCenterX, 0.056, 0.45);
    this.arenaRoot.add(this.targetBandMesh);

    this.targetBandOutline = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.PlaneGeometry(bandWidth, 3.0)),
      new THREE.LineBasicMaterial({ color: 0x1f9a78 })
    );
    this.targetBandOutline.rotation.x = -Math.PI / 2;
    this.targetBandOutline.position.set(bandCenterX, 0.06, 0.45);
    this.arenaRoot.add(this.targetBandOutline);

    // ---- 4. CUTE 3D YOUNG GIRL STUDENT ("Aina", Age 5–8) + Walking Mover Group ----
    this.studentMover = new THREE.Group();
    this.studentMover.position.set(-3.45, 0, 0.45);
    this.arenaRoot.add(this.studentMover);

    // Reference Sweep Arc Fan on Floor moves along with Aina!
    const arcShape = new THREE.Shape();
    arcShape.moveTo(0, 0);
    arcShape.absarc(0, 0, 2.75, -Math.PI / 6, Math.PI / 6, false);
    arcShape.closePath();
    const arcMesh = new THREE.Mesh(
      new THREE.ShapeGeometry(arcShape, 32),
      new THREE.MeshBasicMaterial({ color: 0xfdc94f, transparent: true, opacity: 0.2, side: THREE.DoubleSide })
    );
    arcMesh.rotation.x = Math.PI / 2;
    arcMesh.position.set(0.25, 0.055, 0);
    this.studentMover.add(arcMesh);

    this.studentGroup = buildCuteGirlStudent();
    this.studentGroup.position.set(0, 0.04, 0);
    this.studentMover.add(this.studentGroup);

    // Right arm & pivoting SmartSight AI Cane Assembly (moves seamlessly with Aina!)
    this.canePivot = new THREE.Group();
    this.canePivot.position.set(0.35, 1.24, 0.25);
    this.studentMover.add(this.canePivot);

    // Child forearm reaching to the cane handle
    const arm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.048, 0.42, 12),
      new THREE.MeshStandardMaterial({ color: 0xfad2b4, roughness: 0.6 })
    );
    arm.rotation.z = Math.PI / 2;
    arm.position.set(-0.18, 0.06, 0);
    arm.castShadow = true;
    this.canePivot.add(arm);

    const handBall = new THREE.Mesh(
      new THREE.SphereGeometry(0.062, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xfad2b4, roughness: 0.6 })
    );
    handBall.position.set(0.04, 0.02, 0);
    this.canePivot.add(handBall);

    // Angled 3D SmartSight Cane inside the pivot (sloping down to classroom floor)
    this.arenaCaneArm = new THREE.Group();
    this.arenaCaneArm.rotation.z = -0.39;
    this.canePivot.add(this.arenaCaneArm);

    const aCane = buildWhiteCane();
    aCane.scale.setScalar(0.35);
    aCane.position.set(1.48, 0, 0);
    this.arenaCaneArm.add(aCane);

    const aBox = buildUpperEnclosure();
    aBox.scale.setScalar(0.32);
    aBox.position.set(1.08, 0.11, 0);
    this.arenaCaneArm.add(aBox);

    const aEsp = buildEsp32();
    aEsp.scale.setScalar(0.32);
    aEsp.position.set(1.02, 0.08, -0.04);
    this.arenaCaneArm.add(aEsp);

    const aTof = buildVl53l0x();
    aTof.scale.setScalar(0.4);
    aTof.position.set(2.58, 0.1, 0);
    this.arenaCaneArm.add(aTof);

    // Haptic vibration glowing ring around the rubber grip
    this.buzzRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.024, 12, 28),
      new THREE.MeshBasicMaterial({ color: 0xd9384a, transparent: true, opacity: 0.0 })
    );
    this.buzzRing.rotation.y = Math.PI / 2;
    this.buzzRing.position.set(0.14, 0, 0);
    this.arenaCaneArm.add(this.buzzRing);

    // ---- 5. PRETTY SPECIAL-ED TEACHER WITH LIVE DASHBOARD LAPTOP DESK ----
    this.teacherRig = buildPrettyTeacherWithDesk();
    this.teacherRig.root.position.set(-0.35, 0.03, -2.05);
    this.teacherRig.root.rotation.y = -0.18; // warmly angled toward the girl & practice lane!
    this.arenaRoot.add(this.teacherRig.root);

    // Initialize the live teacher laptop texture right away
    drawTeacherLaptopScreen(
      this.teacherRig.screenCanvas,
      this.teacherRig.screenTex,
      this.simState,
      0,
      false
    );

    // ---- 6. Soft Padded Special-Ed Classroom Foam Obstacle Block ----
    this.obstacleBox = new THREE.Group();
    const obsBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 1.15, 1.65),
      new THREE.MeshStandardMaterial({ color: 0xf4a261, roughness: 0.72 }) // bright high-contrast soft foam mat block
    );
    obsBody.position.set(0.525, 0.575, 0);
    obsBody.castShadow = true;
    obsBody.receiveShadow = true;
    this.obstacleBox.add(obsBody);

    // High-contrast top cushion pad (safe soft-play classroom obstacle!)
    const cushionTop = new THREE.Mesh(
      new THREE.BoxGeometry(1.07, 0.12, 1.67),
      new THREE.MeshStandardMaterial({ color: 0xfdc94f, roughness: 0.65 })
    );
    cushionTop.position.set(0.525, 1.16, 0);
    this.obstacleBox.add(cushionTop);

    this.obstacleBox.position.set(this.arenaObstacleX, 0.03, 0.45);
    this.arenaRoot.add(this.obstacleBox);

    // ---- 7. Volumetric VL53L0X Laser Beam Cone + Glowing Hit Dot ----
    const beamGeom = new THREE.ConeGeometry(0.28, 1.0, 24, 1, true);
    beamGeom.translate(0, -0.5, 0);
    beamGeom.rotateZ(Math.PI / 2);
    this.laserBeamMat = new THREE.MeshBasicMaterial({
      color: 0x1f9a78,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    this.laserBeamMesh = new THREE.Mesh(beamGeom, this.laserBeamMat);
    this.arenaRoot.add(this.laserBeamMesh);

    this.laserHitDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0x1f9a78 })
    );
    this.arenaRoot.add(this.laserHitDot);

    // Floating Firebase JSON Packets flying directly from the cane ESP32 to Teacher's Laptop!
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
        // Close-up over teacher's dashboard laptop & looking at the girl!
        this.setCameraTarget([-5.9, 3.6, 4.4], [-0.2, 1.1, -0.4]);
      } else {
        // Cozy classroom 3/4 view framing cute girl, pretty teacher + laptop, whiteboard & obstacle!
        this.setCameraTarget([-1.8, 4.8, 9.4], [-0.2, 1.15, -0.5]);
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

  updateSimConfig({ level, mlClass, obstacleDistCm, streak, awaitingTeacher, walkingAuto, walkDir }) {
    if (level !== undefined) {
      this.simState.level = level;
      if (level <= 2) {
        // Levels 1 & 2 are stationary practice stations!
        this.simState.walkingAuto = false;
        this.simState.studentWalkX = 0;
      }
    }
    if (mlClass !== undefined) this.simState.mlClass = mlClass;
    if (obstacleDistCm !== undefined) {
      this.simState.obstacleDistCm = obstacleDistCm;
      // Reposition Aina cleanly so the VL53L0X sensor sits at the requested distance!
      const targetWalkX = THREE.MathUtils.clamp((108 - obstacleDistCm) * this.arenaUnitsPerCm, 0, 3.05);
      this.simState.studentWalkX = targetWalkX;
      this.simState.liveDistCm = obstacleDistCm;
    }
    if (streak !== undefined) this.simState.streak = streak;
    if (awaitingTeacher !== undefined) this.simState.awaitingTeacher = awaitingTeacher;
    if (walkingAuto !== undefined) this.simState.walkingAuto = walkingAuto;
    if (walkDir !== undefined) this.simState.walkDir = walkDir;

    if (this.teacherRig) {
      drawTeacherLaptopScreen(
        this.teacherRig.screenCanvas,
        this.teacherRig.screenTex,
        this.simState,
        this.simState.streak,
        this.simState.awaitingTeacher
      );
    }
  }

  resetStudentWalk() {
    this.simState.studentWalkX = 0;
    this.simState.walkingAuto = false;
    this.simState.walkDir = 0;
    this.simState.liveDistCm = 108;
    this.simState.obstacleDistCm = 108;
  }

  startAutoWalk() {
    this.simState.studentWalkX = 0;
    this.simState.walkingAuto = true;
    this.simState.walkDir = 0;
    this.simState.liveDistCm = 108;
  }

  triggerTeacherFeedback(passed, customMessage = null) {
    if (!this.teacherRig) return;
    const msg =
      customMessage ||
      (passed ? 'Bagus Aina! ✓' : 'Sweep wider, dear!');
    drawTeacherSpeechBubble(
      this.teacherRig.bubbleCanvas,
      this.teacherRig.bubbleTex,
      msg,
      passed ? 'ok' : 'err'
    );
    this.simState.bubbleTimer = 2.6;
    if (passed) {
      this.simState.teacherCheerTimer = 1.6;
    }
  }

  triggerBuzzVisual(durationFrames = 42) {
    this.simState.buzzTimer = durationFrames;
  }

  spawnFirebasePacket(isSuccess) {
    const startX = (this.studentMover ? this.studentMover.position.x : -3.45) + 1.25;
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.1, 14, 14),
      new THREE.MeshBasicMaterial({ color: isSuccess ? 0x1f9a78 : 0xd9384a })
    );
    ball.position.set(startX, 1.05, 0.65);
    this.wifiPacketsGroup.add(ball);
    this.simState.packets.push({ mesh: ball, startX, t: 0 });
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

    // ---- WALKING LOCOMOTION & REALISTIC IN-STEP LEG ANIMATION ----
    let isMoving = false;
    const walkSpeed = 0.72; // gentle child walking pace (units/sec)
    const maxWalkX = 3.05;  // stops just before bumping into the foam block

    if (st.walkDir !== 0) {
      // Manual W/S walking control works in Level 2, 3, and Final (Level 1 is stationary hold)
      if (st.level >= 2) {
        st.studentWalkX = THREE.MathUtils.clamp(
          st.studentWalkX + st.walkDir * walkSpeed * 1.25 * dt,
          0,
          maxWalkX
        );
        isMoving = true;
      }
    } else if (st.walkingAuto) {
      // Auto-Walk along yellow tactile strip!
      // In Level 3 / Final, Aina walks steadily until reaching the 55 cm target zone (or stops and buzzes if error)
      const stopTargetX = st.level >= 3 ? (108 - 55) * this.arenaUnitsPerCm : 1.85;
      if (st.studentWalkX < stopTargetX) {
        st.studentWalkX = Math.min(stopTargetX, st.studentWalkX + walkSpeed * dt);
        isMoving = true;
      } else {
        st.walkingAuto = false;
        this.callbacks.onAutoWalkArrived?.();
      }
    }

    if (this.studentMover) {
      this.studentMover.position.x = -3.45 + st.studentWalkX;
    }

    // Pivot cane left/right (yaw around Y axis) + slight erratic lift for C4
    const jitter = st.buzzTimer > 0 ? (Math.random() - 0.5) * 0.035 : 0;
    this.canePivot.rotation.y = (-angleDeg * Math.PI) / 180 + jitter;
    this.arenaCaneArm.rotation.z = -0.39 + pitchLift;

    // Realistic child walking gait (legs swing opposite to cane sweep for authentic O&M "in-step" technique!)
    if (this.studentGroup) {
      const { leftLeg, rightLeg, leftArm } = this.studentGroup.userData;
      if (isMoving) {
        st.walkPhase += dt * 6.5;
        const swing = Math.sin(st.walkPhase) * 0.42;
        if (leftLeg) leftLeg.rotation.z = swing;
        if (rightLeg) rightLeg.rotation.z = -swing;
        if (leftArm) leftArm.rotation.z = -swing * 0.6;
        // Cute little bounce on each step!
        this.studentGroup.position.y = 0.04 + Math.abs(Math.sin(st.walkPhase)) * 0.055;
      } else {
        if (leftLeg) leftLeg.rotation.z = THREE.MathUtils.lerp(leftLeg.rotation.z, 0, 0.16);
        if (rightLeg) rightLeg.rotation.z = THREE.MathUtils.lerp(rightLeg.rotation.z, 0, 0.16);
        if (leftArm) leftArm.rotation.z = THREE.MathUtils.lerp(leftArm.rotation.z, 0, 0.16);
        this.studentGroup.position.y = 0.04 + Math.sin(t * 3.0) * 0.014;
      }
    }

    // Teacher gentle monitoring head nod, cheering wave & speech bubble fade!
    if (this.teacherRig) {
      // Teacher gently tracks Aina as she walks forward across the classroom!
      const lookTrack = -0.32 + (st.studentWalkX / maxWalkX) * 0.65;
      this.teacherRig.tHeadGroup.rotation.y = lookTrack + Math.sin(t * 1.4) * 0.08;
      this.teacherRig.tHeadGroup.rotation.x = 0.06 + Math.sin(t * 2.1) * 0.03;

      if (st.teacherCheerTimer > 0) {
        st.teacherCheerTimer = Math.max(0, st.teacherCheerTimer - dt);
        this.teacherRig.tCheerArm.rotation.z = 2.15 + Math.sin(t * 14) * 0.25;
        this.teacherRig.tCheerArm.rotation.x = -0.2;
      } else {
        this.teacherRig.tCheerArm.rotation.z = THREE.MathUtils.lerp(
          this.teacherRig.tCheerArm.rotation.z,
          0.22,
          0.1
        );
        this.teacherRig.tCheerArm.rotation.x = THREE.MathUtils.lerp(
          this.teacherRig.tCheerArm.rotation.x,
          -0.35,
          0.1
        );
      }

      if (st.bubbleTimer > 0) {
        st.bubbleTimer = Math.max(0, st.bubbleTimer - dt);
        this.teacherRig.bubbleSprite.material.opacity = Math.min(1, st.bubbleTimer * 2);
      } else {
        this.teacherRig.bubbleSprite.material.opacity = 0;
      }
    }

    // Update haptic ring visual on cane grip
    if (st.buzzTimer > 0) {
      st.buzzTimer--;
      this.buzzRing.material.opacity = 0.85;
      const pulse = 1 + Math.sin(t * 48) * 0.24;
      this.buzzRing.scale.setScalar(pulse);
    } else {
      this.buzzRing.material.opacity = 0;
    }

    // Compute REAL-TIME VL53L0X optical distance from cane sensor to the fixed classroom foam block!
    const useLaser = st.level >= 3;
    this.obstacleBox.visible = useLaser;
    this.targetBandMesh.visible = useLaser;
    if (this.targetBandOutline) this.targetBandOutline.visible = useLaser;

    const tofWorld = new THREE.Vector3(2.58, 0.1, 0);
    this.arenaCaneArm.localToWorld(tofWorld);
    const rawDistUnits = Math.max(0.35, this.arenaObstacleX - tofWorld.x);
    const liveDistCm = THREE.MathUtils.clamp(Math.round((rawDistUnits / this.arenaUnitsPerCm) * 10) / 10, 15, 130);
    st.liveDistCm = liveDistCm;
    st.obstacleDistCm = liveDistCm;

    // Auto-buzz safety warning if Aina walks TOO CLOSE (< 40 cm) in Level 3/4!
    if (useLaser && liveDistCm < 40 && isMoving && st.buzzTimer <= 0) {
      st.buzzTimer = 18;
    }

    // Update live Teacher Laptop Screen smoothly every ~10 frames while walking
    if (this.teacherRig && isMoving && Math.floor(t * 20) % 3 === 0) {
      drawTeacherLaptopScreen(
        this.teacherRig.screenCanvas,
        this.teacherRig.screenTex,
        st,
        st.streak,
        st.awaitingTeacher
      );
    }

    // Update volumetric VL53L0X laser beam & hit dot!
    const showBeam = useLaser && this.showLaserBeam;
    this.laserBeamMesh.visible = showBeam;
    this.laserHitDot.visible = showBeam;

    if (showBeam) {
      const inBand = liveDistCm >= 40 && liveDistCm <= 70;
      const beamColor = inBand ? 0x1f9a78 : 0xd9384a;
      this.laserBeamMat.color.setHex(beamColor);
      this.laserHitDot.material.color.setHex(beamColor);

      this.laserBeamMesh.position.copy(tofWorld);
      this.laserBeamMesh.scale.set(rawDistUnits, 1, 1);

      this.laserHitDot.position.set(this.arenaObstacleX - 0.02, tofWorld.y, tofWorld.z);
    }

    // Animate flying Firebase JSON packets from ESP32 cane straight into Teacher's Laptop!
    for (let i = st.packets.length - 1; i >= 0; i--) {
      const p = st.packets[i];
      p.t += dt * 1.45;
      p.mesh.position.set(
        THREE.MathUtils.lerp(p.startX ?? -2.1, -0.45, p.t),
        1.05 + Math.sin(p.t * Math.PI) * 1.65 + p.t * 0.45,
        THREE.MathUtils.lerp(0.65, -1.95, p.t)
      );
      if (p.t >= 1) {
        this.wifiPacketsGroup.remove(p.mesh);
        st.packets.splice(i, 1);
      }
    }

    this.callbacks.onArenaTick?.(st);
  }
}
