/**
 * CodeBuddy Top-Down Office Engine (pokemon2darena-inspired)
 * Handles canvas rendering, 2D top-down movement & collision,
 * animated robot buddy, random dialogues, minimap, and PC 1/2/3 interactions.
 */
(function (global) {
  'use strict';

  const W = 960;
  const H = 580;

  // Solid obstacle rectangles [x, y, w, h]
  // Desk boxes cover the monitor & label (y: 120..236) so Buddy never overlaps them
  const OBSTACLES = [
    { x: 0,   y: 0,   w: 960, h: 118 }, // Back wall
    { x: 145, y: 120, w: 150, h: 116 }, // PC 1 Desk + Monitor
    { x: 405, y: 120, w: 150, h: 116 }, // PC 2 Desk + Monitor
    { x: 665, y: 120, w: 150, h: 116 }, // PC 3 Desk + Monitor
    { x: 38,  y: 115, w: 46,  h: 48 },  // Top-left plant
    { x: 876, y: 115, w: 46,  h: 48 },  // Top-right plant / Power box
    { x: 38,  y: 495, w: 46,  h: 48 },  // Bottom-left plant
    { x: 815, y: 315, w: 115, h: 52 },  // Lounge sofa top
    { x: 765, y: 378, w: 50,  h: 90 },  // Lounge sofa left
    { x: 838, y: 396, w: 62,  h: 62 },  // Coffee table
  ];

  const POWER_SWITCH = {
    id: 'power_switch',
    label: 'Backup Power Switch',
    shortLabel: 'Fix Power Switch',
    x: 896, y: 142,
    interactX: 860, interactY: 185,
    color: '#ef4444'
  };

  const BACK_ROOM_DOOR = {
    id: 'back_room',
    label: 'Secret Back Room',
    shortLabel: 'Enter Back Room',
    x: 24, y: 298,
    interactX: 54, interactY: 298,
    color: '#fbbf24'
  };

  const USB_PROP = {
    id: 'usb',
    label: 'Missing USB',
    shortLabel: 'Pick up USB',
    x: 869, y: 427,
    interactX: 830, interactY: 427,
    color: '#38bdf8'
  };

  const TV_PROP = {
    id: 'tv',
    label: 'Office TV',
    shortLabel: 'Plug USB into TV',
    x: 932, y: 255,
    interactX: 892, interactY: 255,
    color: '#22d3ee'
  };

  const TOURNAMENT_PROP = {
    id: 'tournament_board',
    label: 'Code Tournament',
    shortLabel: 'Talk to Rival Bot',
    x: 615, y: 122,
    interactX: 615, interactY: 162,
    color: '#fbbf24'
  };

  const COMPUTERS_BY_OFFICE = {
    1: [
      { id: 'pc1', label: 'PC 1: Python Lessons', shortLabel: 'Python Lesson + Quiz', x: 220, y: 205, interactX: 220, interactY: 268, color: '#38bdf8', icon: 'py' },
      { id: 'pc2', label: 'PC 2: Debugging Lab',  shortLabel: 'Debug Python Code',    x: 480, y: 205, interactX: 480, interactY: 268, color: '#22d3ee', icon: 'code' },
      { id: 'pc3', label: 'PC 3: Cyber Event',    shortLabel: 'Random Event!',        x: 740, y: 205, interactX: 740, interactY: 268, color: '#fbbf24', icon: 'trophy' }
    ],
    2: [
      { id: 'pc1', label: 'PC 1: PHP Lessons',    shortLabel: 'PHP Lesson + Quiz',    x: 220, y: 205, interactX: 220, interactY: 268, color: '#a78bfa', icon: 'php' },
      { id: 'pc2', label: 'PC 2: Bug Hunt',       shortLabel: 'Type the Hidden Bug',  x: 480, y: 205, interactX: 480, interactY: 268, color: '#f472b6', icon: 'bug' },
      { id: 'pc3', label: 'PC 3: Power Event',    shortLabel: 'Power Outage Event!',  x: 740, y: 205, interactX: 740, interactY: 268, color: '#fbbf24', icon: 'bolt' }
    ],
    3: [
      { id: 'pc1', label: 'PC 1: C# Lessons',     shortLabel: 'C# Lesson + Quiz',     x: 220, y: 205, interactX: 220, interactY: 268, color: '#c084fc', icon: 'cs' },
      { id: 'pc2', label: 'PC 2: Bug Monster',    shortLabel: 'Fight Boss Monster!',  x: 480, y: 205, interactX: 480, interactY: 268, color: '#ef4444', icon: 'boss' },
      { id: 'pc3', label: 'PC 3: Snake Breakout', shortLabel: 'Stop Python Snake!',   x: 740, y: 205, interactX: 740, interactY: 268, color: '#4ade80', icon: 'snake' }
    ]
  };

  const NPC_ROSTER = [
    { id: 'npc_kai',  name: 'Kai (Dev)',    job: '💻 Coding API',   preferSeat: 0 },
    { id: 'npc_nia',  name: 'Nia (QA)',     job: '🐞 Bug Hunt',     preferSeat: 1 },
    { id: 'npc_rex',  name: 'Rex (Ops)',    job: '⚡ Server Ops',   preferSeat: 2 },
    { id: 'npc_luna', name: 'Luna (UI)',    job: '🎨 UI Design',    preferSeat: -1 },
    { id: 'npc_max',  name: 'Max (Data)',   job: '📊 Data Sync',    preferSeat: -1 }
  ];

  const OFFICE_WAYPOINTS = [
    { x: 140, y: 310 },
    { x: 320, y: 340 },
    { x: 480, y: 380 },
    { x: 640, y: 340 },
    { x: 720, y: 420 },
    { x: 615, y: 185 },
    { x: 240, y: 460 },
    { x: 480, y: 480 }
  ];

  const NPC_LINES = [
    '7 AM sharp! Time to ship clean code!',
    'Grabbing a virtual coffee before standup!',
    'Have you checked PC 2 for bugs today?',
    'Love working in this office!',
    'Beep boop! Compiling my morning tasks...',
    'Hey! Good to see you in the office!'
  ];

  class OfficeGame {
    constructor(options) {
      this.canvas = options.canvas;
      this.ctx = this.canvas.getContext('2d');
      this.minimapCanvas = options.minimapCanvas;
      this.mCtx = this.minimapCanvas.getContext('2d');
      this.onInteractPC = options.onInteractPC;
      this.onDialogue = options.onDialogue;
      this.onClockTick = options.onClockTick || null;
      this.onShiftStart = options.onShiftStart || null;
      this.onClickPlayer = options.onClickPlayer || null;
      this.onNeedsChange = options.onNeedsChange || null;

      this.playerName = options.playerName || 'Buddy';
      this.playerDesign = options.playerDesign || null;
      this.sprites = { loaded: false, anims: {} };
      this.keys = {};
      this.touchDir = { x: 0, y: 0 };
      this.paused = false;
      this.officeId = 1;
      this.powerOutage = false;
      this.usbCollected = false;

      // Office Clock: starts at 6:50 AM (410 mins) so 7:00 AM arrives in ~10s!
      this.clockMinutes = 6 * 60 + 50;
      this.clockSpeed = 1; // 1 in-game minute per real second
      this.shiftStarted = false;
      this._lastClockStr = '';

      this.player = {
        x: 480,
        y: 365,
        r: 18,
        dir: 'down',
        moving: false,
        sprinting: false,
        state: 'idle', // idle | walk | run | happy | hurt | talk | work
        stateTimer: 0,
        frameIdx: 0,
        frameTime: 0
      };

      this.npcs = [];
      this.remotePlayers = new Map(); // id -> { id, name, design, sprites, x, y, targetX, targetY, dir, state, bubble, bubbleTimer, officeId, frameIdx, frameTime }
      this.nearPC = null;
      this.nearRemote = null;
      this.bubbleText = '';
      this.bubbleTimer = 0;
      this.nextRandomTalk = 5.5; // First greeting shortly after entering!
      this.time = 0;
      this.lastTs = 0;

      this._initNPCs();
      this._bindInputs();
    }

    async _initNPCs() {
      this.npcs = [];
      for (let i = 0; i < NPC_ROSTER.length; i++) {
        const cfg = NPC_ROSTER[i];
        const design = global.RobotSprites.randomDesign();
        const sprites = await global.RobotSprites.load(design);
        this.npcs.push({
          id: cfg.id,
          name: cfg.name,
          job: cfg.job,
          preferSeat: cfg.preferSeat,
          sprites,
          active: false,
          x: 480 + (i - 2) * 24,
          y: 560,
          dir: 'up',
          state: 'idle',
          mode: 'outside', // 'outside' | 'to_seat' | 'working' | 'wandering' | 'leaving'
          targetX: 480,
          targetY: 360,
          seatIndex: -1,
          waitTimer: 0,
          enterDelay: i * 0.65,
          frameIdx: 0,
          frameTime: 0,
          bubble: '',
          bubbleTimer: 0
        });
      }
    }

    async setPlayerIdentity(name, design) {
      this.playerName = name || 'Buddy';
      this.playerDesign = design || null;
      this.sprites = await global.RobotSprites.load(this.playerDesign);
    }

    setClockTime(hours, mins) {
      const total = ((hours % 24) * 60) + (mins % 60);
      this.clockMinutes = total;
      if (total < 7 * 60 || total >= 19 * 60) {
        this.shiftStarted = false;
        for (const npc of this.npcs) {
          npc.active = false;
          npc.mode = 'outside';
          npc.seatIndex = -1;
          npc.x = 480;
          npc.y = 560;
        }
      } else {
        this.shiftStarted = false; // trigger immediate 7AM entry on next update
      }
    }

    formatClock() {
      const total = Math.floor(this.clockMinutes) % (24 * 60);
      const h24 = Math.floor(total / 60);
      const m = total % 60;
      const ampm = h24 >= 12 ? 'PM' : 'AM';
      const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
      return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
    }

    async upsertRemotePlayer(data) {
      if (!data || !data.id) return;
      let rp = this.remotePlayers.get(data.id);
      if (!rp) {
        const design = data.design || global.RobotSprites.createFromSeed(data.id + ':' + (data.name || ''));
        const sprites = await global.RobotSprites.load(design);
        rp = {
          id: data.id,
          name: data.name || 'Player',
          design,
          sprites,
          x: data.x ?? 480,
          y: data.y ?? 365,
          targetX: data.x ?? 480,
          targetY: data.y ?? 365,
          dir: data.dir || 'down',
          state: data.state || 'idle',
          officeId: data.officeId || 1,
          bubble: data.bubble || '',
          bubbleTimer: data.bubble ? 3.5 : 0,
          frameIdx: 0,
          frameTime: 0
        };
        this.remotePlayers.set(data.id, rp);
      } else {
        rp.name = data.name || rp.name;
        if (typeof data.x === 'number') rp.targetX = data.x;
        if (typeof data.y === 'number') rp.targetY = data.y;
        if (data.dir) rp.dir = data.dir;
        if (data.state) rp.state = data.state;
        if (data.officeId) rp.officeId = data.officeId;
        if (data.bubble) {
          rp.bubble = data.bubble;
          rp.bubbleTimer = 3.5;
        }
      }
    }

    removeRemotePlayer(id) {
      this.remotePlayers.delete(id);
    }

    async start() {
      this.sprites = await global.RobotSprites.load(this.playerDesign);
      this.lastTs = performance.now();
      const loop = (ts) => {
        const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
        this.lastTs = ts;
        this.update(dt);
        this.render();
        this.renderMinimap();
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }

    setOffice(officeId) {
      this.officeId = (officeId === 2 || officeId === 3) ? officeId : 1;
      this.powerOutage = false;
      this.player.x = 480;
      this.player.y = 365;
    }

    setUsbCollected(val) {
      this.usbCollected = !!val;
    }

    setPowerOutage(active) {
      this.powerOutage = !!active;
    }

    getComputers() {
      return COMPUTERS_BY_OFFICE[this.officeId] || COMPUTERS_BY_OFFICE[1];
    }

    setPaused(val) {
      this.paused = !!val;
      if (val) {
        this.keys = {};
        this.touchDir = { x: 0, y: 0 };
      }
    }

    triggerBuddyState(state, durationSec = 2.0, bubble = '') {
      this.player.state = state;
      this.player.stateTimer = durationSec;
      this.player.frameIdx = 0;
      if (bubble) {
        this.bubbleText = bubble;
        this.bubbleTimer = durationSec + 1.0;
      }
    }

    sayRandom(customText) {
      const list = global.GameData.RANDOM_DIALOGUES;
      const text = customText || list[Math.floor(Math.random() * list.length)];
      this.triggerBuddyState('talk', 2.4, text);
      if (this.onDialogue) {
        this.onDialogue(text, this.getPortraitCanvas());
      }
    }

    getPortraitCanvas() {
      const p = this.sprites.anims.portrait;
      if (p && p.length) return p[0];
      const idle = this.sprites.anims.idle;
      if (idle && idle.length) return idle[0];
      return null;
    }

    _bindInputs() {
      window.addEventListener('keydown', (e) => {
        if (this.paused) return;
        const k = e.key.toLowerCase();
        if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
          e.preventDefault();
        }
        this.keys[k] = true;

        if ((k === 'e' || k === ' ' || k === 'enter') && this.nearPC) {
          this.onInteractPC(this.nearPC.id);
        } else if (k === 'f' && this.nearRemote && this.onClickPlayer) {
          this.onClickPlayer(this.nearRemote);
        } else if (k === 't') {
          this.sayRandom();
        }
      });

      window.addEventListener('keyup', (e) => {
        this.keys[e.key.toLowerCase()] = false;
      });

      // Click directly on a PC on the canvas to walk/interact if close or show hint
      this.canvas.addEventListener('click', (e) => {
        if (this.paused) return;
        const rect = this.canvas.getBoundingClientRect();
        const cx = ((e.clientX - rect.left) / rect.width) * W;
        const cy = ((e.clientY - rect.top) / rect.height) * H;

        if (!this.usbCollected && Math.hypot(cx - USB_PROP.x, cy - USB_PROP.y) < 42) {
          const d = Math.hypot(this.player.x - USB_PROP.interactX, this.player.y - USB_PROP.interactY);
          if (d < 110) this.onInteractPC(USB_PROP.id);
          else this.sayRandom('Walk over to the coffee table to pick up the Missing USB!');
          return;
        }

        if (Math.hypot(cx - TV_PROP.x, cy - TV_PROP.y) < 48) {
          const d = Math.hypot(this.player.x - TV_PROP.interactX, this.player.y - TV_PROP.interactY);
          if (d < 110) this.onInteractPC(TV_PROP.id);
          else this.sayRandom('Walk up to the TV on the right wall!');
          return;
        }

        if (Math.hypot(cx - TOURNAMENT_PROP.x, cy - TOURNAMENT_PROP.y) < 55) {
          const d = Math.hypot(this.player.x - TOURNAMENT_PROP.interactX, this.player.y - TOURNAMENT_PROP.interactY);
          if (d < 115) this.onInteractPC(TOURNAMENT_PROP.id);
          else this.sayRandom('Walk up to the Bulletin Board & Rival Bot to join the Code Tournament!');
          return;
        }

        if (Math.hypot(cx - BACK_ROOM_DOOR.x, cy - BACK_ROOM_DOOR.y) < 55) {
          const dist = Math.hypot(this.player.x - BACK_ROOM_DOOR.interactX, this.player.y - BACK_ROOM_DOOR.interactY);
          if (dist < 110) {
            this.onInteractPC(BACK_ROOM_DOOR.id);
          } else {
            this.sayRandom('Walk to the Secret Back Room door on the left wall!');
          }
          return;
        }

        if (this.officeId === 2 && Math.hypot(cx - POWER_SWITCH.x, cy - POWER_SWITCH.y) < 55) {
          const dist = Math.hypot(this.player.x - POWER_SWITCH.interactX, this.player.y - POWER_SWITCH.interactY);
          if (dist < 115) {
            this.onInteractPC(POWER_SWITCH.id);
          } else {
            this.sayRandom('Walk to the Backup Power Switch in the top-right corner!');
          }
          return;
        }

        for (const pc of this.getComputers()) {
          if (Math.abs(cx - pc.x) < 75 && Math.abs(cy - pc.y) < 65) {
            const dist = Math.hypot(this.player.x - pc.interactX, this.player.y - pc.interactY);
            if (dist < 115) {
              this.onInteractPC(pc.id);
            } else {
              this.sayRandom(`Walk up to ${pc.label} and press E (or click it again) to use it!`);
            }
            return;
          }
        }

        // Clicking another online player opens Sims-4 social interaction menu!
        for (const rp of this.remotePlayers.values()) {
          if (rp.officeId !== this.officeId) continue;
          if (Math.hypot(cx - rp.x, cy - rp.y) < 38) {
            if (this.onClickPlayer) this.onClickPlayer(rp);
            return;
          }
        }

        // Clicking an NPC employee makes them greet you!
        for (const npc of this.npcs) {
          if (!npc.active) continue;
          if (Math.hypot(cx - npc.x, cy - npc.y) < 36) {
            npc.bubble = NPC_LINES[Math.floor(Math.random() * NPC_LINES.length)];
            npc.bubbleTimer = 3.2;
            if (this.onDialogue) {
              const p = npc.sprites && npc.sprites.anims && npc.sprites.anims.portrait ? npc.sprites.anims.portrait[0] : null;
              this.onDialogue(`${npc.name}: "${npc.bubble}"`, p);
            }
            return;
          }
        }

        // Clicking Buddy makes him talk!
        if (Math.hypot(cx - this.player.x, cy - this.player.y) < 42) {
          this.sayRandom();
        }
      });
    }

    setTouchDirection(dx, dy) {
      this.touchDir.x = dx;
      this.touchDir.y = dy;
    }

    update(dt) {
      this.time += dt;

      this._updateClock(dt);
      this._updateNPCs(dt);
      this._updateRemotePlayers(dt);

      if (this.bubbleTimer > 0) {
        this.bubbleTimer -= dt;
        if (this.bubbleTimer <= 0) this.bubbleText = '';
      }

      if (this.player.stateTimer > 0) {
        this.player.stateTimer -= dt;
        if (this.player.stateTimer <= 0) {
          this.player.state = 'idle';
        }
      }

      // Autonomous random dialogue when exploring
      if (!this.paused) {
        this.nextRandomTalk -= dt;
        if (this.nextRandomTalk <= 0) {
          this.nextRandomTalk = 15 + Math.random() * 10;
          this.sayRandom();
        }
      }

      if (this.paused) {
        this.player.frameTime += dt;
        if (this.player.frameTime > 0.18) {
          this.player.frameTime = 0;
          this.player.frameIdx++;
        }
        return;
      }

      // Movement vector
      let vx = this.touchDir.x;
      let vy = this.touchDir.y;
      if (this.keys['w'] || this.keys['arrowup']) vy -= 1;
      if (this.keys['s'] || this.keys['arrowdown']) vy += 1;
      if (this.keys['a'] || this.keys['arrowleft']) vx -= 1;
      if (this.keys['d'] || this.keys['arrowright']) vx += 1;

      const mag = Math.hypot(vx, vy);
      this.player.moving = mag > 0.01;
      this.player.sprinting = !!(this.keys['shift']);

      if (this.player.moving) {
        vx /= mag;
        vy /= mag;
        if (Math.abs(vx) > Math.abs(vy)) {
          this.player.dir = vx < 0 ? 'left' : 'right';
        } else {
          this.player.dir = vy < 0 ? 'up' : 'down';
        }

        const speed = this.player.sprinting ? 275 : 185;
        this._moveWithCollision(vx * speed * dt, vy * speed * dt);

        if (this.player.stateTimer <= 0) {
          this.player.state = this.player.sprinting ? 'run' : 'walk';
        }
      } else if (this.player.stateTimer <= 0) {
        this.player.state = 'idle';
      }

      // Advance animation frames
      const fps = this.player.state === 'run' ? 11 : this.player.state === 'walk' ? 8 : 5;
      this.player.frameTime += dt;
      if (this.player.frameTime >= 1 / fps) {
        this.player.frameTime = 0;
        this.player.frameIdx++;
      }

      // Check proximity to PCs (and Backup Power Switch in Office 2)
      let closest = null;
      let bestDist = 96;
      for (const pc of this.getComputers()) {
        const d = Math.hypot(this.player.x - pc.interactX, this.player.y - pc.interactY);
        if (d < bestDist) {
          bestDist = d;
          closest = pc;
        }
      }
      if (this.officeId === 2) {
        const dSwitch = Math.hypot(this.player.x - POWER_SWITCH.interactX, this.player.y - POWER_SWITCH.interactY);
        if (dSwitch < 92) {
          closest = POWER_SWITCH;
        }
      }
      const dDoor = Math.hypot(this.player.x - BACK_ROOM_DOOR.interactX, this.player.y - BACK_ROOM_DOOR.interactY);
      if (dDoor < 78) closest = BACK_ROOM_DOOR;

      if (!this.usbCollected && Math.hypot(this.player.x - USB_PROP.interactX, this.player.y - USB_PROP.interactY) < 75) {
        closest = USB_PROP;
      }
      if (Math.hypot(this.player.x - TV_PROP.interactX, this.player.y - TV_PROP.interactY) < 75) {
        closest = TV_PROP;
      }
      if (Math.hypot(this.player.x - TOURNAMENT_PROP.interactX, this.player.y - TOURNAMENT_PROP.interactY) < 82) {
        closest = TOURNAMENT_PROP;
      }
      this.nearPC = closest;

      // Check proximity to another online player for Sims-4 [F] Interact
      let closestRemote = null;
      let bestRemoteDist = 85;
      for (const rp of this.remotePlayers.values()) {
        if (rp.officeId !== this.officeId) continue;
        const d = Math.hypot(this.player.x - rp.x, this.player.y - rp.y);
        if (d < bestRemoteDist) {
          bestRemoteDist = d;
          closestRemote = rp;
        }
      }
      this.nearRemote = closestRemote;
    }

    _updateClock(dt) {
      this.clockMinutes = (this.clockMinutes + dt * this.clockSpeed) % (24 * 60);
      const clockStr = this.formatClock();
      const hour = Math.floor(this.clockMinutes / 60);
      const minute = Math.floor(this.clockMinutes % 60);

      // Exact 7:00 AM shift start!
      if (!this.shiftStarted && hour >= 7 && hour < 19) {
        this.shiftStarted = true;
        this._startMorningShift();
        if (this.onShiftStart) this.onShiftStart(clockStr);
      } else if (this.shiftStarted && (hour >= 19 || hour < 7)) {
        this.shiftStarted = false;
        for (const npc of this.npcs) {
          npc.mode = 'leaving';
          npc.targetX = 480;
          npc.targetY = 568;
          npc.seatIndex = -1;
        }
      }

      if (clockStr !== this._lastClockStr) {
        this._lastClockStr = clockStr;
        if (this.onClockTick) this.onClockTick(clockStr, hour, minute, this.shiftStarted);
      }
    }

    _startMorningShift() {
      const pcs = this.getComputers();
      for (let i = 0; i < this.npcs.length; i++) {
        const npc = this.npcs[i];
        npc.active = true;
        npc.x = 450 + i * 16;
        npc.y = 560;
        npc.enterDelay = i * 0.55;
        npc.bubble = i === 0 ? '🕖 7:00 AM! Shift time!' : '';
        npc.bubbleTimer = i === 0 ? 3.5 : 0;

        if (npc.preferSeat >= 0 && pcs[npc.preferSeat]) {
          npc.seatIndex = npc.preferSeat;
          npc.mode = 'to_seat';
          npc.targetX = pcs[npc.preferSeat].x;
          npc.targetY = pcs[npc.preferSeat].y + 34;
        } else {
          npc.seatIndex = -1;
          npc.mode = 'wandering';
          const wp = OFFICE_WAYPOINTS[Math.floor(Math.random() * OFFICE_WAYPOINTS.length)];
          npc.targetX = wp.x;
          npc.targetY = wp.y;
        }
      }
    }

    _updateNPCs(dt) {
      const pcs = this.getComputers();
      for (const npc of this.npcs) {
        if (!npc.active) continue;
        if (npc.enterDelay > 0) {
          npc.enterDelay -= dt;
          continue;
        }
        if (npc.bubbleTimer > 0) {
          npc.bubbleTimer -= dt;
          if (npc.bubbleTimer <= 0) npc.bubble = '';
        }

        npc.frameTime += dt;
        const fps = npc.state === 'walk' ? 7 : 4;
        if (npc.frameTime >= 1 / fps) {
          npc.frameTime = 0;
          npc.frameIdx++;
        }

        if (npc.mode === 'working') {
          npc.dir = 'up';
          npc.state = 'work';
          npc.waitTimer -= dt;
          if (npc.waitTimer <= 0) {
            // Take a break and walk around!
            npc.mode = 'wandering';
            npc.seatIndex = -1;
            const wp = OFFICE_WAYPOINTS[Math.floor(Math.random() * OFFICE_WAYPOINTS.length)];
            npc.targetX = wp.x;
            npc.targetY = wp.y;
            npc.bubble = 'Stretching my circuits!';
            npc.bubbleTimer = 2.5;
          }
          continue;
        }

        if (npc.mode === 'paused_wander') {
          npc.state = 'idle';
          npc.waitTimer -= dt;
          if (npc.waitTimer <= 0) {
            // Either sit at an unoccupied PC or pick a new waypoint
            const occupied = new Set(this.npcs.filter(n => n.seatIndex >= 0).map(n => n.seatIndex));
            const freeIdx = pcs.findIndex((_, idx) => !occupied.has(idx));
            if (freeIdx >= 0 && Math.random() < 0.55) {
              npc.seatIndex = freeIdx;
              npc.mode = 'to_seat';
              npc.targetX = pcs[freeIdx].x;
              npc.targetY = pcs[freeIdx].y + 34;
            } else {
              npc.mode = 'wandering';
              const wp = OFFICE_WAYPOINTS[Math.floor(Math.random() * OFFICE_WAYPOINTS.length)];
              npc.targetX = wp.x;
              npc.targetY = wp.y;
            }
          }
          continue;
        }

        // Move toward targetX, targetY
        const dx = npc.targetX - npc.x;
        const dy = npc.targetY - npc.y;
        const dist = Math.hypot(dx, dy);

        if (dist < 6) {
          if (npc.mode === 'leaving') {
            npc.active = false;
            npc.mode = 'outside';
          } else if (npc.mode === 'to_seat') {
            npc.mode = 'working';
            npc.dir = 'up';
            npc.state = 'work';
            npc.waitTimer = 10 + Math.random() * 12;
            npc.bubble = npc.job;
            npc.bubbleTimer = 3.0;
          } else {
            npc.mode = 'paused_wander';
            npc.state = 'idle';
            npc.dir = 'down';
            npc.waitTimer = 2.5 + Math.random() * 3.5;
            if (Math.random() < 0.35) {
              npc.bubble = NPC_LINES[Math.floor(Math.random() * NPC_LINES.length)];
              npc.bubbleTimer = 3.0;
            }
          }
          continue;
        }

        const speed = 92;
        const vx = (dx / dist) * speed * dt;
        const vy = (dy / dist) * speed * dt;
        if (Math.abs(dx) > Math.abs(dy)) npc.dir = dx < 0 ? 'left' : 'right';
        else npc.dir = dy < 0 ? 'up' : 'down';
        npc.state = 'walk';

        // Slide around obstacles
        const r = 14;
        if (!this._hitsObstacle(npc.x + vx, npc.y, r)) npc.x += vx;
        if (!this._hitsObstacle(npc.x, npc.y + vy, r)) npc.y += vy;
      }
    }

    _updateRemotePlayers(dt) {
      for (const rp of this.remotePlayers.values()) {
        if (rp.bubbleTimer > 0) {
          rp.bubbleTimer -= dt;
          if (rp.bubbleTimer <= 0) rp.bubble = '';
        }
        const dx = rp.targetX - rp.x;
        const dy = rp.targetY - rp.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 1) {
          const factor = Math.min(1, dt * 12);
          rp.x += dx * factor;
          rp.y += dy * factor;
        }
        rp.frameTime += dt;
        const fps = rp.state === 'run' ? 11 : rp.state === 'walk' ? 8 : 5;
        if (rp.frameTime >= 1 / fps) {
          rp.frameTime = 0;
          rp.frameIdx++;
        }
      }
    }

    _moveWithCollision(dx, dy) {
      const r = this.player.r;
      // Axis-separated collision for smooth sliding along desks/walls
      let nx = Math.max(r + 16, Math.min(W - r - 16, this.player.x + dx));
      if (!this._hitsObstacle(nx, this.player.y, r)) {
        this.player.x = nx;
      }

      let ny = Math.max(r + 16, Math.min(H - r - 16, this.player.y + dy));
      if (!this._hitsObstacle(this.player.x, ny, r)) {
        this.player.y = ny;
      }
    }

    _hitsObstacle(x, y, r) {
      for (const o of OBSTACLES) {
        const cx = Math.max(o.x, Math.min(x, o.x + o.w));
        const cy = Math.max(o.y, Math.min(y, o.y + o.h));
        if (Math.hypot(x - cx, y - cy) < r) return true;
      }
      return false;
    }

    render() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, W, H);

      this._drawFloorAndWalls(ctx);
      this._drawLoungeAndPlants(ctx);
      this._drawExtraProps(ctx);
      this._drawComputers(ctx);
      this._drawPowerSwitch(ctx);
      this._drawAllCharacters(ctx);
      this._drawPowerOutageOverlay(ctx);
      this._drawInteractionPrompt(ctx);
    }

    _drawFloorAndWalls(ctx) {
      // Tiled office floor (top-down checkerboard)
      const tile = 40;
      for (let y = 110; y < H; y += tile) {
        for (let x = 0; x < W; x += tile) {
          const even = ((x / tile) + (y / tile)) % 2 === 0;
          if (this.officeId === 2) {
            ctx.fillStyle = even ? '#d8d2f7' : '#cac2f0';
          } else if (this.officeId === 3) {
            ctx.fillStyle = even ? '#e9d5ff' : '#d8b4fe';
          } else {
            ctx.fillStyle = even ? '#cfd8f6' : '#c2ccf0';
          }
          ctx.fillRect(x, y, tile, tile);
          ctx.strokeStyle = 'rgba(130, 145, 195, 0.25)';
          ctx.strokeRect(x, y, tile, tile);
        }
      }

      // Soft wall drop shadow
      const grad = ctx.createLinearGradient(0, 118, 0, 146);
      grad.addColorStop(0, 'rgba(15, 23, 42, 0.28)');
      grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 118, W, 28);

      // Back wall
      ctx.fillStyle = '#33487a';
      ctx.fillRect(0, 0, W, 110);
      ctx.fillStyle = '#24345c';
      ctx.fillRect(0, 106, W, 12);

      // Time-of-day cityscape windows
      const hour = Math.floor(this.clockMinutes / 60);
      const isDawn = hour >= 6 && hour < 8;
      const isDay = hour >= 8 && hour < 17;
      const isSunset = hour >= 17 && hour < 19;
      const skyColor = isDay ? '#38bdf8' : isDawn ? '#fb923c' : isSunset ? '#a855f7' : '#0f172a';
      const bldgColor = isDay ? '#3b82f6' : isDawn ? '#7c2d12' : isSunset ? '#4c1d95' : '#1e3a8a';

      const windows = [95, 285, 605, 795];
      for (const wx of windows) {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(wx - 4, 14, 128, 76);
        ctx.fillStyle = skyColor;
        ctx.fillRect(wx, 18, 120, 68);
        // City skyline silhouette inside window
        ctx.fillStyle = bldgColor;
        ctx.fillRect(wx + 8, 48, 22, 38);
        ctx.fillRect(wx + 34, 34, 28, 52);
        ctx.fillRect(wx + 68, 44, 20, 42);
        ctx.fillRect(wx + 92, 52, 22, 34);
        // Lit windows (brighter at night/dawn)
        ctx.fillStyle = isDay ? '#e0f2fe' : '#fbbf24';
        ctx.fillRect(wx + 14, 54, 4, 4);
        ctx.fillRect(wx + 42, 42, 5, 5);
        ctx.fillRect(wx + 42, 54, 5, 5);
        ctx.fillRect(wx + 74, 50, 4, 4);
        // Window frame divider
        ctx.fillStyle = '#475569';
        ctx.fillRect(wx + 58, 18, 4, 68);
      }

      // Bottom entrance mat where NPCs walk in at 7:00 AM
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(435, H - 18, 90, 16, 4);
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 9px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('ENTRANCE', 480, H - 10);

      // Centered Language Poster on back wall
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(438, 14, 84, 82);
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 3;
      ctx.strokeRect(438, 14, 84, 82);
      ctx.lineWidth = 1;
      if (this.officeId === 2) {
        // PHP Poster
        ctx.fillStyle = '#6d28d9';
        ctx.beginPath();
        ctx.ellipse(480, 55, 32, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 17px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('PHP', 480, 56);
      } else if (this.officeId === 3) {
        // C# Poster
        ctx.fillStyle = '#7e22ce';
        ctx.beginPath();
        ctx.roundRect(450, 26, 60, 58, 12);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 24px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('C#', 480, 56);
      } else {
        // Stylized Python emblem
        ctx.fillStyle = '#2563eb';
        ctx.beginPath();
        ctx.roundRect(458, 28, 28, 24, 6);
        ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.roundRect(474, 46, 28, 24, 6);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.fillRect(464, 34, 4, 4);
        ctx.fillRect(492, 60, 4, 4);
      }

      // Left Office Back Room Door
      ctx.fillStyle = '#78350f';
      ctx.fillRect(0, 255, 18, 86);
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(13, 298, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(20, 266, 26, 64);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
      ctx.beginPath();
      ctx.roundRect(10, 234, 86, 18, 8);
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🚪 Back Room', 53, 246);

      // Hidden 4-digit USB password clues scattered across offices (look closely!)
      ctx.save();
      ctx.font = 'bold 13px monospace';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      if (this.officeId === 1) {
        ctx.fillText('7', 345, 52);   // Clue 1 near window
      } else if (this.officeId === 2) {
        ctx.fillText('3', 899, 112);  // Clue 2 near top-right plant
      } else if (this.officeId === 3) {
        ctx.fillText('4', 665, 52);   // Clue 4 near window
      }
      ctx.restore();
    }

    _drawExtraProps(ctx) {
      // 1. Bulletin Board + Variant Rival NPC Robot (Code Tournament)
      const bx = TOURNAMENT_PROP.x;
      const by = 48;
      ctx.fillStyle = '#78350f';
      ctx.fillRect(bx - 36, by - 26, 72, 52);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(bx - 31, by - 21, 62, 42);
      // Pinned flyers
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(bx - 24, by - 14, 20, 22);
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(bx + 2, by - 10, 22, 18);

      // Variant Rival NPC Robot standing below bulletin board
      const nx = bx;
      const ny = 122 + Math.sin(this.time * 3) * 1.5;
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(nx - 14, ny - 22, 28, 22, 5);
      ctx.roundRect(nx - 11, ny + 1, 22, 18, 4);
      ctx.fill();
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(nx - 10, ny - 18, 20, 14);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(nx - 7, ny - 13, 5, 4);
      ctx.fillRect(nx + 2, ny - 13, 5, 4);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(nx - 7, ny + 5, 14, 8);
      // Label
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.beginPath();
      ctx.roundRect(nx - 52, ny - 44, 104, 16, 8);
      ctx.fill();
      ctx.fillStyle = '#22d3ee';
      ctx.font = 'bold 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🏆 Tournament', nx, ny - 33);

      // 2. Nearby TV on right wall
      const tx = TV_PROP.x;
      const ty = TV_PROP.y;
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(tx - 18, ty - 26, 36, 52, 6);
      ctx.fill();
      ctx.fillStyle = this.usbCollected ? '#22d3ee' : '#1e293b';
      ctx.fillRect(tx - 13, ty - 20, 26, 40);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('📺', tx, ty + 3);

      // 3. Missing USB on the coffee table (until collected)
      if (!this.usbCollected) {
        const ux = USB_PROP.x;
        const uy = USB_PROP.y + Math.sin(this.time * 5) * 2;
        ctx.fillStyle = '#38bdf8';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(ux - 8, uy - 5, 16, 10, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(ux + 7, uy - 3, 5, 6);
      }
    }

    _drawLoungeAndPlants(ctx) {
      // Potted plants
      const plants = [
        [61, 138],
        [899, 138],
        [61, 518]
      ];
      for (const [px, py] of plants) {
        ctx.fillStyle = 'rgba(15,23,42,0.2)';
        ctx.beginPath();
        ctx.ellipse(px, py + 16, 20, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#b45309';
        ctx.fillRect(px - 12, py, 24, 18);
        ctx.fillStyle = '#16a34a';
        ctx.beginPath();
        ctx.arc(px, py - 6, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.arc(px - 6, py - 10, 10, 0, Math.PI * 2);
        ctx.arc(px + 7, py - 8, 9, 0, Math.PI * 2);
        ctx.fill();
      }

      // Blue lounge sofas
      ctx.fillStyle = '#1d4ed8';
      ctx.beginPath();
      ctx.roundRect(815, 315, 115, 50, 10);
      ctx.roundRect(765, 378, 50, 90, 10);
      ctx.fill();
      ctx.fillStyle = '#3b82f6';
      ctx.beginPath();
      ctx.roundRect(822, 326, 100, 32, 6);
      ctx.roundRect(776, 385, 32, 76, 6);
      ctx.fill();

      // Round coffee table
      ctx.fillStyle = 'rgba(15,23,42,0.22)';
      ctx.beginPath();
      ctx.arc(870, 432, 31, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.arc(869, 427, 29, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(869, 427, 22, 0, Math.PI * 2);
      ctx.fill();
      // Small succulent on table
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.arc(869, 427, 9, 0, Math.PI * 2);
      ctx.fill();
    }

    _drawComputers(ctx) {
      for (const pc of this.getComputers()) {
        const dx = pc.x - 75;
        const dy = pc.y - 38;

        // Desk shadow
        ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
        ctx.beginPath();
        ctx.roundRect(dx + 4, dy + 8, 150, 68, 8);
        ctx.fill();

        // Desk top
        ctx.fillStyle = '#d97706';
        ctx.beginPath();
        ctx.roundRect(dx, dy, 150, 62, 8);
        ctx.fill();
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.roundRect(dx + 4, dy + 4, 142, 48, 6);
        ctx.fill();

        // Office chair in front of desk
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(pc.x, dy + 72, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.arc(pc.x, dy + 69, 13, 0, Math.PI * 2);
        ctx.fill();

        // Monitor stand & bezel
        ctx.fillStyle = '#334155';
        ctx.fillRect(pc.x - 10, dy + 18, 20, 12);
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.roundRect(pc.x - 36, dy - 26, 72, 48, 6);
        ctx.fill();

        // Glowing screen (black if power outage!)
        const pulse = 0.85 + 0.15 * Math.sin(this.time * 4);
        if (this.powerOutage) {
          ctx.fillStyle = '#020617';
        } else if (pc.id === 'pc3') {
          ctx.fillStyle = `rgba(245, 158, 11, ${pulse})`;
        } else if (pc.id === 'pc2') {
          ctx.fillStyle = this.officeId === 2 ? `rgba(236, 72, 153, ${pulse})` : `rgba(6, 182, 212, ${pulse})`;
        } else {
          ctx.fillStyle = this.officeId === 2 ? `rgba(124, 58, 237, ${pulse})` : `rgba(37, 99, 235, ${pulse})`;
        }
        ctx.beginPath();
        ctx.roundRect(pc.x - 31, dy - 21, 62, 38, 4);
        ctx.fill();

        // Screen icon
        ctx.fillStyle = this.powerOutage ? '#ef4444' : '#ffffff';
        ctx.font = 'bold 15px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        if (this.powerOutage) {
          ctx.fillText('OFF', pc.x, dy - 2);
        } else if (pc.icon === 'py') {
          ctx.fillText('Py', pc.x, dy - 2);
        } else if (pc.icon === 'php') {
          ctx.fillText('PHP', pc.x, dy - 2);
        } else if (pc.icon === 'cs') {
          ctx.fillText('C#', pc.x, dy - 2);
        } else if (pc.icon === 'code') {
          ctx.fillText('</>', pc.x, dy - 2);
        } else if (pc.icon === 'bug') {
          ctx.fillText('🐞', pc.x, dy - 1);
        } else if (pc.icon === 'boss') {
          ctx.fillText('👾', pc.x, dy - 1);
        } else if (pc.icon === 'snake') {
          ctx.fillText('🐍', pc.x, dy - 1);
        } else if (pc.icon === 'bolt') {
          ctx.fillText('⚡', pc.x, dy - 1);
        } else {
          ctx.fillText('🏆', pc.x, dy - 1);
        }

        // Desk label badge
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.beginPath();
        ctx.roundRect(pc.x - 66, dy - 46, 132, 18, 9);
        ctx.fill();
        ctx.fillStyle = this.powerOutage ? '#ef4444' : pc.color;
        ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.fillText(this.powerOutage ? '⚡ NO POWER' : pc.label, pc.x, dy - 37);
      }
    }

    _drawPowerSwitch(ctx) {
      if (this.officeId !== 2) return;
      const sx = POWER_SWITCH.x;
      const sy = POWER_SWITCH.y;

      // Wall-mounted electrical breaker box in top-right
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(sx - 20, sy - 22, 40, 44, 6);
      ctx.fill();
      ctx.stroke();

      // Status LED
      const blink = Math.sin(this.time * 8) > 0;
      ctx.fillStyle = this.powerOutage ? (blink ? '#ef4444' : '#7f1d1d') : '#22c55e';
      ctx.beginPath();
      ctx.arc(sx, sy - 8, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⚡', sx, sy + 8);
    }

    _drawPowerOutageOverlay(ctx) {
      if (!this.powerOutage) return;
      ctx.save();
      // Dark blackout with flashlight around Buddy
      const grad = ctx.createRadialGradient(
        this.player.x, this.player.y, 45,
        this.player.x, this.player.y, 210
      );
      grad.addColorStop(0, 'rgba(2, 6, 23, 0.05)');
      grad.addColorStop(1, 'rgba(2, 6, 23, 0.86)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Faint red beacon at the top-right Backup Power Switch
      const pulse = 0.35 + 0.3 * Math.sin(this.time * 6);
      const beacon = ctx.createRadialGradient(POWER_SWITCH.x, POWER_SWITCH.y, 4, POWER_SWITCH.x, POWER_SWITCH.y, 55);
      beacon.addColorStop(0, `rgba(239, 68, 68, ${pulse})`);
      beacon.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = beacon;
      ctx.beginPath();
      ctx.arc(POWER_SWITCH.x, POWER_SWITCH.y, 55, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _drawAllCharacters(ctx) {
      const list = [];
      for (const npc of this.npcs) {
        if (!npc.active) continue;
        list.push({
          kind: 'npc',
          x: npc.x,
          y: npc.y,
          dir: npc.dir,
          state: npc.state,
          moving: npc.state === 'walk',
          frameIdx: npc.frameIdx,
          sprites: npc.sprites,
          label: npc.mode === 'working' ? `${npc.name} · ${npc.job}` : npc.name,
          bubble: npc.bubble,
          plumbob: null
        });
      }
      for (const rp of this.remotePlayers.values()) {
        if (rp.officeId !== this.officeId) continue;
        const dist = Math.hypot(rp.targetX - rp.x, rp.targetY - rp.y);
        list.push({
          kind: 'remote',
          x: rp.x,
          y: rp.y,
          dir: rp.dir,
          state: rp.state,
          moving: dist > 2 || rp.state === 'walk' || rp.state === 'run',
          frameIdx: rp.frameIdx,
          sprites: rp.sprites,
          label: rp.name,
          bubble: rp.bubble,
          plumbob: '#38bdf8'
        });
      }
      list.push({
        kind: 'local',
        x: this.player.x,
        y: this.player.y,
        dir: this.player.dir,
        state: this.player.state,
        moving: this.player.moving,
        frameIdx: this.player.frameIdx,
        sprites: this.sprites,
        label: this.playerName,
        bubble: this.bubbleText,
        plumbob: '#22c55e'
      });

      list.sort((a, b) => a.y - b.y);
      for (const ch of list) {
        this._drawCharacter(ctx, ch);
      }
    }

    _drawCharacter(ctx, ch) {
      // Ground shadow
      ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
      ctx.beginPath();
      ctx.ellipse(ch.x, ch.y + 24, 20, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Select animation frame
      const anims = ch.sprites && ch.sprites.anims ? ch.sprites.anims : null;
      let frames = null;
      let flipX = false;

      if (anims) {
        if (ch.state === 'happy') frames = anims.happy;
        else if (ch.state === 'hurt') frames = anims.hurt;
        else if (ch.state === 'talk') frames = anims.talk;
        else if (ch.state === 'work') frames = anims.work || anims.dirUp;
        else if (ch.state === 'run') {
          frames = anims.run;
          if (ch.dir === 'left') flipX = true;
        } else if (ch.state === 'walk') {
          if (ch.dir === 'up') frames = anims.dirUp;
          else if (ch.dir === 'down') frames = anims.walk;
          else if (ch.dir === 'left') frames = anims.dirLeft;
          else frames = anims.dirRight;
        } else {
          frames = anims.idle;
        }
      }

      const scale = ch.kind === 'npc' ? 0.92 : 1.0;
      const bob = ch.moving ? Math.abs(Math.sin(this.time * 12)) * 4 : 0;

      if (frames && frames.length > 0) {
        const frame = frames[ch.frameIdx % frames.length];
        const targetH = 78 * scale;
        const targetW = (frame.width / frame.height) * targetH;

        ctx.save();
        ctx.translate(ch.x, ch.y - bob);
        if (flipX) ctx.scale(-1, 1);
        ctx.drawImage(frame, -targetW / 2, -targetH / 2 - 4, targetW, targetH);
        ctx.restore();
      } else {
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.roundRect(ch.x - 16, ch.y - 22, 32, 32, 6);
        ctx.fill();
      }

      // Username tag above head
      if (ch.label) {
        ctx.save();
        ctx.font = 'bold 11px system-ui, sans-serif';
        const lw = Math.max(46, ctx.measureText(ch.label).width + 14);
        const lx = ch.x - lw / 2;
        const ly = ch.y - 54 * scale - bob;

        ctx.fillStyle = ch.kind === 'local'
          ? 'rgba(15, 23, 42, 0.88)'
          : ch.kind === 'remote'
            ? 'rgba(12, 74, 110, 0.88)'
            : 'rgba(30, 41, 59, 0.80)';
        ctx.strokeStyle = ch.kind === 'local'
          ? '#fbbf24'
          : ch.kind === 'remote'
            ? '#38bdf8'
            : '#64748b';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(lx, ly, lw, 17, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = ch.kind === 'local' ? '#fef08a' : ch.kind === 'remote' ? '#e0f2fe' : '#cbd5e1';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ch.label, ch.x, ly + 8.5);

        // Sims-4 style floating plumbob diamond for players
        if (ch.plumbob) {
          const py = ly - 10 + Math.sin(this.time * 4 + ch.x) * 2;
          ctx.fillStyle = ch.plumbob;
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(ch.x, py - 7);
          ctx.lineTo(ch.x + 5, py);
          ctx.lineTo(ch.x, py + 7);
          ctx.lineTo(ch.x - 5, py);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      // Speech bubble above head if talking
      if (ch.bubble) {
        ctx.save();
        ctx.font = 'bold 12px system-ui, sans-serif';
        const short = ch.bubble.length > 36
          ? ch.bubble.slice(0, 33) + '...'
          : ch.bubble;
        const tw = ctx.measureText(short).width + 20;
        const bx = Math.max(10, Math.min(W - tw - 10, ch.x - tw / 2));
        const by = ch.y - 84;

        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(bx, by, tw, 26, 10);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(short, bx + tw / 2, by + 13);
        ctx.restore();
      }
    }

    _drawInteractionPrompt(ctx) {
      if (this.nearRemote) {
        const rp = this.nearRemote;
        const bob = Math.sin(this.time * 6) * 3;
        const px = rp.x;
        const py = rp.y - 78 + bob;

        ctx.save();
        ctx.fillStyle = '#0c4a6e';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(px - 80, py - 15, 160, 26, 13);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#e0f2fe';
        ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`[F] Play with ${rp.name}`, px, py - 2);
        ctx.restore();
      }

      if (!this.nearPC) return;
      const pc = this.nearPC;
      const bob = Math.sin(this.time * 6) * 3;
      const px = pc.x;
      const py = pc.y - 78 + bob;

      ctx.save();
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(px - 74, py - 15, 148, 28, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`[E] ${pc.shortLabel}`, px, py - 1);
      ctx.restore();
    }

    renderMinimap() {
      const m = this.mCtx;
      const mw = this.minimapCanvas.width;
      const mh = this.minimapCanvas.height;
      const sx = mw / W;
      const sy = mh / H;

      m.clearRect(0, 0, mw, mh);
      m.fillStyle = '#1e293b';
      m.fillRect(0, 0, mw, mh);
      m.fillStyle = '#475569';
      m.fillRect(0, 0, mw, 118 * sy);

      // Draw PCs on minimap
      for (const pc of this.getComputers()) {
        m.fillStyle = this.powerOutage ? '#475569' : pc.color;
        m.fillRect((pc.x - 32) * sx, (pc.y - 18) * sy, 64 * sx, 36 * sy);
      }
      if (this.officeId === 2) {
        m.fillStyle = this.powerOutage ? '#ef4444' : '#22c55e';
        m.fillRect((POWER_SWITCH.x - 16) * sx, (POWER_SWITCH.y - 16) * sy, 32 * sx, 32 * sy);
      }

      // Draw active NPCs on minimap
      for (const npc of this.npcs) {
        if (!npc.active) continue;
        m.fillStyle = '#fbbf24';
        m.beginPath();
        m.arc(npc.x * sx, npc.y * sy, 2.2, 0, Math.PI * 2);
        m.fill();
      }

      // Draw remote players on minimap
      for (const rp of this.remotePlayers.values()) {
        if (rp.officeId !== this.officeId) continue;
        m.fillStyle = '#38bdf8';
        m.beginPath();
        m.arc(rp.x * sx, rp.y * sy, 3.2, 0, Math.PI * 2);
        m.fill();
      }

      // Draw local player dot
      const pulse = 3.5 + Math.sin(this.time * 6) * 1.0;
      m.fillStyle = '#ef4444';
      m.beginPath();
      m.arc(this.player.x * sx, this.player.y * sy, pulse, 0, Math.PI * 2);
      m.fill();
      m.strokeStyle = '#ffffff';
      m.lineWidth = 1.5;
      m.stroke();
    }
  }

  global.OfficeGame = OfficeGame;
})(window);
