/**
 * Blocky Roblox-Style Robot Buddy Sprite Generator
 * Generates crisp, artifact-free, single-character animated frames for:
 * portrait, idle, walk, run, happy, hurt, talk, and 4 directions.
 */
(function (global) {
  'use strict';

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
      mood = 'normal',    // 'normal' | 'happy' | 'hurt' | 'talk'
      legSwing = 0,       // -1..1
      armSwing = 0,       // -1..1
      armsUp = false,
      bob = 0,
      tilt = 0,
      antennaGlow = 1
    } = opts;

    ctx.save();
    ctx.translate(W / 2, H / 2 + 6 + bob);
    if (tilt) ctx.rotate(tilt);

    const outline = '#0f172a';
    const bodyLight = '#f1f5f9';
    const bodyMid = '#cbd5e1';
    const bodyShadow = '#94a3b8';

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
      ctx.fillStyle = '#38bdf8';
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

    // Blue Roblox-style collar
    ctx.fillStyle = '#2563eb';
    roundRect(ctx, -10, -8, 20, 6, 3);
    ctx.fill();
    ctx.stroke();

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
        ctx.fillStyle = `rgba(239, 68, 68, ${0.35 * antennaGlow})`;
        ctx.beginPath();
        ctx.arc(ax, -42, 7.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = mood === 'hurt' ? '#f97316' : '#ef4444';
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
        // Signature Triangle & Inverted Triangle eyes + cute nose + smile!
        // Left eye (triangle up)
        ctx.beginPath();
        ctx.moveTo(-9, -26); ctx.lineTo(-14, -18); ctx.lineTo(-4, -18); ctx.closePath();
        ctx.fill();
        // Right eye (triangle down)
        ctx.beginPath();
        ctx.moveTo(4, -26); ctx.lineTo(14, -26); ctx.lineTo(9, -18); ctx.closePath();
        ctx.fill();

        // Cute nose dot
        ctx.beginPath();
        ctx.arc(0, -18, 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Mouth (open when talking, smile otherwise)
        if (mood === 'talk') {
          ctx.fillStyle = '#1e293b';
          roundRect(ctx, -5, -14, 10, 5, 2.5);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, -15, 6, 0.2, Math.PI - 0.2);
          ctx.stroke();
        }
      }
    }

    ctx.restore();
    return c;
  }

  function loadRobotSprites() {
    const anims = {
      portrait: [
        drawBlockyRobotFrame({ mood: 'happy', armsUp: true, bob: -1, antennaGlow: 1 }),
        drawBlockyRobotFrame({ mood: 'normal', armsUp: true, bob: 0, antennaGlow: 0.7 })
      ],
      idle: [
        drawBlockyRobotFrame({ mood: 'normal', bob: 0, antennaGlow: 0.6 }),
        drawBlockyRobotFrame({ mood: 'normal', bob: -1.5, antennaGlow: 1.0 }),
        drawBlockyRobotFrame({ mood: 'normal', bob: 0, antennaGlow: 0.6 })
      ],
      walk: [
        drawBlockyRobotFrame({ legSwing: 0.8, armSwing: 0.6, bob: -1 }),
        drawBlockyRobotFrame({ legSwing: 0, armSwing: 0, bob: 0 }),
        drawBlockyRobotFrame({ legSwing: -0.8, armSwing: -0.6, bob: -1 }),
        drawBlockyRobotFrame({ legSwing: 0, armSwing: 0, bob: 0 })
      ],
      run: [
        drawBlockyRobotFrame({ legSwing: 1.2, armSwing: 1.1, bob: -3, tilt: 0.06 }),
        drawBlockyRobotFrame({ legSwing: 0, armSwing: 0, bob: 0, tilt: 0.04 }),
        drawBlockyRobotFrame({ legSwing: -1.2, armSwing: -1.1, bob: -3, tilt: 0.06 }),
        drawBlockyRobotFrame({ legSwing: 0, armSwing: 0, bob: 0, tilt: 0.04 })
      ],
      happy: [
        drawBlockyRobotFrame({ mood: 'happy', armsUp: true, bob: -4, armSwing: 0.6, antennaGlow: 1 }),
        drawBlockyRobotFrame({ mood: 'happy', armsUp: true, bob: 0, armSwing: -0.6, antennaGlow: 0.7 })
      ],
      hurt: [
        drawBlockyRobotFrame({ mood: 'hurt', bob: 2, tilt: -0.08, antennaGlow: 1 }),
        drawBlockyRobotFrame({ mood: 'hurt', bob: 0, tilt: 0.08, antennaGlow: 0.4 })
      ],
      talk: [
        drawBlockyRobotFrame({ mood: 'talk', armSwing: 0.3, bob: -1 }),
        drawBlockyRobotFrame({ mood: 'normal', armSwing: -0.2, bob: 0 })
      ],
      dirUp: [
        drawBlockyRobotFrame({ dir: 'up', legSwing: 0.7, armSwing: 0.5, bob: -1 }),
        drawBlockyRobotFrame({ dir: 'up', legSwing: -0.7, armSwing: -0.5, bob: -1 })
      ],
      dirDown: [
        drawBlockyRobotFrame({ dir: 'down', legSwing: 0.7, armSwing: 0.5, bob: -1 }),
        drawBlockyRobotFrame({ dir: 'down', legSwing: -0.7, armSwing: -0.5, bob: -1 })
      ],
      dirLeft: [
        drawBlockyRobotFrame({ dir: 'left', legSwing: 0.8, armSwing: 0.7, bob: -1 }),
        drawBlockyRobotFrame({ dir: 'left', legSwing: -0.8, armSwing: -0.7, bob: -1 })
      ],
      dirRight: [
        drawBlockyRobotFrame({ dir: 'right', legSwing: 0.8, armSwing: 0.7, bob: -1 }),
        drawBlockyRobotFrame({ dir: 'right', legSwing: -0.8, armSwing: -0.7, bob: -1 })
      ]
    };

    return Promise.resolve({ loaded: true, anims });
  }

  global.RobotSprites = { load: loadRobotSprites };
})(window);
