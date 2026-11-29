const STORE_KEY = 'barricade_profile';

const cache = {
  profile: null,
  images: {},
  btn: null,
};

function loadStored() {
  if (cache.profile !== null) return cache.profile;
  let saved = null;
  try {
    if (wx.getStorageSync) saved = wx.getStorageSync(STORE_KEY);
  } catch (e) {
    saved = null;
  }
  cache.profile = saved && saved.nickName ? saved : null;
  return cache.profile;
}

const profile = {
  hasProfile() {
    return !!loadStored();
  },

  get() {
    return loadStored();
  },

  save(p) {
    cache.profile = { nickName: p.nickName || '微信用户', avatarUrl: p.avatarUrl || '' };
    try {
      if (wx.setStorageSync) wx.setStorageSync(STORE_KEY, cache.profile);
    } catch (e) {
      // ignore
    }
    return cache.profile;
  },

  requestAuth(screenRect, cb) {
    this.cancelAuth();
    if (!wx.createUserInfoButton) {
      cb(false, '当前环境不支持用户信息授权');
      return;
    }
    let btn = null;
    try {
      btn = wx.createUserInfoButton({
        type: 'text',
        text: '微信授权登录',
        style: {
          left: screenRect.left,
          top: screenRect.top,
          width: screenRect.width,
          height: screenRect.height,
          backgroundColor: '#F2C14E',
          borderRadius: Math.round(screenRect.height / 2),
          color: '#2B1B12',
          textAlign: 'center',
          fontSize: 17,
          lineHeight: screenRect.height,
        },
      });
    } catch (e) {
      if (typeof console !== 'undefined') console.error('createUserInfoButton fail', e);
      cb(false, '创建授权按钮失败');
      return;
    }
    cache.btn = btn;
    btn.onTap((res) => {
      const u = res && res.userInfo;
      if (u && u.nickName) {
        this.save({ nickName: u.nickName, avatarUrl: u.avatarUrl || '' });
        this.cancelAuth();
        cb(true);
      } else {
        const errMsg = (res && res.errMsg) || '';
        if (typeof console !== 'undefined') console.error('auth fail:', errMsg, res);
        let msg = '授权未完成，请再试一次';
        if (errMsg.indexOf('deny') >= 0) {
          msg = '已取消授权，请重新点击并允许';
        } else if (errMsg.indexOf('privacy') >= 0 || errMsg.indexOf('scope') >= 0) {
          msg = '请先在公众平台配置用户隐私保护指引';
        } else if (errMsg) {
          msg = `授权失败：${errMsg.slice(-24)}`;
        }
        cb(false, msg);
      }
    });
  },

  cancelAuth() {
    if (!cache.btn) return;
    try {
      cache.btn.destroy();
    } catch (e) {
      // ignore
    }
    cache.btn = null;
  },

  loadAvatar(url, cb) {
    if (!url) {
      cb(null);
      return;
    }
    const hit = cache.images[url];
    if (hit) {
      cb(hit.ready ? hit.img : null);
      return;
    }
    if (!wx.createImage) {
      cb(null);
      return;
    }
    const img = wx.createImage();
    const entry = { img, ready: false };
    cache.images[url] = entry;
    img.onload = () => {
      entry.ready = true;
      cb(img);
    };
    img.onerror = () => {
      cb(null);
    };
    img.src = url;
  },
};

export default profile;
