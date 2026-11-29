import audio from './audio';

const W = 750;
const H = 1334;

const COLORS = {
  bgTop: '#2E1D12',
  bgBottom: '#1B100B',
  frame: '#8B5E34',
  gold: '#F2C14E',
  goldDark: '#B8860B',
  cream: '#F3E5C3',
  btnText: '#2B1B12',
};

function rgba(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export default class SettingsScene {
  constructor(main) {
    this.main = main;
    this.toast = null;
    this.activeSlider = null;
    this.sliders = {
      sfxVol: { label: '音效音量', y: 412, x1: 210, x2: 640 },
    };
    this.toggles = {
      sfx: { label: '音效', y: 300 },
      vibrate: { label: '振动反馈', y: 500 },
      hints: { label: '落子提示', y: 620 },
      noCross: { label: '禁止十字交叉', y: 740 },
    };
    this.buttons = [
      { id: 'back', x: 147, y: 850, w: 456, h: 96, label: '返回主页' },
      { id: 'reset', x: 147, y: 970, w: 456, h: 96, label: '恢复默认设置' },
    ];
  }

  showToast(text) {
    this.toast = { text, until: Date.now() + 1500 };
  }

  sliderValue(key) {
    return audio.settings[key];
  }

  setSlider(key, x) {
    const s = this.sliders[key];
    const v = Math.max(0, Math.min(1, (x - s.x1) / (s.x2 - s.x1)));
    audio.set({ [key]: Math.round(v * 100) / 100 });
  }

  hitToggle(t, x, y) {
    return x >= 556 && x <= 674 && y >= t.y && y <= t.y + 62;
  }

  onTouch(x, y) {
    for (const key of Object.keys(this.toggles)) {
      if (this.hitToggle(this.toggles[key], x, y)) {
        audio.play('click');
        audio.set({ [key]: !audio.settings[key] });
        return;
      }
    }
    for (const key of Object.keys(this.sliders)) {
      const s = this.sliders[key];
      if (x >= s.x1 - 24 && x <= s.x2 + 24 && y >= s.y - 36 && y <= s.y + 36) {
        this.activeSlider = key;
        this.setSlider(key, x);
        return;
      }
    }
    this.activeSlider = null;
    for (let i = 0; i < this.buttons.length; i += 1) {
      const btn = this.buttons[i];
      if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
        audio.play('click');
        if (btn.id === 'back') {
          this.main.goStart();
        } else {
          audio.reset();
          this.showToast('已恢复默认设置');
        }
        return;
      }
    }
  }

  onTouchMove(x, y) {
    if (this.activeSlider) this.setSlider(this.activeSlider, x);
  }

  draw(ctx) {
    this.drawBackground(ctx);
    this.drawTitle(ctx);
    this.drawRows(ctx);
    this.drawButtons(ctx);
    if (this.toast && Date.now() < this.toast.until) this.drawToast(ctx);
  }

  drawBackground(ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, COLORS.bgTop);
    grad.addColorStop(1, COLORS.bgBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = COLORS.frame;
    ctx.lineWidth = 3;
    this.roundRect(ctx, 28, 28, W - 56, H - 56, 24);
    ctx.stroke();
    ctx.lineWidth = 1;
    this.roundRect(ctx, 40, 40, W - 80, H - 80, 18);
    ctx.stroke();
  }

  drawTitle(ctx) {
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.gold;
    ctx.font = 'bold 84px sans-serif';
    ctx.fillText('设 置', W / 2, 205);
    ctx.fillStyle = 'rgba(243, 229, 195, 0.7)';
    ctx.font = '26px sans-serif';
    ctx.fillText('音效与操作偏好', W / 2, 258);
    ctx.textAlign = 'left';
  }

  drawRows(ctx) {
    for (const key of Object.keys(this.toggles)) {
      const t = this.toggles[key];
      const on = audio.settings[key];
      ctx.fillStyle = COLORS.cream;
      ctx.font = 'bold 32px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(t.label, 110, t.y + 42);
      this.drawToggle(ctx, t.y, on);
    }
    for (const key of Object.keys(this.sliders)) {
      const s = this.sliders[key];
      const v = this.sliderValue(key);
      ctx.fillStyle = 'rgba(243, 229, 195, 0.55)';
      ctx.font = '22px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`${Math.round(v * 100)}%`, s.x2, s.y - 26);
      this.drawSlider(ctx, s, v);
    }
    ctx.textAlign = 'left';
  }

  drawToggle(ctx, y, on) {
    this.roundRect(ctx, 556, y, 118, 62, 31);
    if (on) {
      const grad = ctx.createLinearGradient(0, y, 0, y + 62);
      grad.addColorStop(0, COLORS.gold);
      grad.addColorStop(1, COLORS.goldDark);
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = 'rgba(243, 229, 195, 0.08)';
    }
    ctx.fill();
    if (!on) {
      ctx.strokeStyle = rgba(COLORS.gold, 0.55);
      ctx.lineWidth = 2;
      this.roundRect(ctx, 556, y, 118, 62, 31);
      ctx.stroke();
    }
    const cx = on ? 643 : 587;
    ctx.fillStyle = on ? COLORS.btnText : 'rgba(243, 229, 195, 0.6)';
    ctx.beginPath();
    ctx.arc(cx, y + 31, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = on ? COLORS.btnText : COLORS.gold;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(on ? '开' : '关', on ? 587 : 643, y + 32);
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
  }

  drawSlider(ctx, s, v) {
    ctx.fillStyle = 'rgba(243, 229, 195, 0.18)';
    this.roundRect(ctx, s.x1, s.y - 5, s.x2 - s.x1, 10, 5);
    ctx.fill();
    const x = s.x1 + (s.x2 - s.x1) * v;
    const grad = ctx.createLinearGradient(s.x1, 0, x, 0);
    grad.addColorStop(0, COLORS.goldDark);
    grad.addColorStop(1, COLORS.gold);
    ctx.fillStyle = grad;
    this.roundRect(ctx, s.x1, s.y - 5, Math.max(10, x - s.x1), 10, 5);
    ctx.fill();
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath();
    ctx.arc(x, s.y, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(27, 16, 11, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, s.y, 22, 0, Math.PI * 2);
    ctx.stroke();
  }

  drawButtons(ctx) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < this.buttons.length; i += 1) {
      const btn = this.buttons[i];
      if (i === 0) {
        const grad = ctx.createLinearGradient(0, btn.y, 0, btn.y + btn.h);
        grad.addColorStop(0, COLORS.gold);
        grad.addColorStop(1, COLORS.goldDark);
        ctx.fillStyle = grad;
      } else {
        ctx.fillStyle = 'rgba(243, 229, 195, 0.08)';
      }
      this.roundRect(ctx, btn.x, btn.y, btn.w, btn.h, btn.h / 2);
      ctx.fill();
      if (i === 1) {
        ctx.strokeStyle = COLORS.gold;
        ctx.lineWidth = 2;
        this.roundRect(ctx, btn.x, btn.y, btn.w, btn.h, btn.h / 2);
        ctx.stroke();
      }
      ctx.fillStyle = i === 0 ? COLORS.btnText : COLORS.gold;
      ctx.font = 'bold 36px sans-serif';
      ctx.fillText(btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 2);
    }
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
  }

  drawToast(ctx) {
    const text = this.toast.text;
    ctx.font = '26px sans-serif';
    const w = 100 + ctx.measureText(text).width;
    const x = (W - w) / 2;
    const y = 770;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.82)';
    this.roundRect(ctx, x, y, w, 64, 32);
    ctx.fill();
    ctx.fillStyle = '#FFD7C2';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, W / 2, y + 33);
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
  }

  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}
