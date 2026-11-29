const STORE_KEY = 'barricade_settings';

const DEFAULTS = {
  sfx: true,
  sfxVol: 0.8,
  vibrate: true,
  hints: true,
};

class AudioMgr {
  constructor() {
    this.settings = { ...DEFAULTS };
    this._sfx = {};
    try {
      if (typeof wx !== 'undefined' && wx.getStorageSync) {
        const saved = wx.getStorageSync(STORE_KEY);
        if (saved && typeof saved === 'object') Object.assign(this.settings, saved);
      }
    } catch (e) {
      // ignore
    }
  }

  save() {
    try {
      if (typeof wx !== 'undefined' && wx.setStorageSync) {
        wx.setStorageSync(STORE_KEY, this.settings);
      }
    } catch (e) {
      // ignore
    }
  }

  reset() {
    this.settings = { ...DEFAULTS };
    this.save();
  }

  set(patch) {
    Object.assign(this.settings, patch);
    this.save();
  }

  _ctx(name) {
    if (typeof wx === 'undefined' || !wx.createInnerAudioContext) return null;
    if (!this._sfx[name]) {
      const c = wx.createInnerAudioContext();
      c.src = `assets/audio/${name}.wav`;
      if ('obeyMuteSwitch' in c) c.obeyMuteSwitch = false;
      this._sfx[name] = c;
    }
    return this._sfx[name];
  }

  play(name) {
    if (!this.settings.sfx) return;
    const c = this._ctx(name);
    if (!c) return;
    c.volume = this.settings.sfxVol;
    try {
      c.stop();
      c.play();
    } catch (e) {
      // ignore
    }
  }

  startBgm() {
    // 背景音乐已移除，保留空实现兼容旧调用
  }

  vibrate() {
    if (!this.settings.vibrate) return;
    try {
      if (typeof wx !== 'undefined' && wx.vibrateShort) wx.vibrateShort({ type: 'light' });
    } catch (e) {
      // ignore
    }
  }
}

const audio = new AudioMgr();

export default audio;
