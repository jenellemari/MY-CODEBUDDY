/**
 * Robot Sprite Sheet Loader & Slicer
 * Loads /assets/robot-sprites.jpg, slices each animation group into individual
 * frames using column-gap detection, and flood-fills away the navy background
 * from frame borders so dark outlines and eyes stay intact.
 */
(function (global) {
  'use strict';

  const SPRITE_URL = '/assets/robot-sprites.jpg';

  // Normalized [x0, y0, x1, y1] regions matching the uploaded sprite sheet layout
  const REGIONS = {
    portrait:   { box: [0.02, 0.00, 0.28, 0.32], expected: 1 },
    idle:       { box: [0.30, 0.075, 0.99, 0.285], expected: 6 },
    walk:       { box: [0.02, 0.335, 0.48, 0.525], expected: 4 },
    run:        { box: [0.50, 0.335, 0.99, 0.525], expected: 4 },
    jump:       { box: [0.02, 0.575, 0.36, 0.755], expected: 3 },
    happy:      { box: [0.37, 0.575, 0.72, 0.755], expected: 3 },
    hurt:       { box: [0.74, 0.575, 0.99, 0.755], expected: 2 },
    talk:       { box: [0.01, 0.805, 0.36, 0.99], expected: 4 },
    sleep:      { box: [0.37, 0.805, 0.64, 0.99], expected: 2 },
    directions: { box: [0.66, 0.835, 0.99, 0.99], expected: 4 }, // Up, Down, Left, Right
  };

  function isBgColor(r, g, b, bg) {
    const dr = r - bg.r;
    const dg = g - bg.g;
    const db = b - bg.b;
    const distSq = dr * dr + dg * dg + db * db;
    // Match navy background and soft dark-blue drop shadows under feet
    if (distSq < 1500) return true;
    if (r < 48 && g < 58 && b < 105 && b >= r + 6) return true;
    return false;
  }

  function extractFramesFromRegion(srcCtx, imgW, imgH, box, bg) {
    const x0 = Math.max(0, Math.floor(box[0] * imgW));
    const y0 = Math.max(0, Math.floor(box[1] * imgH));
    const x1 = Math.min(imgW, Math.ceil(box[2] * imgW));
    const y1 = Math.min(imgH, Math.ceil(box[3] * imgH));
    const w = x1 - x0;
    const h = y1 - y0;
    if (w <= 0 || h <= 0) return [];

    const imgData = srcCtx.getImageData(x0, y0, w, h);
    const data = imgData.data;

    // Build foreground mask (1 = foreground, 0 = background)
    const fg = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        if (!isBgColor(data[idx], data[idx + 1], data[idx + 2], bg)) {
          fg[y * w + x] = 1;
        }
      }
    }

    // Find horizontal spans (columns with >= 3 foreground pixels)
    const colActive = new Uint8Array(w);
    for (let x = 0; x < w; x++) {
      let count = 0;
      for (let y = 0; y < h; y++) {
        if (fg[y * w + x]) count++;
      }
      if (count >= 3) colActive[x] = 1;
    }

    // Group active columns allowing small 3px gaps (e.g. detached stars/sparkles)
    const spans = [];
    let inSpan = false;
    let startX = 0;
    let gap = 0;
    for (let x = 0; x < w; x++) {
      if (colActive[x]) {
        if (!inSpan) {
          inSpan = true;
          startX = x;
        }
        gap = 0;
      } else if (inSpan) {
        gap++;
        if (gap > 5) {
          const endX = x - gap;
          if (endX - startX >= 10) spans.push([startX, endX]);
          inSpan = false;
        }
      }
    }
    if (inSpan) {
      const endX = w - 1;
      if (endX - startX >= 10) spans.push([startX, endX]);
    }

    // Convert each span into a trimmed, flood-fill-transparent canvas
    const frames = [];
    for (const [sx, ex] of spans) {
      let minY = h, maxY = 0;
      for (let y = 0; y < h; y++) {
        for (let x = sx; x <= ex; x++) {
          if (fg[y * w + x]) {
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxY <= minY) continue;

      const pad = 2;
      const fx0 = Math.max(0, sx - pad);
      const fy0 = Math.max(0, minY - pad);
      const fw = Math.min(w - fx0, (ex - sx + 1) + pad * 2);
      const fh = Math.min(h - fy0, (maxY - minY + 1) + pad * 2);

      const frameCanvas = document.createElement('canvas');
      frameCanvas.width = fw;
      frameCanvas.height = fh;
      const fCtx = frameCanvas.getContext('2d');
      fCtx.drawImage(srcCtx.canvas, x0 + fx0, y0 + fy0, fw, fh, 0, 0, fw, fh);

      // Flood-fill background removal from all 4 edges
      const fImg = fCtx.getImageData(0, 0, fw, fh);
      const fd = fImg.data;
      const visited = new Uint8Array(fw * fh);
      const queue = [];

      const pushIfBg = (px, py) => {
        const p = py * fw + px;
        if (visited[p]) return;
        const i = p * 4;
        if (isBgColor(fd[i], fd[i + 1], fd[i + 2], bg)) {
          visited[p] = 1;
          queue.push(p);
        }
      };

      for (let x = 0; x < fw; x++) {
        pushIfBg(x, 0);
        pushIfBg(x, fh - 1);
      }
      for (let y = 0; y < fh; y++) {
        pushIfBg(0, y);
        pushIfBg(fw - 1, y);
      }

      let head = 0;
      while (head < queue.length) {
        const p = queue[head++];
        fd[p * 4 + 3] = 0; // transparent
        const px = p % fw;
        const py = (p - px) / fw;
        if (px > 0) pushIfBg(px - 1, py);
        if (px < fw - 1) pushIfBg(px + 1, py);
        if (py > 0) pushIfBg(px, py - 1);
        if (py < fh - 1) pushIfBg(px, py + 1);
      }

      fCtx.putImageData(fImg, 0, 0);
      frames.push(frameCanvas);
    }

    return frames;
  }

  function loadRobotSprites() {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = img.width;
        c.height = img.height;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0);

        const corner = ctx.getImageData(4, 4, 1, 1).data;
        const bg = { r: corner[0], g: corner[1], b: corner[2] };

        const anims = {};
        for (const [key, cfg] of Object.entries(REGIONS)) {
          anims[key] = extractFramesFromRegion(ctx, img.width, img.height, cfg.box, bg);
        }

        // Map directional sprites cleanly
        const dirs = anims.directions || [];
        anims.dirUp    = dirs[0] ? [dirs[0]] : anims.idle.slice(0, 1);
        anims.dirDown  = dirs[1] ? [dirs[1]] : anims.idle.slice(0, 1);
        anims.dirLeft  = dirs[2] ? [dirs[2]] : anims.walk.slice(0, 1);
        anims.dirRight = dirs[3] ? [dirs[3]] : anims.walk.slice(0, 1);

        resolve({ loaded: true, anims });
      };
      img.onerror = () => {
        resolve({ loaded: false, anims: {} });
      };
      img.src = SPRITE_URL;
    });
  }

  global.RobotSprites = { load: loadRobotSprites };
})(window);
