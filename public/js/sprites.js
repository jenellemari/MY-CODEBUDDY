/**
 * Blocky Roblox-Style Robot Buddy Sprite Generator
 * Generates crisp, artifact-free, single-character animated frames for:
 * portrait, idle, walk, run, happy, hurt, talk, and 4 directions.
 */
(function (global) {
  'use strict';

  const BODY_PALETTES = [
    { name: 'Classic',  bodyLight: '#f1f5f9', bodyMid: '#cbd5e1', bodyShadow: '#94a3b8' },
    { name: 'Sky',      bodyLight: '#e0f2fe', bodyMid: '#bae6fd', bodyShadow: '#7dd3fc' },
    { name: 'Mint',     bodyLight: '#dcfce7', bodyMid: '#a7f3d0', bodyShadow: '#6ee7b7' },
    { name: 'Lavender', bodyLight: '#ede9fe', bodyMid: '#ddd6fe', bodyShadow: '#c4b5fd' },
    { name: 'Gold',     bodyLight: '#fef3c7', bodyMid: '#fde68a', bodyShadow: '#fcd34d' },
    { name: 'Coral',    bodyLight: '#ffe4e6', bodyMid: '#fecdd3', bodyShadow: '#fda4af' },
    { name: 'Teal',     bodyLight: '#ccfbf1', bodyMid: '#99f6e4', bodyShadow: '#5eead4' },
    { name: 'Peach',    bodyLight: '#ffedd5', bodyMid: '#fed7aa', bodyShadow: '#fdba74' }
  ];

  const COLLAR_COLORS = ['#2563eb', '#7c3aed', '#059669', '#dc2626', '#d97706', '#0891b2', '#db2777', '#4f46e5'];
  const HAND_COLORS = ['#38bdf8', '#22c55e', '#facc15', '#f472b6', '#a78bfa', '#fb923c'];
  const ANTENNA_COLORS = ['#ef4444', '#22c55e', '#38bdf8', '#facc15', '#a855f7', '#ec4899'];
  const EYE_STYLES = ['triangle', 'round', 'visor', 'pixel', 'star'];
  const ACCESSORIES = ['none', 'headphones', 'cap', 'glasses', 'tie', 'hardhat'];

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function createFromSeed(seedStr) {
    const h = hashString(String(seedStr || 'buddy'));
    const pal = BODY_PALETTES[h % BODY_PALETTES.length];
    return {
      palette: pal,
      collarColor: COLLAR_COLORS[(h >>> 3) % COLLAR_COLORS.length],
      handColor: HAND_COLORS[(h >>> 6) % HAND_COLORS.length],
      antennaColor: ANTENNA_COLORS[(h >>> 9) % ANTENNA_COLORS.length],
      eyeStyle: EYE_STYLES[(h >>> 12) % EYE_STYLES.length],
      accessory: ACCESSORIES[(h >>> 15) % ACCESSORIES.length]
    };
  }

  function randomDesign() {
    return createFromSeed(Math.random().toString(36) + Date.now());
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }

  function drawBlockyRobotFrame(opts) {
    const W = 96;
    const H = 104;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');

    const {
      dir = 'down',       // 'down' | 'up' | 'left' | 'right'
      mood = 'normal',    // 'normal' | 'happy' | 'hurt' | 'talk' | 'work'
      legSwing = 0,       // -1..1
      armSwing = 0,       // -1..1
      armsUp = false,
      bob = 0,
      tilt = 0,
      antennaGlow = 1,
      design = null
    } = opts;

    const pal = (design && design.palette) ? design.palette : BODY_PALETTES[0];
    const collarColor = (design && design.collarColor) || '#2563eb';
    const handColor = (design && design.handColor) || '#38bdf8';
    const antennaColor = (design && design.antennaColor) || '#ef4444';
    const eyeStyle = (design && design.eyeStyle) || 'triangle';
    const accessory = (design && design.accessory) || 'none';

    ctx.save();
    ctx.translate(W / 2, H / 2 + 6 + bob);
    if (tilt) ctx.rotate(tilt);

    const outline = '#0f172a';
    const bodyLight = pal.bodyLight;
    const bodyMid = pal.bodyMid;
    const bodyShadow = pal.bodyShadow;

    // --- LEGS (Blocky Roblox-style) ---
    const leftLegY = 20 + legSwing * 4;
    const rightLegY = 20 - legSwing * 4;
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = outline;

    if (dir === 'left' || dir === 'right') {
      // Side profile legs
      ctx.fillStyle = bodyShadow;
      roundRect(ctx, -7 + legSwing * 5, 19, 12, 16, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = bodyMid;
      roundRect(ctx, -5 - legSwing * 5, 20, 12, 16, 4);
      ctx.fill();
      ctx.stroke();
    } else {
      // Left leg
      ctx.fillStyle = bodyMid;
      roundRect(ctx, -14, leftLegY, 11, 15, 4);
      ctx.fill();
      ctx.stroke();
      // Right leg
      roundRect(ctx, 3, rightLegY, 11, 15, 4);
      ctx.fill();
      ctx.stroke();
    }

    // --- ARMS (Blocky articulated) ---
    const drawArm = (ax, ay, ang) => {
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(ang);
      ctx.fillStyle = bodyMid;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.5;
      roundRect(ctx, -5, 0, 10, 18, 4);
      ctx.fill();
      ctx.stroke();
      // Hand block
      ctx.fillStyle = handColor;
      roundRect(ctx, -4, 14, 8, 6, 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    if (dir === 'down' || dir === 'up') {
      const lAng = armsUp ? -2.45 + armSwing * 0.18 : 0.25 + armSwing * 0.45;
      const rAng = armsUp ? 2.45 - armSwing * 0.18 : -0.25 - armSwing * 0.45;
      drawArm(-20, -2, lAng);
      drawArm(20, -2, rAng);
    }

    // --- TORSO (Blocky chest with 3D shading) ---
    ctx.fillStyle = bodyLight;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.8;
    roundRect(ctx, -17, -5, 34, 27, 6);
    ctx.fill();
    ctx.stroke();

    // Right-side 3D bevel shadow
    ctx.fillStyle = bodyShadow;
    roundRect(ctx, 10, -3, 5, 23, 3);
    ctx.fill();

    // Roblox-style collar
    ctx.fillStyle = collarColor;
    roundRect(ctx, -10, -8, 20, 6, 3);
    ctx.fill();
    ctx.stroke();

    // Optional Tie accessory on front
    if (accessory === 'tie' && dir !== 'up') {
      ctx.fillStyle = collarColor;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-3, -2);
      ctx.lineTo(3, -2);
      ctx.lineTo(4, 12);
      ctx.lineTo(0, 17);
      ctx.lineTo(-4, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Chest buttons (only on front/down)
    if (dir !== 'up') {
      const btns = [
        [-10, 1, '#38bdf8'], [-3, 1, '#22c55e'], [4, 1, '#facc15'],
        [-10, 9, '#22c55e'], [-3, 9, '#facc15'], [4, 9, '#38bdf8']
      ];
      for (const [bx, by, col] of btns) {
        ctx.fillStyle = col;
        roundRect(ctx, bx, by, 5, 5, 1.5);
        ctx.fill();
      }
      // Center gold core
      ctx.fillStyle = '#fbbf24';
      roundRect(ctx, -3, 15, 6, 5, 1.5);
      ctx.fill();
    }

    // Side-profile arm (in front of torso)
    if (dir === 'left' || dir === 'right') {
      drawArm(0, 0, armSwing * 0.55);
    }

    // --- ANTENNAS ---
    const drawAntenna = (ax) => {
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ax, -32);
      ctx.lineTo(ax, -40);
      ctx.stroke();

      // Glow
      if (antennaGlow > 0) {
        ctx.fillStyle = `rgba(250, 204, 21, ${0.32 * antennaGlow})`;
        ctx.beginPath();
        ctx.arc(ax, -42, 7.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = mood === 'hurt' ? '#f97316' : antennaColor;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ax, -42, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    };

    if (dir === 'left' || dir === 'right') {
      drawAntenna(0);
    } else {
      drawAntenna(-12);
      drawAntenna(12);
    }

    // --- HEAD (Chunky Blocky Roblox-style) ---
    ctx.fillStyle = bodyLight;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.8;
    roundRect(ctx, -21, -34, 42, 27, 7);
    ctx.fill();
    ctx.stroke();

    // 3D bevel on head
    ctx.fillStyle = bodyMid;
    roundRect(ctx, 13, -32, 6, 23, 3);
    ctx.fill();

    // --- FACE ---
    if (dir === 'up') {
      // Back of head plate
      ctx.fillStyle = bodyShadow;
      roundRect(ctx, -12, -26, 24, 12, 4);
      ctx.fill();
    } else if (dir === 'left' || dir === 'right') {
      const lookX = dir === 'left' ? -11 : 11;
      ctx.fillStyle = outline;
      roundRect(ctx, lookX - 3, -25, 6, 6, 1.5);
      ctx.fill();
    } else {
      // Front face expressions
      ctx.fillStyle = outline;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.4;

      if (mood === 'happy') {
        // Happy ^ ^ eyes
        ctx.beginPath();
        ctx.arc(-9, -22, 4.5, Math.PI, 0);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(9, -22, 4.5, Math.PI, 0);
        ctx.stroke();
        // Big smile
        ctx.beginPath();
        ctx.arc(0, -16, 6, 0.15, Math.PI - 0.15);
        ctx.stroke();
      } else if (mood === 'hurt') {
        // > < hurt eyes
        ctx.beginPath();
        ctx.moveTo(-12, -25); ctx.lineTo(-7, -21); ctx.lineTo(-12, -17);
        ctx.moveTo(12, -25);  ctx.lineTo(7, -21);  ctx.lineTo(12, -17);
        ctx.stroke();
        // Wavy mouth
        ctx.beginPath();
        ctx.arc(0, -12, 4.5, Math.PI + 0.3, -0.3);
        ctx.stroke();
      } else {
        // Front face expressions (varying by eyeStyle while keeping Buddy charm)
        if (eyeStyle === 'visor') {
          ctx.fillStyle = '#0f172a';
          roundRect(ctx, -16, -28, 32, 12, 4);
          ctx.fill();
          ctx.fillStyle = handColor;
          roundRect(ctx, -13, -25, 10, 6, 2);
          roundRect(ctx, 3, -25, 10, 6, 2);
          ctx.fill();
        } else if (eyeStyle === 'round') {
          ctx.fillStyle = outline;
          ctx.beginPath();
          ctx.arc(-9, -22, 4.2, 0, Math.PI * 2);
          ctx.arc(9, -22, 4.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(-10, -23.5, 1.5, 0, Math.PI * 2);
          ctx.arc(8, -23.5, 1.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (eyeStyle === 'pixel') {
          ctx.fillStyle = outline;
          ctx.fillRect(-13, -26, 7, 7);
          ctx.fillRect(6, -26, 7, 7);
          ctx.fillStyle = handColor;
          ctx.fillRect(-11, -24, 3, 3);
          ctx.fillRect(8, -24, 3, 3);
        } else if (eyeStyle === 'star') {
          ctx.fillStyle = collarColor;
          ctx.beginPath();
          ctx.arc(-9, -22, 4.5, 0, Math.PI * 2);
          ctx.arc(9, -22, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(-9, -22, 2, 0, Math.PI * 2);
          ctx.arc(9, -22, 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Signature Triangle & Inverted Triangle eyes!
          ctx.beginPath();
          ctx.moveTo(-9, -26); ctx.lineTo(-14, -18); ctx.lineTo(-4, -18); ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(4, -26); ctx.lineTo(14, -26); ctx.lineTo(9, -18); ctx.closePath();
          ctx.fill();
        }

        // Cute nose dot
        ctx.fillStyle = outline;
        ctx.beginPath();
        ctx.arc(0, -18, 2.3, 0, Math.PI * 2);
        ctx.fill();

        // Glasses accessory
        if (accessory === 'glasses') {
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 2;
          ctx.strokeRect(-15, -27, 12, 9);
          ctx.strokeRect(3, -27, 12, 9);
          ctx.beginPath();
          ctx.moveTo(-3, -23);
          ctx.lineTo(3, -23);
          ctx.stroke();
        }

        // Mouth (open when talking, smile otherwise)
        if (mood === 'talk') {
          ctx.fillStyle = '#1e293b';
          roundRect(ctx, -5, -14, 10, 5, 2.5);
          ctx.fill();
        } else {
          ctx.strokeStyle = outline;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(0, -15, 6, 0.2, Math.PI - 0.2);
          ctx.stroke();
        }
      }
    }

    // --- HEAD ACCESSORIES (Headphones / Cap / Hardhat) ---
    if (accessory === 'headphones') {
      ctx.strokeStyle = collarColor;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, -22, 23, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = collarColor;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2;
      roundRect(ctx, -25, -27, 6, 13, 3);
      ctx.fill();
      ctx.stroke();
      roundRect(ctx, 19, -27, 6, 13, 3);
      ctx.fill();
      ctx.stroke();
    } else if (accessory === 'cap') {
      ctx.fillStyle = collarColor;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.2;
      roundRect(ctx, -22, -39, 44, 10, 4);
      ctx.fill();
      ctx.stroke();
      if (dir !== 'up') {
        roundRect(ctx, -18, -32, 36, 5, 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (accessory === 'hardhat') {
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, -31, 21, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
      roundRect(ctx, -24, -33, 48, 5, 2.5);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
    return c;
  }

  function loadRobotSprites(design) {
    const d = design || null;
    const anims = {
      portrait: [
        drawBlockyRobotFrame({ mood: 'happy', armsUp: true, bob: -1, antennaGlow: 1, design: d }),
        drawBlockyRobotFrame({ mood: 'normal', armsUp: true, bob: 0, antennaGlow: 0.7, design: d })
      ],
      idle: [
        drawBlockyRobotFrame({ mood: 'normal', bob: 0, antennaGlow: 0.6, design: d }),
        drawBlockyRobotFrame({ mood: 'normal', bob: -1.5, antennaGlow: 1.0, design: d }),
        drawBlockyRobotFrame({ mood: 'normal', bob: 0, antennaGlow: 0.6, design: d })
      ],
      walk: [
        drawBlockyRobotFrame({ legSwing: 0.8, armSwing: 0.6, bob: -1, design: d }),
        drawBlockyRobotFrame({ legSwing: 0, armSwing: 0, bob: 0, design: d }),
        drawBlockyRobotFrame({ legSwing: -0.8, armSwing: -0.6, bob: -1, design: d }),
        drawBlockyRobotFrame({ legSwing: 0, armSwing: 0, bob: 0, design: d })
      ],
      run: [
        drawBlockyRobotFrame({ legSwing: 1.2, armSwing: 1.1, bob: -3, tilt: 0.06, design: d }),
        drawBlockyRobotFrame({ legSwing: 0, armSwing: 0, bob: 0, tilt: 0.04, design: d }),
        drawBlockyRobotFrame({ legSwing: -1.2, armSwing: -1.1, bob: -3, tilt: 0.06, design: d }),
        drawBlockyRobotFrame({ legSwing: 0, armSwing: 0, bob: 0, tilt: 0.04, design: d })
      ],
      happy: [
        drawBlockyRobotFrame({ mood: 'happy', armsUp: true, bob: -4, armSwing: 0.6, antennaGlow: 1, design: d }),
        drawBlockyRobotFrame({ mood: 'happy', armsUp: true, bob: 0, armSwing: -0.6, antennaGlow: 0.7, design: d })
      ],
      hurt: [
        drawBlockyRobotFrame({ mood: 'hurt', bob: 2, tilt: -0.08, antennaGlow: 1, design: d }),
        drawBlockyRobotFrame({ mood: 'hurt', bob: 0, tilt: 0.08, antennaGlow: 0.4, design: d })
      ],
      talk: [
        drawBlockyRobotFrame({ mood: 'talk', armSwing: 0.3, bob: -1, design: d }),
        drawBlockyRobotFrame({ mood: 'normal', armSwing: -0.2, bob: 0, design: d })
      ],
      work: [
        drawBlockyRobotFrame({ dir: 'up', armSwing: 0.5, bob: -1, antennaGlow: 1, design: d }),
        drawBlockyRobotFrame({ dir: 'up', armSwing: -0.5, bob: 0, antennaGlow: 0.7, design: d })
      ],
      dirUp: [
        drawBlockyRobotFrame({ dir: 'up', legSwing: 0.7, armSwing: 0.5, bob: -1, design: d }),
        drawBlockyRobotFrame({ dir: 'up', legSwing: -0.7, armSwing: -0.5, bob: -1, design: d })
      ],
      dirDown: [
        drawBlockyRobotFrame({ dir: 'down', legSwing: 0.7, armSwing: 0.5, bob: -1, design: d }),
        drawBlockyRobotFrame({ dir: 'down', legSwing: -0.7, armSwing: -0.5, bob: -1, design: d })
      ],
      dirLeft: [
        drawBlockyRobotFrame({ dir: 'left', legSwing: 0.8, armSwing: 0.7, bob: -1, design: d }),
        drawBlockyRobotFrame({ dir: 'left', legSwing: -0.8, armSwing: -0.7, bob: -1, design: d })
      ],
      dirRight: [
        drawBlockyRobotFrame({ dir: 'right', legSwing: 0.8, armSwing: 0.7, bob: -1, design: d }),
        drawBlockyRobotFrame({ dir: 'right', legSwing: -0.8, armSwing: -0.7, bob: -1, design: d })
      ]
    };

    return Promise.resolve({ loaded: true, anims, design: d });
  }

  global.RobotSprites = {
    load: loadRobotSprites,
    createFromSeed,
    randomDesign,
    BODY_PALETTES,
    EYE_STYLES,
    ACCESSORIES
  };
})(window);
