(function () {
  const P = window.parent, doc = P.document;
  if (P.__fm_cleanup) { try { P.__fm_cleanup(); } catch (e) {} }

  /* ========== 工具 ========== */
  const NAME = 'Pie•字体管理';
  const KEY = 'fm_zijing_v2';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Math.random().toString(36).slice(2, 9);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const later = (fn, ms) => P.setTimeout(fn, ms);
  /* 空闲时再干活：不抢渲染帧（不支持 requestIdleCallback 的浏览器退化为短延时） */
  const idle = fn => { try { if (P.requestIdleCallback) return P.requestIdleCallback(fn, { timeout: 1500 }); } catch (x) {} return P.setTimeout(fn, 120); };
  const isHex6 = v => /^#[0-9a-f]{6}$/i.test(v || '');
  /* 渐变文字颜色：直接存成 linear-gradient(...) 字符串，放在原来的颜色字段里。
     双色：c1,分界%,c2；三色：c1,分界1%,中间色 峰值%,分界2%,c2；末尾带 GLINE 注释 = 每行渐变（不带 = 整体渐变） */
  const GLINE = '/*line*/';
  const gSplit = s => { const out = []; let n = 0, cur = ''; for (const ch of s) { if (ch === '(') n++; else if (ch === ')') n--; if (ch === ',' && !n) { out.push(cur.trim()); cur = ''; } else cur += ch; } out.push(cur.trim()); return out; };
  /* 分界点：双色返回 [a]，三色返回 [a, b]，并保证顺序和最小间距 */
  const gPos = (three, p1, p2) => { if (!three) return [clamp(Math.round(p1 ?? 50), 5, 95)]; const a = clamp(Math.round(p1 ?? 33), 5, 85); return [a, clamp(Math.round(p2 ?? 67), a + 10, 95)]; };
  const gParse = v => {
    let str = String(v || '').trim(); const line = str.endsWith(GLINE); if (line) str = str.slice(0, -GLINE.length).trim();
    const none = { dir: '', c1: v || '', cm: '', c2: '', p1: null, p2: null, line: false };
    const m = /^linear-gradient\((90|180)deg,(.*)\)$/i.exec(str); if (!m) return none;
    const parts = gSplit(m[2]), isP = x => /^-?[\d.]+%$/.test(x), cols = parts.filter(x => !isP(x)), h = parts.filter(isP).map(parseFloat);
    if (cols.length < 2 || cols.length > 3) return none;
    const three = cols.length === 3;
    return { dir: m[1] === '180' ? 'v' : 'h', c1: cols[0], cm: three ? cols[1].replace(/\s+[\d.]+%$/, '') : '', c2: cols[cols.length - 1], p1: h[0] ?? null, p2: h[1] ?? null, line };
  };
  const gCss = g => {
    const deg = g.dir === 'v' ? 180 : 90, [a, b] = gPos(!!g.cm, g.p1, g.p2);
    if (g.cm) return `linear-gradient(${deg}deg,${g.c1},${a}%,${g.cm} ${(a + b) / 2}%,${b}%,${g.c2})`;
    return `linear-gradient(${deg}deg,${g.c1},${a === 50 ? '' : a + '%,'}${g.c2})`;
  };
  const gBuild = g => gCss(g) + (g.line ? GLINE : '');
  /* 整体渐变：只对横向有区别（竖向渐变按整个段落从上到下） */
  const gWhole = g => g.dir === 'h' && !g.line;
  const gDecls = g => ['color:transparent', `background-image:${gCss(g)}`, '-webkit-background-clip:text', 'background-clip:text', '-webkit-box-decoration-break:clone', 'box-decoration-break:clone'];
  const GD1 = '#000000', GD2 = '#d3d3d3', GD3 = '#808080', MGD3 = '#f0f0f0';
  /* 小剧场「文字颜色自动适应背景」：浅底用深字（d），深底用浅字（l） */
  const THC = { d: '#1f1f1f', l: '#f4f4f4' };
  const gPvO = v => { const g = gParse(v); return `color:${g.dir ? g.c1 : (v || 'inherit')}`; };
  const gPv = v => { const g = gParse(v); return g.dir ? `color:transparent;background-image:${gCss(g)};-webkit-background-clip:text;background-clip:text` : `color:${v || 'inherit'}`; };

  /* ========== SVG 图标 ========== */
  const I = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const APPLE = 'M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701';
  const IC = {
    aa: I('<path d="M2.5 19L8 5.5 13.5 19M4.4 14.6h7.2"/><circle cx="17.8" cy="15.4" r="2.6"/><path d="M20.4 12.6V18"/>'),
    /* 太阳：实心圆 + 长短相间的光芒 */
    sun: I('<circle cx="12" cy="12" r="4.1" fill="currentColor" stroke="none"/><path d="M12 2.6v2.6M12 18.8v2.6M2.6 12h2.6M18.8 12h2.6M17.2 6.8l1.3-1.3M6.8 6.8L5.5 5.5M17.2 17.2l1.3 1.3M6.8 17.2l-1.3 1.3"/>'),
    moon: I('<path d="M20.4 13.6A8.6 8.6 0 1 1 10.4 3.6a6.8 6.8 0 0 0 10 10z"/>'),
    close: I('<path d="M6 6l12 12M18 6L6 18"/>'),
    chevR: I('<path d="M9 6l6 6-6 6"/>'),
    chevD: I('<path d="M6 9l6 6 6-6"/>'),
    chevU: I('<path d="M6 15l6-6 6 6"/>'),
    back: I('<path d="M15 6l-6 6 6 6"/>'),
    search: I('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>'),
    trash: I('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12.5A1.5 1.5 0 0 0 8.5 21h7a1.5 1.5 0 0 0 1.5-1.5L18 7M9 7V4.5h6V7"/>'),
    reset: I('<path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5"/>'),
    rcol: I('<path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5"/><circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none"/>'),
    upload: I('<path d="M12 16V4M7 9l5-5 5 5M4.5 15v3.5A1.5 1.5 0 0 0 6 20h12a1.5 1.5 0 0 0 1.5-1.5V15"/>'),
    ext: I('<path d="M7 17L17 7M8.5 7H17v8.5"/>'),
    type: I('<path d="M4 7V5h16v2M12 5v14M9 19h6"/>'),
    palette: I('<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-.9 2-1.8 0-1.3-1-1.4-1-2.7 0-1 .8-1.5 1.8-1.5H17a4 4 0 0 0 4-4C21 6.7 17 3 12 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>'),
    /* 字体库：三本书脊，最右一本斜靠 */
    lib: I('<path d="M4 4v16M8 6v14M12 4v16M16.2 5.6l3.8 14.4"/>'),
    sliders: I('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
    check: I('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    plus: I('<path d="M12 5v14M5 12h14"/>'),
    eye: I('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    eyeoff: I('<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.7A16.6 16.6 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 4.2-.9M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'),
    edit: I('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>'),
    bin: I('<path d="M4.5 7h15"/><path d="M6.5 7l1 12a1.6 1.6 0 0 0 1.6 1.5h5.8a1.6 1.6 0 0 0 1.6-1.5l1-12"/><path d="M9.5 4.5h5"/>'),
    quill: I('<path d="M20 4c-7 0-12 4-13 11l-2 5 5-2c7-1 10-6 10-14z"/><path d="M9 15l6-6"/>'),
    globe: I('<path d="M4 6h9M8.5 4v2M6 6c.4 3 2.6 5.6 6 7M12 6c-.5 3.6-3.4 6.4-7 7.6"/><path d="M13.5 20l3.8-9 3.7 9M14.9 17h4.8"/>'),
    grip: I('<path d="M19 9L9 19M19 15l-4 4"/>'),
    apple: `<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="${APPLE}"/></svg>`,
    appleO: `<svg viewBox="-1.5 -1.5 27 27" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round" stroke-linecap="round"><path d="${APPLE}"/></svg>`,
  };

  /* ========== 数据 ========== */
  const GROUPS = ['global', 'chat', 'text', 'user', 'char'];
  const GNAME = { global: '全局', chat: '聊天页', text: '正文', user: 'User', char: 'Char' };
  const CITEMS = [['text', '正文'], ['em', '斜体'], ['strong', '粗体'], ['quote', '对话'], ['blockquote', '引用'], ['u', '下划线'], ['del', '删除线'], ['code', '行内代码']];
  const CKEYS = CITEMS.map(c => c[0]);
  const STYLE_ITEMS = CITEMS.filter(c => c[0] !== 'text');
  const STYLE_KEYS = STYLE_ITEMS.map(c => c[0]);
  const newGroup = () => ({ family: '', size: null, lineHeight: null, para: null, ls: null, pad: null, weight: null, bold: false, thin: false, sys: false, sbar: false, numSys: true, sbSize: null, sbWeight: null, sbFamily: '', sbSys: false, sbColor: '', sbScale: null, sbShrink: null, sbBold: false, sbThin: false, bars: false, lang: {} });
  const newFx = () => ({ line: '', lineColor: '', lpos: '', lth: null, loff: null, lbh: null, lpx: null, dsz: '', dpx: null, dgap: null, lround: '', lrad: null, mark: '', markColor: '', grad: '', markColor2: '', markColor3: '', g3: false, gp1: null, gp2: null, gline: false, lgrad: false, lineColor2: '', lineColor3: '', l3: false, lp1: null, lp2: null, lline: false, round: '', rad: null, mh: null, mpx: null, mwrap: false, open: false });
  const newCx = () => ({ family: '', size: null, weight: null, bold: false, thin: false });
  const newFmt = () => ({ on: { user: true, char: true }, user: {}, char: {}, mode: '', indent: null, size: null, lines: null, weight: null, italic: false, color: '', family: '' });
  const newTh = () => ({ family: '', color: '', bg: '', auto: false, size: null, weight: null, sel: '', sys: false });
  const UD = { fs: 13, pw: 330, ph: 520, ballTr: 0, ballSize: 44, ballIconSize: 50, panelTr: 0 };
  const DEFUI = () => ({ bg: 'gray', custom: '#f4f4f5', panel: null, btn: null, pw: null, ph: null, fs: null, fc: '', pf: '', ball: false, ballV: 2, v3: 1, ballHidden: false, ballColor: '', ballFollow: false, ballTr: null, ballSize: null, ballShape: 'circle', ballBorder: true, ballBorderColor: '', ballDot: '', ballDotOff: '', ballDotOn: false, ballDotBorder: true, ballDotBorderColor: '', ballIcon: 'star', ballIconSolid: false, panelTr: null, ballIconSize: null, ballIconColor: '', v5: 1, v6: 1, v7: 1, v8: 1, fold: { builtin: true, mine: false, libMine: false, libBuiltin: true, lang: false, pv: false, pvSaved: false, theme: false, recipe: false, fontList: false, ballShape: true, ballColorSec: true, ballSizeSec: true, ballTrSec: true, ballBorderSec: true, ballDotSec: true, ballIconSec: true, sbSize: true, sbWeight: true } });
  const DEF = () => ({
    enabled: true, tab: 'type', scope: 'global',
    g: Object.fromEntries(GROUPS.map(k => [k, newGroup()])),
    colors: Object.fromEntries(CKEYS.map(k => [k, ''])),
    cx: Object.fromEntries(CKEYS.map(k => [k, newCx()])),
    fonts: [], bfams: {}, bdel: [],
    pv: { lang: 'zh', custom: '', saved: [], pAll: false, src: 'auto', tgt: 'en' },
    ui: DEFUI(), eye: false, live: false, colorFollow: false, cats: [], bind: {}, recipes: [], use: null, sbarSel: '', extSel: '', th: newTh(), fmt: newFmt(), resetProps: '', lastTheme: undefined, fx: Object.fromEntries(STYLE_KEYS.map(k => [k, newFx()])),
  });

  /* 内置字体：ZeoSeven 网络字体（安卓 / 苹果通用），用到或预览时才加载，字体名自动从样式表里读取并缓存 */
  const ZS = [
    [285, '思源宋体'],
    [69, '思源黑体'],
    [256, '汇文明朝体'],
    [309, '京华老宋体'],
    [438, '汇文正楷'],
    [237, '香萃打字机体'],
    [79, '屏显臻宋'],
    [467, '纳米老宋'],
    [292, '霞鹜文楷'],
    [547, '昭源黑体'],
    [710, '台湾圆体'],
    [3, '寒蝉全圆体'],
    [5, '寒蝉正楷体'],
    [7, '朱雀仿宋'],
    [871, '寒蝉活仿宋'],
    [522, '致一宋体'],
    [639, 'YShi-NewHei'],
    [2103, '朝华打字机'],
    [244, '秋水书体'],
    [481, '仓耳舒圆体'],
    [646, '香萃等粗宋'],
    [379, '全字库正宋体'],
    [585, '繁媛明朝'],
    [1, '金字社统方体'],
    [589, '学参明体'],
    [892, '思印宋'],
    [10, '文泉驿点阵宋体'],
    [273, '月星楷'],
    [2173, '宋骨黑体'],
    [427, '原侠正楷'],
    [831, '猫啃网故障宋'],
    [110, '点点像素（方）'],
    [318, '仙人掌明体'],
    [363, '寒蝉无机体'],
    [35, '澹雅明体'],
    [813, '有梦体'],
    [2198, '猫啃网扛重族（宋）'],
    [240, '香萃潮汐宋'],
    [45, '润植家如印奏章楷'],
    [439, '汇文港黑'],
  ];
  const PRE = ZS.map(([n, t]) => ['z' + n, t, '', 'sans-serif']);
  const BI = new Map(PRE.map(p => [p[0], { id: 'bi-' + p[0], key: p[0], kind: 'css', links: ['https://fontsapi.zeoseven.com/' + p[0].slice(1) + '/main/result.css'], styles: [], fams: [] }]));
  const biAlias = e => 'fm-' + e.id;
  const preFam = key => { const e = BI.get(key); return e ? '"' + biAlias(e) + '",sans-serif' : ''; };
  const biFace = (e, t) => isBI(e) ? String(t).replace(/(@font-face\s*\{[^}]*?font-family\s*:\s*)([^;}]+)/gi, (m, a) => a + '"' + biAlias(e) + '"') : t;
  const isBI = e => !!(e && e.key && BI.get(e.key) === e);
  const LKEYS = ['en', 'ja', 'ko', 'de', 'fr', 'es', 'pt', 'it', 'ru', 'el', 'ar', 'he', 'hi', 'th'];
  const PRE_MAP = Object.fromEntries(PRE.map(p => [p[0], p]));
  const OLD_KEYS = ['sys', 'serif', 'mono', 'pingfang', 'song', 'kai', 'hei', 'fang', 'round'];
  const fixVal = v => { const m = /^p:(\d+)$/.exec(v || ''); return m ? 'p:' + (OLD_KEYS[+m[1]] || 'sys') : (v || ''); };

  /* ========== 预览文字（默认：雨季不再来） ========== */
  const LANGS = [['zh', '简体'], ['tc', '繁體'], ['en', 'English'], ['ja', '日本語'], ['ko', '한국어'], ['fr', 'Français'], ['de', 'Deutsch'], ['es', 'Español'], ['it', 'Italiano'], ['pt', 'Português'], ['ru', 'Русский'], ['tr', 'Türkçe'], ['vi', 'Tiếng Việt'], ['th', 'ไทย'], ['id', 'Indonesia'], ['ar', 'العربية'], ['pl', 'Polski'], ['nl', 'Nederlands'], ['sv', 'Svenska'], ['el', 'Ελληνικά'], ['hi', 'हिन्दी'], ['num', '数字']];
  const TLANGS = LANGS.filter(l => l[0] !== 'num');
  const TCODE = { zh: 'zh-CN', tc: 'zh-TW', en: 'en', ja: 'ja', ko: 'ko', fr: 'fr', de: 'de', es: 'es', it: 'it', pt: 'pt', ru: 'ru', tr: 'tr', vi: 'vi', th: 'th', id: 'id', ar: 'ar', pl: 'pl', nl: 'nl', sv: 'sv', el: 'el', hi: 'hi' };
  const SAMP = {
    zh: '雨季不再来',
    tc: '雨季不再來',
    en: 'The rainy season will never return',
    ja: '雨季はもう戻らない',
    ko: '우기는 다시 돌아오지 않아',
    fr: 'La saison des pluies ne reviendra plus',
    de: 'Die Regenzeit kehrt nicht zurück',
    es: 'La temporada de lluvias no volverá',
    it: 'La stagione delle piogge non tornerà più',
    pt: 'A estação das chuvas não voltará',
    ru: 'Сезон дождей больше не вернётся',
    tr: 'Yağmur mevsimi bir daha gelmeyecek',
    vi: 'Mùa mưa sẽ không trở lại',
    th: 'ฤดูฝนจะไม่กลับมาอีก',
    id: 'Musim hujan tidak akan kembali',
    ar: 'موسم الأمطار لن يعود',
    pl: 'Pora deszczowa już nie wróci',
    nl: 'Het regenseizoen komt nooit meer terug',
    sv: 'Regnperioden kommer aldrig tillbaka',
    el: 'Η εποχή των βροχών δεν θα επιστρέψει',
    hi: 'बरसात का मौसम अब नहीं लौटेगा',
    num: '0123456789',
  };
  const langName = k => (LANGS.find(l => l[0] === k) || [0, '中文'])[1];

  const SHAPES = [['circle', '圆形'], ['round', '圆角'], ['square', '方形'], ['heart', '爱心'], ['star', '星星'], ['diamond', '菱形'], ['hexagon', '六边形'], ['octagon', '八边形'], ['drop', '水滴'], ['flower', '花朵']];
  const polyPts = pts => pts.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ');
  const regPoly = (n, r, rot) => Array.from({ length: n }, (_, i) => { const a = (rot + 360 / n * i) * Math.PI / 180; return [50 + r * Math.cos(a), 50 + r * Math.sin(a)]; });
  function ballShapeEl(k) {
    switch (k) {
      case 'round': return '<rect x="3" y="3" width="94" height="94" rx="28"/>';
      case 'square': return '<rect x="3" y="3" width="94" height="94" rx="8"/>';
      case 'heart': return '<path d="M50 90C20 68 4 50 4 33C4 18 15 8 28 8C38 8 46 14 50 22C54 14 62 8 72 8C85 8 96 18 96 33C96 50 80 68 50 90Z"/>';
      case 'star': return `<polygon points="${polyPts(Array.from({ length: 10 }, (_, i) => { const a = (-90 + 36 * i) * Math.PI / 180, r = i % 2 ? 24 : 48; return [50 + r * Math.cos(a), 53 + r * Math.sin(a)]; }))}"/>`;
      case 'diamond': return '<polygon points="50,3 97,50 50,97 3,50"/>';
      case 'hexagon': return `<polygon points="${polyPts(regPoly(6, 47, 0))}"/>`;
      case 'octagon': return `<polygon points="${polyPts(regPoly(8, 47, 22.5))}"/>`;
      case 'drop': return '<path d="M50 4C50 4 16 44 16 64A34 34 0 0 0 84 64C84 44 50 4 50 4Z"/>';
      case 'flower': return `<polygon points="${polyPts(Array.from({ length: 96 }, (_, i) => { const a = i / 96 * 2 * Math.PI, r = 40 + 7 * Math.cos(8 * a); return [50 + r * Math.cos(a), 50 + r * Math.sin(a)]; }))}"/>`;
      default: return '<circle cx="50" cy="50" r="47"/>';
    }
  }

  /* 悬浮球中央图标：全部边角圆润，可选实心 / 空心 */
  const roundPoly = (pts, t) => { const n = pts.length; let d = ''; for (let i = 0; i < n; i++) { const A = pts[(i + n - 1) % n], B = pts[i], C = pts[(i + 1) % n]; const p1 = [B[0] + (A[0] - B[0]) * t, B[1] + (A[1] - B[1]) * t], p2 = [B[0] + (C[0] - B[0]) * t, B[1] + (C[1] - B[1]) * t]; d += (i ? 'L' : 'M') + p1[0].toFixed(2) + ' ' + p1[1].toFixed(2) + 'Q' + B[0].toFixed(2) + ' ' + B[1].toFixed(2) + ' ' + p2[0].toFixed(2) + ' ' + p2[1].toFixed(2); } return d + 'Z'; };
  const starPts = (n, R, r, cx, cy) => Array.from({ length: n * 2 }, (_, i) => { const a = (-90 + 180 / n * i) * Math.PI / 180, k = i % 2 ? r : R; return [cx + k * Math.cos(a), cy + k * Math.sin(a)]; });
    const BICONS = [
    ['star', '圆角星星', () => `<path d="${roundPoly(starPts(5, 9.8, 5, 12, 12.9), 0.34)}"/>`],
    ['paw', '狗爪印', () => '<ellipse cx="5" cy="11.2" rx="1.8" ry="2.4" transform="rotate(-25 5 11.2)"/><ellipse cx="9" cy="6.6" rx="1.9" ry="2.6" transform="rotate(-10 9 6.6)"/><ellipse cx="15" cy="6.6" rx="1.9" ry="2.6" transform="rotate(10 15 6.6)"/><ellipse cx="19" cy="11.2" rx="1.8" ry="2.4" transform="rotate(25 19 11.2)"/><path d="M12 12.4c-3.2 0-6 3.5-6 6 0 1.7 1.2 2.5 2.8 2.5 1.1 0 2-.6 3.2-.6s2.1.6 3.2.6c1.6 0 2.8-.8 2.8-2.5 0-2.5-2.8-6-6-6z"/>'],
    ['heart', '爱心', () => '<path d="M12 20.4C5.2 15.6 3 12.3 3 9a4.6 4.6 0 0 1 9-1.6A4.6 4.6 0 0 1 21 9c0 3.3-2.2 6.6-9 11.4z"/>'],
    ['bone', '骨头', () => {
      const r = 2.5, dy = 2.1, h = 1.9, xl = 4.8, xr = 19.2;
      const js = Math.sqrt(r * r - (h - dy) * (h - dy)), jn = Math.sqrt(r * r - dy * dy), f = v => v.toFixed(2);
      const d = `M${f(xl + js)} ${f(12 - h)}H${f(xr - js)}A${r} ${r} 0 1 1 ${f(xr + jn)} 12A${r} ${r} 0 1 1 ${f(xr - js)} ${f(12 + h)}H${f(xl + js)}A${r} ${r} 0 1 1 ${f(xl - jn)} 12A${r} ${r} 0 1 1 ${f(xl + js)} ${f(12 - h)}Z`;
      return `<g transform="rotate(-45 12 12)"><path d="${d}"/></g>`;
    }],
    ['flower', '小花', F => {
      const pts = [];
      for (let k = 0; k < 220; k++) {
        const th = k / 220 * 2 * Math.PI;
        let r = 10.2 * (0.34 + 0.66 * Math.pow(Math.abs(Math.cos(2.5 * th)), 0.55));
        for (let p = 0; p < 5; p++) { let dd = th - (p * 72 * Math.PI / 180); dd = Math.atan2(Math.sin(dd), Math.cos(dd)); r -= 1.7 * Math.exp(-(dd * dd) / 0.012); }
        pts.push((12 + r * Math.sin(th)).toFixed(2) + ' ' + (12 - r * Math.cos(th)).toFixed(2));
      }
      return `<path d="M${pts.join('L')}Z"/><circle cx="12" cy="12" r="1.5" fill="${F}" stroke="none"/>`;
    }],
    ['cloud', '云朵', () => '<path d="M7.2 18.5a4.2 4.2 0 0 1-.6-8.4 5.6 5.6 0 0 1 10.7 1.2 3.6 3.6 0 0 1-.5 7.2z"/>'],
    ['moon', '月亮', () => '<path d="M19.5 14.2A8 8 0 1 1 9.8 4.5a6.4 6.4 0 0 0 9.7 9.7z"/>'],
    ['sparkle', '闪光', () => `<path d="${roundPoly(starPts(4, 10, 3.8, 12, 12), 0.3)}"/>`],
    ['smile', '笑脸', F => `<circle cx="12" cy="12" r="8.6"/><circle cx="9" cy="10.4" r="1.1" fill="${F}" stroke="none"/><circle cx="15" cy="10.4" r="1.1" fill="${F}" stroke="none"/><path d="M8.6 14.2c1 1.6 2.2 2.3 3.4 2.3s2.4-.7 3.4-2.3" fill="none" stroke="${F}"/>`],
    ['drop', '水滴', () => '<path d="M12 3.5c3 4 6 7 6 10.5a6 6 0 0 1-12 0c0-3.5 3-6.5 6-10.5z"/>'],
  ];
  const ballIconSvg = (k, solid) => { const it = BICONS.find(x => x[0] === k) || BICONS[0]; return `<svg viewBox="0 0 24 24" fill="${solid ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${it[2](solid ? 'var(--bbg,#fff)' : 'currentColor')}</svg>`; };
  const readLS = () => { try { return JSON.parse(P.localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } };
  function loadState(o) {
    const s = DEF();
    try {
      if (o) {
        s.enabled = o.enabled !== false; s.tab = o.tab || s.tab; s.scope = o.scope || s.scope;
        for (const k of GROUPS) Object.assign(s.g[k], o.g && o.g[k]);
        for (const k of CKEYS) Object.assign(s.cx[k], o.cx && o.cx[k]);
        Object.assign(s.colors, o.colors);
        s.fonts = Array.isArray(o.fonts) ? o.fonts : [];
        Object.assign(s.ui, o.ui);
        s.ui.fold = Object.assign(DEFUI().fold, o.ui && o.ui.fold);
        Object.assign(s.pv, o.pv);
        if (!Array.isArray(s.pv.saved)) s.pv.saved = [];
        s.eye = !!o.eye; s.live = o.live === true;
        s.cats = Array.isArray(o.cats) ? o.cats.filter(c => c && c.id) : [];
        s.fx = Object.fromEntries(STYLE_KEYS.map(k => [k, Object.assign(newFx(), o.fx && o.fx[k])]));
        s.recipes = Array.isArray(o.recipes) ? o.recipes.filter(r => r && r.id && r.data && typeof r.name === 'string') : [];
        s.lastTheme = typeof o.lastTheme === 'string' ? o.lastTheme : undefined;
        s.bind = {};
        if (o.bind && typeof o.bind === 'object') for (const th of Object.keys(o.bind)) {
          const v = o.bind[th]; if (!v || typeof v !== 'string') continue;
          if (/^[pf]:/.test(v)) s.bind[th] = 'font:' + fixVal(v);
          else if (v.startsWith('font:') || s.recipes.some(r => r.id === v)) s.bind[th] = v;
        }
        s.use = (o.use && typeof o.use === 'object' && o.use.id) ? { id: String(o.use.id), theme: String(o.use.theme || '') } : null;
        s.sbarSel = typeof o.sbarSel === 'string' ? o.sbarSel : '';
        s.extSel = typeof o.extSel === 'string' ? o.extSel : '';
        s.th = newTh();
        s.fmt = newFmt();
        if (o.fmt && typeof o.fmt === 'object') { const t = o.fmt; s.fmt.mode = ['indent', 'drop', 'hang'].includes(t.mode) ? t.mode : ''; s.fmt.family = fixVal(t.family); s.fmt.italic = !!t.italic; s.fmt.color = typeof t.color === 'string' ? t.color : ''; for (const k of ['indent', 'size', 'lines', 'weight']) s.fmt[k] = (t[k] !== null && t[k] !== '' && Number.isFinite(+t[k])) ? +t[k] : null; }
        for (const r of ['user', 'char']) {
          const f = (o.fmt && o.fmt[r]) || {}, d = s.fmt[r] = {};
          s.fmt.on[r] = !(o.fmt && o.fmt.on && o.fmt.on[r] === false);
          for (const k of ['size', 'lines', 'weight']) if (f[k] != null && f[k] !== '' && Number.isFinite(+f[k])) d[k] = +f[k];
          if (typeof f.italic === 'boolean') d.italic = f.italic;
          if (typeof f.color === 'string') d.color = f.color;
          if (f.family) d.family = fixVal(f.family);
        }
        if (o.th && typeof o.th === 'object') { const t = o.th; s.th.family = fixVal(t.family); s.th.auto = !!t.auto; s.th.sys = !!t.sys; for (const k of ['color', 'bg', 'sel']) s.th[k] = typeof t[k] === 'string' ? t[k] : ''; for (const k of ['size', 'weight']) s.th[k] = (t[k] !== null && t[k] !== '' && Number.isFinite(+t[k])) ? +t[k] : null; }
        s.bdel = Array.isArray(o.bdel) ? o.bdel.filter(k => PRE_MAP[k]) : []; s.lang = (o.lang && typeof o.lang === 'object') ? o.lang : {};
        s.bfams = {}; if (o.bfams && typeof o.bfams === 'object') for (const k of Object.keys(o.bfams)) if (PRE_MAP[k] && Array.isArray(o.bfams[k])) s.bfams[k] = o.bfams[k].filter(x => typeof x === 'string' && x).slice(0, 8);
        s.resetProps = typeof o.resetProps === 'string' ? o.resetProps : '';
      }
    } catch (e) {}
    delete s.pv.active; delete s.pv.lAll; delete s.ui.fw;
    if (!SAMP[s.pv.lang]) s.pv.lang = 'zh';
    if (s.pv.src !== 'auto' && !TCODE[s.pv.src]) s.pv.src = 'auto';
    if (!TCODE[s.pv.tgt]) s.pv.tgt = 'en';
    if (typeof s.pv.custom !== 'string') s.pv.custom = '';
    for (const k of GROUPS) { s.g[k].family = fixVal(s.g[k].family); s.g[k].bold = !!s.g[k].bold; s.g[k].thin = !!s.g[k].thin && !s.g[k].bold; s.g[k].sys = !!s.g[k].sys; s.g[k].sbar = !!s.g[k].sbar; s.g[k].bars = !!s.g[k].bars; s.g[k].sbSys = !!s.g[k].sbSys; s.g[k].numSys = s.g[k].numSys !== false; for (const p of ['sbSize', 'sbWeight']) { const v = s.g[k][p]; s.g[k][p] = (typeof v === 'number' && isFinite(v)) ? v : null; } s.g[k].sbFamily = fixVal(s.g[k].sbFamily); s.g[k].sbColor = typeof s.g[k].sbColor === 'string' ? s.g[k].sbColor.trim() : ''; { const v = s.g[k].sbScale; s.g[k].sbScale = (typeof v === 'number' && isFinite(v) && v > 0 && v <= 10) ? v : null; } { const v = s.g[k].sbShrink; s.g[k].sbShrink = (typeof v === 'number' && isFinite(v) && v > 0 && v <= 10) ? v : null; } s.g[k].sbBold = !!s.g[k].sbBold; s.g[k].sbThin = !!s.g[k].sbThin && !s.g[k].sbBold; }
    s.g.global.pad = null;
    for (const k of STYLE_KEYS) {
      const f = s.fx[k], pick = (v, arr) => arr.includes(v) ? v : '', num = v => (typeof v === 'number' && isFinite(v)) ? v : null;
      f.line = pick(f.line, ['', 'none', 'solid', 'double', 'wavy', 'dashed', 'ddash', 'dotted', 'ddot', 'dotmark', 'box', 'dbox']); f.lround = pick(f.lround, ['', 'sq', 'rd']); f.dsz = pick(f.dsz, ['', 's', 'l']); f.lrad = num(f.lrad); f.lpos = pick(f.lpos, ['', 'under', 'over', 'through', 'both']);
      f.mark = pick(f.mark, ['', 'none', 'full', 'half', 'third', 'upper']); f.grad = pick(f.grad, ['', 'h', 'v']); f.round = pick(f.round, ['', 'sq', 'rd']);
      f.lth = num(f.lth); f.loff = num(f.loff); f.lbh = num(f.lbh); f.dpx = num(f.dpx); f.dgap = num(f.dgap); f.lpx = num(f.lpx); f.mh = num(f.mh); f.mpx = num(f.mpx); f.rad = num(f.rad); f.mwrap = !!f.mwrap; f.g3 = !!f.g3; f.gline = !!f.gline; f.gp1 = num(f.gp1); f.gp2 = num(f.gp2); f.lgrad = !!f.lgrad; f.l3 = !!f.l3; f.lline = !!f.lline; f.lp1 = num(f.lp1); f.lp2 = num(f.lp2); f.open = !!f.open;
      for (const c of ['lineColor', 'markColor', 'markColor2', 'markColor3', 'lineColor2', 'lineColor3']) if (typeof f[c] !== 'string') f[c] = '';
    }
    for (const k of CKEYS) { s.cx[k].family = fixVal(s.cx[k].family); s.cx[k].bold = !!s.cx[k].bold; s.cx[k].thin = !!s.cx[k].thin && !s.cx[k].bold; }
    for (const k of GROUPS) { const L = s.g[k].lang, o2 = {}; if (L && typeof L === 'object') for (const l of LKEYS) if (typeof L[l] === 'string' && /^[pf]:/.test(L[l])) o2[l] = L[l]; s.g[k].lang = o2; }
    if (s.lang && typeof s.lang === 'object' && Object.keys(s.lang).length && !Object.keys(s.g.global.lang).length) for (const l of LKEYS) if (typeof s.lang[l] === 'string' && /^[pf]:/.test(s.lang[l])) s.g.global.lang[l] = s.lang[l];
    delete s.lang;
    if (s.ui.bg === 'black') s.ui.bg = 'dark';
    if (!['gray', 'white', 'dark', 'follow', 'custom'].includes(s.ui.bg)) s.ui.bg = 'gray';
    if (!['type', 'color', 'fonts', 'look'].includes(s.tab)) s.tab = 'type';
    if (!['global', 'chat', 'text', 'uc'].includes(s.scope)) s.scope = 'global';
    if (!(s.ui.fs >= 10) || s.ui.fs === 13) s.ui.fs = null;
    if (!(s.ui.ph >= 240)) s.ui.ph = null;
    if (!(s.ui.pw >= 240)) s.ui.pw = null;
    if (typeof s.ui.fc !== 'string') s.ui.fc = '';
    if (!(o && o.ui && o.ui.ballV === 2)) { s.ui.ball = false; s.ui.ballColor = ''; s.ui.ballFollow = false; s.ui.ballV = 2; }
    if (typeof s.ui.ballColor !== 'string' || s.ui.ballColor === '#ffffff') s.ui.ballColor = '';
    delete s.ui.ballOp; if (!(s.ui.ballTr > 0 && s.ui.ballTr <= 90)) s.ui.ballTr = null;
    s.ui.ballBorder = s.ui.ballBorder !== false; s.ui.ballDotOn = !!s.ui.ballDotOn; s.ui.ballDotBorder = s.ui.ballDotBorder !== false; s.ui.ballIconSolid = !!s.ui.ballIconSolid;
    if (!BICONS.some(x => x[0] === s.ui.ballIcon)) s.ui.ballIcon = 'star';
    if (!(s.ui.panelTr > 0 && s.ui.panelTr <= 70)) s.ui.panelTr = null;
    if (o && !(o.ui && o.ui.v6 === 1)) { s.ui.ballDotOn = false; s.ui.v6 = 1; }
    if (o && !(o.ui && o.ui.v7 === 1)) { s.ui.ball = false; s.ui.ballHidden = false; s.ui.fold.ballIconSec = true; s.ui.v7 = 1; } delete s.ui.pfFollow; if (typeof s.ui.pf !== 'string') s.ui.pf = '';
    for (const k of ['ballBorderColor', 'ballDot', 'ballDotOff', 'ballIconColor', 'ballDotBorderColor']) if (typeof s.ui[k] !== 'string') s.ui[k] = '';
    if (!(o && o.ui && o.ui.v3 === 1)) { s.ui.fold.pv = false; s.ui.fold.pvSaved = false; s.ui.v3 = 1; }
    s.colorFollow = !!(o && o.colorFollow);
    if (!(s.ui.ballSize >= 24 && s.ui.ballSize <= 96) || s.ui.ballSize === 44) s.ui.ballSize = null;
    if (!SHAPES.some(x => x[0] === s.ui.ballShape)) s.ui.ballShape = 'circle';
    if (!(s.ui.ballIconSize >= 20 && s.ui.ballIconSize <= 90) || s.ui.ballIconSize === 50) s.ui.ballIconSize = null;
    if (o && !(o.ui && o.ui.v8 === 1)) { s.ui.fold.lang = false; } s.ui.v8 = 1;
    if (o && !(o.ui && o.ui.v5 === 1)) { s.ui.fold.builtin = true; s.ui.v5 = 1; }
    s.ui.ball = !!s.ui.ball; s.ui.ballHidden = !!s.ui.ballHidden; s.ui.ballFollow = !!s.ui.ballFollow;
    s.fonts.forEach(f => { if (f.cat && !s.cats.some(c => c.id === f.cat)) f.cat = ''; });
    /* 每次加载脚本：悬浮球一律关闭，只有在面板里主动开启才会出现；中央图标栏默认收起 */
    s.ui.ballHidden = false; s.ui.fold.ballIconSec = true;
    return s;
  }
  let S = loadState(readLS());
  if (!S.bfams) S.bfams = {}; if (!S.bdel) S.bdel = [];
  BI.forEach(e => { const f = S.bfams[e.key]; if (Array.isArray(f)) e.fams = f.slice(); });

    const save = () => { try { BI.forEach(e => { if (e.fams && e.fams.length) S.bfams[e.key] = e.fams.slice(); }); } catch (e) {} try { const j = JSON.stringify(S); if (P.localStorage.getItem(KEY) !== j) P.localStorage.setItem(KEY, j); } catch (e) {} };
  let saveT = 0;
  const saveSoon = () => { if (saveT) return; saveT = later(() => { saveT = 0; save(); }, 300); };

  const PARAMS = [
    ['size', '字号', 'px'],
    ['weight', '粗细', ''],
    ['lineHeight', '行高', ''],
    ['para', '段间距', 'px'],
    ['ls', '字间距', 'px'],
    ['pad', '左右边距', 'px'],
  ];
  const CXPARAMS = PARAMS.filter(p => p[0] === 'size' || p[0] === 'weight');
  const PDEF = { size: 16, lineHeight: 1.5, para: 0, ls: 0, pad: 0, weight: 400 };
  const UIP = [['fs', '字号'], ['pw', '宽度'], ['ph', '高度']];
  const UNIT = { panelTr: '%', fs: 'px', pw: 'px', ph: 'px', ballTr: '%', ballSize: 'px', ballIconSize: '%' };
  const RNG = { panelTr: [1, 70], fs: [10, 24], pw: [260, 640], ph: [300, 1000], ballTr: [1, 90], ballSize: [24, 96], ballIconSize: [20, 90] };
  const uiVal = k => S.ui[k] || UD[k];

  /* 预览文案：有自定义文字用自定义，否则按语言取默认 */
  const hasCustom = () => !!(S.pv.custom || '').trim();
  function sampleText() { return hasCustom() ? S.pv.custom.trim() : (SAMP[S.pv.lang] || SAMP.zh); }

  /* ========== 字体解析 ========== */
  const SYSV = 's:sys', SYSFAM = 'system-ui,-apple-system,sans-serif';
  const famOf = e => (e.kind === 'url' || e.kind === 'file') ? [e.family] : ((e.fams && e.fams.length) ? e.fams : (e.famGuess ? [e.famGuess] : []));
  function resolveFamily(v) {
    if (!v) return '';
    if (v === SYSV) return SYSFAM;
    if (v.startsWith('p:')) { const p = PRE_MAP[v.slice(2)]; return p ? preFam(p[0]) : ''; }
    if (v.startsWith('f:')) {
      const e = S.fonts.find(x => x.id === v.slice(2)); if (!e) return '';
      const f = famOf(e); return f.length ? f.map(n => `"${String(n).replace(/"/g, '')}"`).join(',') + ',sans-serif' : '';
    }
    return '';
  }
  function fontName(v) {
    if (!v) return '系统字体';
    if (v === SYSV) return '手机系统字体';
    if (v.startsWith('p:')) { const p = PRE_MAP[v.slice(2)]; return p ? p[1] : '系统字体'; }
    if (v.startsWith('f:')) { const e = S.fonts.find(x => x.id === v.slice(2)); return e ? e.name : '已删除'; }
    return '系统字体';
  }

  const visiblePresets = () => PRE.filter(p => !(S.bdel || []).includes(p[0]));

  /* ========== IndexedDB（存本地上传的字体数据） ========== */
  let dbp = null;
  const idb = () => dbp || (dbp = new Promise((res, rej) => {
    const r = P.indexedDB.open('fm_zijing_fonts', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('f');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const tx = async (mode, fn) => {
    const db = await idb();
    return new Promise((res, rej) => {
      let rq; const t = db.transaction('f', mode);
      t.oncomplete = () => res(rq && rq.result);
      t.onerror = t.onabort = () => rej(t.error || new Error('idb'));
      rq = fn(t.objectStore('f'));
    });
  };
  const idbPut = (k, v) => tx('readwrite', s => s.put(v, k));
  const idbGet = k => tx('readonly', s => s.get(k));
  const idbDel = k => tx('readwrite', s => s.delete(k));

  /* ========== 字体挂载 ========== */
  const faces = new Map(), errs = new Map(), mem = new Map();
  let updT = 0;
  const UPDATE_UI = () => { if (updT) return; updT = later(() => { updT = 0; try { refreshAfterFont(); } catch (e) {} }, 120); };

  const readBuf = f => f.arrayBuffer ? f.arrayBuffer() : new Promise((res, rej) => {
    const r = new P.FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsArrayBuffer(f);
  });
  function sniff(buf) {
    const b = new Uint8Array(buf, 0, Math.min(4, buf.byteLength));
    const s = String.fromCharCode(...b);
    if (s === 'wOF2') return 'woff2'; if (s === 'wOFF') return 'woff'; if (s === 'OTTO') return 'otf'; if (s === 'ttcf') return 'ttc';
    if (s === 'true' || (b[0] === 0 && b[1] === 1 && b[2] === 0 && b[3] === 0)) return 'ttf';
    return '';
  }
  async function mountFace(e, source) {
    try {
      const old = faces.get(e.id); if (old) { try { doc.fonts.delete(old); } catch (x) {} }
      const face = new P.FontFace(e.family, source);
      await face.load(); doc.fonts.add(face); faces.set(e.id, face); errs.delete(e.id); return true;
    } catch (err) {
      errs.set(e.id, '加载失败：' + ((err && err.message) ? err.message : '链接无效 / 跨域限制 / 格式不支持'));
      return false;
    }
  }
  async function mountFile(e) {
    try {
      let v = mem.get(e.id); if (!v) v = await idbGet(e.id);
      if (!v) throw new Error('本地字体数据已丢失，请重新上传');
      const buf = v.arrayBuffer ? await v.arrayBuffer() : v;
      return await mountFace(e, buf);
    } catch (err) { errs.set(e.id, (err && err.message) || '本地字体读取失败'); return false; }
  }
  const mountUrl = e => mountFace(e, `url(${JSON.stringify(e.url)})`);

  const famsFromText = t => { const s = new Set(); for (const m of String(t).matchAll(/@font-face\s*\{[^}]*?font-family\s*:\s*([^;}]+)/gi)) s.add(m[1].replace(/["']/g, '').trim()); return [...s]; };
  const absUrls = (t, base) => t.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (m, q, u) => /^(data:|https?:|\/\/|blob:)/i.test(u) ? m : `url("${new URL(u, base).href}")`);
  const onlyFace = t => (String(t || '').match(/@font-face\s*\{[^}]*\}/gi) || []).join('\n');
  async function fetchCss(href, depth = 0) {
    const r = await P.fetch(href, { mode: 'cors', credentials: 'omit' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    let t = absUrls(await r.text(), r.url || href);
    if (depth < 2) {
      const re = /@import\s+(?:url\()?\s*["']?([^"')\s;]+)["']?\s*\)?[^;]*;/gi;
      for (const m of [...t.matchAll(re)]) {
        let sub = ''; try { sub = await fetchCss(new URL(m[1], href).href, depth + 1); } catch (x) {}
        t = t.replace(m[0], sub);
      }
    }
    return t;
  }
  function linkFallback(e, href) {
    /* 无法跨域读取时：先尝试带 crossorigin 加载并只提取 @font-face；读不到就丢弃，绝不把整份样式表挂到页面上 */
    const l = doc.createElement('link');
    l.rel = 'stylesheet'; l.href = href; l.crossOrigin = 'anonymous'; l.dataset.fmFont = e.id;
    const drop = msg => { try { l.remove(); } catch (x) {} errs.set(e.id, msg); UPDATE_UI(); };
    l.onload = () => {
      let css = '';
      try { for (const r of l.sheet.cssRules) { if (r.type === 5) css += r.cssText + '\n'; } }
      catch (x) { return drop('该样式链接不允许跨域读取，已为安全起见忽略；请改用字体文件或纯字体链接'); }
      try { l.remove(); } catch (x) {}
      css = biFace(e, css);
      if (!css) return drop('样式链接里没有找到 @font-face');
      const st = doc.createElement('style'); st.dataset.fmFont = e.id; st.textContent = css; doc.head.appendChild(st);
      FACE.set(e.id, (FACE.get(e.id) || '') + '\n' + css); try { langSync(); } catch (x) {}
      try { const set = new Set(e.fams || []); famsFromText(css).forEach(n => set.add(n)); e.fams = [...set]; } catch (x) {}
      if (e.auto && e.fams && e.fams.length) { e.name = e.fams[0]; e.def = e.fams[0]; }
      save(); apply(); UPDATE_UI();
    };
    l.onerror = () => drop('样式链接加载失败');
    doc.head.appendChild(l);
  }
  async function mountCss(e) {
    const texts = [...(e.styles || [])];
    for (const h of (e.links || [])) {
      try { texts.push(await fetchCss(h)); } catch (x) { linkFallback(e, h); }
    }
    /* 安全处理：导入的样式表里只保留 @font-face，其余规则（body、*、弹窗等）全部丢弃，避免影响其他插件 */
    const cleaned = texts.map(onlyFace).filter(Boolean).map(t => biFace(e, t));
    for (const t of cleaned) { const st = doc.createElement('style'); st.dataset.fmFont = e.id; st.textContent = t; doc.head.appendChild(st); }
    FACE.set(e.id, (FACE.get(e.id) || '') + '\n' + cleaned.join('\n'));
    const set = new Set(e.fams || []); cleaned.forEach(t => famsFromText(t).forEach(n => set.add(n)));
    e.fams = [...set];
    if (e.auto && e.fams.length) { e.name = e.fams[0]; e.def = e.fams[0]; }
    return true;
  }
  function warm(e) {
    if (lazyKind(e) && !loaded.has(e.id)) return;
    const ps = famOf(e).map(n => { try { return doc.fonts.load(`16px "${n}"`, sampleText() || '字').catch(() => {}); } catch (x) { return null; } });
    Promise.all(ps).then(UPDATE_UI);
  }
  function unmount(e) {
    try { loaded.delete(e.id); loading.delete(e.id); } catch (x) {}
    const f = faces.get(e.id); if (f) { try { doc.fonts.delete(f); } catch (x) {} faces.delete(e.id); }
    doc.querySelectorAll(`[data-fm-font="${e.id}"]`).forEach(n => n.remove());
    errs.delete(e.id); mem.delete(e.id); FACE.delete(e.id);
  }
  const mount = e => e.kind === 'file' ? mountFile(e) : e.kind === 'url' ? mountUrl(e) : mountCss(e);

  /* ===== 按需加载：CSS / 网页类字体只在「正在使用」或「展开查看」时才加载，且同时最多加载 2 个 =====
     （字体包动辄几百个字体，每个 CSS 里还有上百个切片，全部一次性加载会让整个页面崩溃） */
  const loaded = new Set(), loading = new Map(), mq = []; let mrun = 0;
  const FACE = new Map();
  const lazyKind = e => e.kind === 'css' || e.kind === 'html';
  function pump() {
    while (mrun < 3 && mq.length) {
      const job = mq.shift(); mrun++;
      job().then(() => {}, () => {}).then(() => { mrun--; pump(); });
    }
  }
  function ensureMounted(e) {
    if (!lazyKind(e)) return Promise.resolve(true);
    if (loaded.has(e.id)) return Promise.resolve(true);
    if (loading.has(e.id)) return loading.get(e.id);
    const p = new Promise(res => { mq.push(() => mount(e).catch(() => false).then(res)); pump(); }).then(ok => {
      loading.delete(e.id);
      if (!isBI(e) && !S.fonts.some(f => f.id === e.id)) { try { unmount(e); } catch (x) {} return false; }
      loaded.add(e.id);
      try { save(); apply(); warm(e); UPDATE_UI(); } catch (x) {}
      return ok;
    });
    loading.set(e.id, p); return p;
  }
  function usedIds() {
    const u = new Set(), add = v => { v = String(v || ''); if (v.startsWith('f:')) u.add(v.slice(2)); else if (v.startsWith('p:')) u.add('bi-' + v.slice(2)); };
    try { const E = EF || S; GROUPS.forEach(k => add(E.g[k].sbFamily)); GROUPS.forEach(k => add(E.g[k].family)); CKEYS.forEach(k => add(E.cx[k].family)); } catch (x) {}
    try { GROUPS.forEach(k => add(S.g[k].sbFamily)); GROUPS.forEach(k => add(S.g[k].family)); CKEYS.forEach(k => add(S.cx[k].family)); } catch (x) {}
    try { add(S.ui.pf); } catch (x) {}
    try { add(S.th.family); add(S.fmt.family); add(S.fmt.user.family); add(S.fmt.char.family); } catch (x) {}
    return u;
  }
  function ensureUsed() { const u = usedIds(); S.fonts.forEach(e => { if (lazyKind(e) && u.has(e.id)) ensureMounted(e); }); BI.forEach(e => { if (u.has(e.id)) ensureMounted(e); }); }

  /* ========== 特定语言字体：把字体按文字范围裁成「别名字体」，放在字体栈最前面，所以一定生效，且只影响该语言的文字 ========== */
  /* 类型：s = 按文字范围自动生效；m = 靠识别语言生效（日文含汉字、拉丁字母的各种语言，段落里检测到才套用） */
  const LAT = [[0x20, 0x7e], [0xa0, 0x24f], [0x1e00, 0x1eff], [0x2018, 0x201d]];
  const FLANGS = [
    ['en', '英文', LAT, 's'],
    ['ja', '日文', [[0x3000, 0x30ff], [0x31f0, 0x31ff], [0x3400, 0x4dbf], [0x4e00, 0x9fff], [0xf900, 0xfaff], [0xff00, 0xffef], [0x20000, 0x2fa1f]], 'm'],
    ['ko', '韩文', [[0xac00, 0xd7af], [0x1100, 0x11ff], [0x3130, 0x318f], [0xa960, 0xa97f], [0xd7b0, 0xd7ff]], 's'],
    ['de', '德文', LAT, 'm'],
    ['fr', '法文', LAT, 'm'],
    ['es', '西班牙文', LAT, 'm'],
    ['pt', '葡萄牙文', LAT, 'm'],
    ['it', '意大利文', LAT, 'm'],
    ['ru', '俄文', [[0x400, 0x52f], [0x1c80, 0x1c8f], [0x2de0, 0x2dff], [0xa640, 0xa69f]], 's'],
    ['el', '希腊文', [[0x370, 0x3ff], [0x1f00, 0x1fff]], 's'],
    ['ar', '阿拉伯文', [[0x600, 0x6ff], [0x750, 0x77f], [0x8a0, 0x8ff], [0xfb50, 0xfdff], [0xfe70, 0xfeff]], 's'],
    ['he', '希伯来文', [[0x590, 0x5ff], [0xfb1d, 0xfb4f]], 's'],
    ['hi', '印地文', [[0x900, 0x97f], [0xa8e0, 0xa8ff]], 's'],
    ['th', '泰文', [[0xe00, 0xe7f]], 's'],
  ];
  const parseUR = t => { const o = []; for (const m of String(t).matchAll(/U\+([0-9a-f?]+)(?:\s*-\s*([0-9a-f]+))?/gi)) { const a = m[1]; if (a.includes('?')) o.push([parseInt(a.replace(/\?/g, '0'), 16), parseInt(a.replace(/\?/g, 'f'), 16)]); else o.push([parseInt(a, 16), m[2] ? parseInt(m[2], 16) : parseInt(a, 16)]); } return o; };
  const interR = (A, B) => { const o = []; for (const [a1, a2] of A) for (const [b1, b2] of B) { const lo = Math.max(a1, b1), hi = Math.min(a2, b2); if (lo <= hi) o.push([lo, hi]); } return o; };
  const fmtR = R => R.map(([a, b]) => a === b ? 'U+' + a.toString(16) : 'U+' + a.toString(16) + '-' + b.toString(16)).join(',');
  function langFaces(txt, alias, ranges) {
    const out = [];
    for (const m of String(txt || '').matchAll(/@font-face\s*\{([^}]*)\}/gi)) {
      let body = m[1];
      const um = /unicode-range\s*:\s*([^;}]+)/i.exec(body);
      const rg = um ? interR(parseUR(um[1]), ranges) : ranges;
      if (!rg.length) continue;
      body = body.replace(/unicode-range\s*:[^;}]+;?/ig, '').replace(/font-family\s*:[^;}]+;?/ig, '').trim().replace(/;?$/, ';');
      out.push(`@font-face{font-family:"${alias}";${body}unicode-range:${fmtR(rg)}}`);
    }
    return out.join('\n');
  }
  const langEntry = v => { v = String(v || ''); return v.startsWith('p:') ? BI.get(v.slice(2)) : v.startsWith('f:') ? S.fonts.find(x => x.id === v.slice(2)) : null; };
  /* 别名字体：每个「语言 + 字体」一个，样式生成时登记，随后异步生成 @font-face */
  let LU = new Map(), LGACT = new Set(), lgSigK = '', lgGen = 0, lgMarked = false, lgSig = new WeakMap(), lgDirty = new Set();
  const aliasOf = (lang, val) => { const a = 'FM-L-' + lang + '-' + String(val).replace(/[^a-z0-9]/gi, ''); LU.set(a, [lang, val]); return a; };
  const gStack = lg => lg ? FLANGS.filter(l => l[3] === 's' && lg[l[0]] && langEntry(lg[l[0]])).map(l => `"${aliasOf(l[0], lg[l[0]])}"`).join(',') : '';
  function markerCss(g, base, xb) {
    let o = '';
    for (const l of FLANGS) {
      if (l[3] !== 'm') continue;
      const v = g.lang && g.lang[l[0]]; if (!v || !langEntry(v)) continue;
      const A = `[data-fm-lg="${l[0]}"]`, f = resolveFamily(g.family);
      const parts = [`"${aliasOf(l[0], v)}"`, gStack(g.lang), f].filter(Boolean); if (!f) parts.push('var(--mainFontFamily)', 'system-ui', 'sans-serif');
      o += `${base}${A}${xb},${base} :is(${A},${A} *)${xb}{font-family:${parts.join(',')}!important}\n`;
    }
    return o;
  }
  let langKey = '', LANGCSS = '', langBusy = false, langAgain = false;
  async function langBase(e) { return (e.kind === 'css' || e.kind === 'html') ? (FACE.get(e.id) || '') : await fontCssFor(e); }
  async function langSync() {
    if (langBusy) { langAgain = true; return; }
    langBusy = true;
    try {
      do {
        langAgain = false;
        const ents = [...LU.entries()];
        const sig = ents.map(([a, [l, v]]) => { const e = langEntry(v); return a + ':' + (e && (!lazyKind(e) || FACE.has(e.id)) ? 1 : 0); }).join('|');
        if (sig === langKey) break;
        let css = '';
        for (const [a, [l, v]] of ents) { const e = langEntry(v); if (!e) continue; const L = FLANGS.find(x => x[0] === l); try { css += langFaces(await langBase(e), a, L[2]) + '\n'; } catch (x) {} }
        langKey = sig; LANGCSS = css;
        const el = doc.getElementById('fm-lang-style'); if (el) el.textContent = css;
        try { inSoon(); } catch (x) {}
      } while (langAgain);
    } finally { langBusy = false; }
  }
  function ensureLang() { for (const [a, [l, v]] of LU) { const e = langEntry(v); if (e && lazyKind(e)) ensureMounted(e); } langSync(); }

  /* 语言识别：日文看有没有假名（有就整段当日文，汉字也用日文字体）；德 / 法 / 西 / 葡 / 意靠常用词和特有字母判断 */
  const KANA = /[\u3040-\u30ff\u31f0-\u31ff]/;
  const LGW = {
    de: 'der die das und ist nicht ich ein eine zu mit den dem des auf für von sie er es wir auch sich im nach aber wie wenn dass oder bei noch nur',
    es: 'el los las que y en una es por con para no se su al lo como pero más muy yo está del sus también',
    fr: 'le les des et est une que pas pour dans je vous nous qui il elle sur avec ce se ne au du mais ou où très',
    pt: 'os as que não uma um para com em é você mas como ele ela seu sua por mais muito eu foi são',
    it: 'il lo gli che di è una per non con sono ma come più ho hai questo anche della del nel alla',
  };
  const LGS = Object.fromEntries(Object.keys(LGW).map(k => [k, new Set(LGW[k].split(' '))]));
  const LGX = { de: /[ßäöüÄÖÜ]/, es: /[ñ¿¡]/, fr: /[œèêùû]/, pt: /[ãõ]/ };
  const LGBLK = 'p,li,td,th,blockquote,h1,h2,h3,h4,h5,h6,summary,dd,dt,pre';
  function lgDetect(txt) {
    if (LGACT.has('ja') && KANA.test(txt)) return 'ja';
    if (!['de', 'fr', 'es', 'pt', 'it'].some(k => LGACT.has(k))) return '';
    const words = txt.toLowerCase().match(/[a-zà-ÿß]+/g); if (!words || words.length < 4) return '';
    let best = '', bs = 0, sec = 0;
    for (const k of Object.keys(LGS)) {
      let h = 0; for (const w of words) if (LGS[k].has(w)) h++;
      let sc = h / words.length; if (LGX[k] && LGX[k].test(txt)) sc += 0.1;
      if (sc > bs) { sec = bs; bs = sc; best = k; } else if (sc > sec) sec = sc;
    }
    return (bs >= 0.25 && bs - sec >= 0.05 && LGACT.has(best)) ? best : '';
  }
  /* 把文字切成「引号对话」和「句子」两种片段；所有字符都会被某个片段覆盖，不会丢字 */
  const JA_SEG = /[「『“][^」』”]*[」』”]?|[^「『“。！？!?\n]+[。！？!?…]*|[\s\S]/g;
  function jaWrap(b) {
    const w = doc.createTreeWalker(b, 4, { acceptNode: n => (!n.nodeValue.trim() || (n.parentElement && n.parentElement.closest('[data-fm-lgs],code,pre'))) ? 2 : 1 });
    const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
    for (const t of nodes) {
      const txt = t.nodeValue; if (!KANA.test(txt)) continue;
      const segs = txt.match(JA_SEG) || [txt], frag = doc.createDocumentFragment();
      let buf = '', bufJa = null;
      const flush = () => { if (!buf) return; if (bufJa) { const s = doc.createElement('span'); s.setAttribute('data-fm-lg', 'ja'); s.setAttribute('data-fm-lgs', ''); s.textContent = buf; frag.appendChild(s); } else frag.appendChild(doc.createTextNode(buf)); buf = ''; };
      for (const g of segs) { const j = KANA.test(g); if (bufJa !== null && j !== bufJa) flush(); bufJa = j; buf += g; }
      flush();
      t.parentNode.replaceChild(frag, t);
    }
  }
  function jaUnwrap(root) {
    const ps = new Set();
    root.querySelectorAll('span[data-fm-lgs]').forEach(s => { const p = s.parentNode; if (!p) return; p.replaceChild(doc.createTextNode(s.textContent), s); ps.add(p); });
    ps.forEach(p => { try { p.normalize(); } catch (x) {} });
  }
  function lgFix() {
    if (!S.enabled || !LGACT.size) {
      if (lgMarked) { jaUnwrap(doc); doc.querySelectorAll('[data-fm-lg]').forEach(e => e.removeAttribute('data-fm-lg')); lgMarked = false; lgSig = new WeakMap(); }
      return;
    }
    lgMarked = true;
    /* 只重新检查：最后 30 条、刚被改动的、以及设置变过的；老楼层不再每次都读一遍全文 */
    const dirty = lgDirty; lgDirty = new Set();
    const all = doc.querySelectorAll('#chat .mes_text'), tail = all.length - 30;
    all.forEach((m, i) => {
      const prev = lgSig.get(m);
      if (prev !== undefined && i < tail && !dirty.has(m) && prev.endsWith(':' + lgGen)) return;
      const key = (m.textContent || '').length + ':' + lgGen; if (prev === key) return; lgSig.set(m, key);
      const bl = m.querySelectorAll(LGBLK), list = bl.length ? [...bl] : [m];
      for (const b of list) {
        const k = lgDetect(b.textContent || '');
        jaUnwrap(b);
        /* 日文：不再给整段打标记，只把含假名的句子 / 引号对话包成 span，同段里的中文正文不受影响 */
        if (k === 'ja') { if (b.hasAttribute('data-fm-lg')) b.removeAttribute('data-fm-lg'); jaWrap(b); continue; }
        if (k) { if (b.getAttribute('data-fm-lg') !== k) b.setAttribute('data-fm-lg', k); } else if (b.hasAttribute('data-fm-lg')) b.removeAttribute('data-fm-lg');
      }
    });
  }

  /* ========== 生成 CSS（高优先级，压过美化） ========== */
  const HI = Array.from({ length: 14 }, (_, i) => `:not(#fm-x${i})`).join('');
  const R = 'html[data-fm][data-fm][data-fm][data-fm]' + HI;
  /* 排除项合并成两条：自身（悬浮球 / 图标 / 其他插件面板根）和祖先（本脚本界面 / 其他插件面板）。其他插件面板由脚本打上 data-fm-ext 标记 */
  const X = ':not(:is(#fm-btn,[data-fm-ext],[class*="fa-"],.fa)):not(:is(#fm-panel,#fm-btn,#fm-wand,[data-fm-ext]) *)';
  const XB = X;
  const X2 = X + ':not(code):not(pre)';
  const CEL = { em: ['em', 'i'], strong: ['b', 'strong'], quote: ['q'], blockquote: ['blockquote'], u: ['u'], del: ['del', 's', 'strike'], code: [':not(pre)>code'] };

  /* 把「全局 > 聊天页 > 正文 > 角色」逐层叠加：后面的只覆盖自己设置过的项，其余继承前面的 */
  function mergeG(...gs) {
    const o = newGroup();
    for (const g of gs) {
      if (!g) continue;
      if (g.family) o.family = g.family;
      if (g.sys) o.family = SYSV;
      if (g.numSys === false) o.numSys = false;
      for (const k of ['size', 'lineHeight', 'para', 'ls', 'weight']) if (g[k] != null) o[k] = g[k];
      if (g.bold || g.thin) { o.bold = !!g.bold; o.thin = !!g.thin; }
      if (g.lang) Object.assign(o.lang, g.lang);
    }
    return o;
  }

  /* 酒馆当前美化主题（读取酒馆的主题下拉框） */
  const curTheme = () => { try { const e = doc.getElementById('themes'); return e ? String(e.value || '') : ''; } catch (x) { return ''; } };
  const themeNames = () => { try { const e = doc.getElementById('themes'); return e ? [...e.options].map(o => String(o.value || o.textContent || '').trim()).filter(Boolean) : []; } catch (x) { return []; } };
  /* 护眼模式：按当前设备的屏幕宽度和像素密度自动给出舒适的排版 */
  function eyeParams() {
    const w = P.innerWidth || 390, dpr = P.devicePixelRatio || 1, mob = w < 700;
    let size = mob ? 17 : 18; if (w < 360) size = 16; else if (w >= 1400) size = 19;
    return { size, weight: dpr >= 2 ? 400 : 450, lineHeight: mob ? 1.75 : 1.85, ls: mob ? 0.4 : 0.5, para: Math.round(size * 0.7) };
  }
  /* 跟随酒馆：根据当前美化主题调配一套保证可读的文字颜色 */
  function autoColors() {
    try {
      const cs = P.getComputedStyle(doc.documentElement), g = n => parseC(cs.getPropertyValue(n));
      const body = g('--SmartThemeBodyColor'); if (!body) return null;
      const B = parseC((followVars() || {}).bg || '#ffffff'), bl = lumA(B);
      const ensure = c => { let x = c.slice(0, 3); for (let i = 0; i < 10 && Math.abs(lumA(x) - bl) < 0.42; i++) x = mixA(x, bl > 0.5 ? [0, 0, 0] : [255, 255, 255], 0.15); return x; };
      const text = ensure(body), em = ensure(g('--SmartThemeEmColor') || mixA(text, [255, 190, 120], 0.35)), qt = ensure(g('--SmartThemeQuoteColor') || text), un = ensure(g('--SmartThemeUnderlineColor') || text);
      const hx = toHex;
      return { text: hx(text), em: hx(em), strong: hx(text), quote: hx(qt), blockquote: hx(mixA(text, B, 0.2)), u: hx(un), del: hx(mixA(text, B, 0.45)), code: hx(em) };
    } catch (e) { return null; }
  }

  /* 粗细：font-weight + 允许浏览器合成；增强/减弱用描边强制（对只有一种字重的导入字体也有效） */
  const weightDecls = w => [`font-weight:${w}`, 'font-synthesis:weight style'];
  const boostDecls = (g, thinC) => {
    const w = g.weight;
    if (g.bold) return [`-webkit-text-stroke:${(0.025 + (w > 450 ? (w - 400) / 500 * 0.05 : 0)).toFixed(3)}em currentColor`];
    if (g.thin) return [`-webkit-text-stroke:${(0.02 + (w != null && w < 400 ? (400 - w) / 300 * 0.03 : 0)).toFixed(3)}em ${typeof thinC === 'function' ? thinC() : thinC}`];
    return [];
  };

  /* 「状态栏」= 聊天里插入的 HTML：正文顶层的 div / table / details 等块（里面没有普通段落 p）、iframe，
     以及类名 / id 含 status、状态 的元素；还可以在「全局」页填自定义选择器 */
  const HAS = (() => { try { doc.querySelector(':has(a)'); return true; } catch (e) { return false; } })();
  const SBAR = '.mes_text > ' + (HAS ? ':not(:has(> p))' : '') + ':is(div,table,details,section,aside,article,center,fieldset,form,iframe,figure,header,footer,nav,main,dl)'
    /* 纯文字的摘要 / 手记（没有 style、class、id，里面也没有 div、表格、图片等结构）按正文处理，跟随正文字体 */
    + (HAS ? ':is([style],[class],[id],iframe,table,:has(:is(div,table,style,img,svg,iframe,pre,[style],[class])))' : '')
    + ',#chat iframe,#chat .TH-render,.mes_text [class*="status" i],.mes_text [id*="status" i],.mes_text [class*="状态"],.mes_text [id*="状态"],.mes_text [data-statusbar]';
  const sbarSel = () => { const x = (S.sbarSel || '').trim(); if (x) { try { doc.querySelector(x); return SBAR + ',' + x; } catch (e) {} } return SBAR; };
  let SBS = SBAR, NOSB = '';
  const PSE = ['::before', '::after', '::first-letter', '::first-line'];
  const FXDEF = '#e0e0e0';
  const NUMFACE = '@font-face{font-family:"FM-num";src:local("Helvetica Neue"),local("HelveticaNeue"),local("Roboto"),local("Arial"),local("Noto Sans"),local("Segoe UI");unicode-range:U+0030-0039}';
  const famN = g => { const l = gStack(g.lang), f = resolveFamily(g.family); return f && l ? l + ',' + f : f; };
  /* 状态栏自选字体 / 颜色：填了才单独生效，不填就保持原样 */
  const sbFamOf = k => { const x = (EF || S).g[k] || {}, f = resolveFamily(x.sbSys ? SYSV : x.sbFamily), l = gStack((VALS[k] || {}).lang); return f && l ? l + ',' + f : f; };
  const colOK = c => { try { return !!c && P.CSS.supports('color', c); } catch (e) { return false; } };
  const FXC = { line: 'lineColor', mark: 'markColor', mark2: 'markColor2', mark3: 'markColor3', line2: 'lineColor2', line3: 'lineColor3' };
  const lineG = f => ({ dir: 'h', c1: f.lineColor || GD1, cm: f.l3 ? (f.lineColor3 || GD3) : '', c2: f.lineColor2 || GD2, p1: f.lp1, p2: f.lp2 });
  /* 渐变划线用 SVG 画（虚线、点线、波浪线、边框都能带渐变）。SVG 没有“分界提示”，用平移色标实现滑动条比例 */
  const gStops = g => { const [a, b] = gPos(!!g.cm, g.p1, g.p2), st = (c, o) => `<stop offset='${o}%' stop-color='${esc(c)}'/>`;
    if (!g.cm) return st(g.c1, Math.max(0, 2 * a - 100)) + st(g.c2, Math.min(100, 2 * a));
    const m = (a + b) / 2; return st(g.c1, Math.max(0, 2 * a - m)) + st(g.cm, Math.min(m, 2 * a)) + st(g.cm, Math.max(m, 2 * b - 100)) + st(g.c2, Math.min(100, 2 * b - m)); };
  const gSvg = (g, h, body, defs = '') => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='100%' height='${h}'><defs><linearGradient id='g' gradientUnits='userSpaceOnUse' x1='0' x2='100%' y1='0' y2='0'>${gStops(g)}</linearGradient>${defs}</defs>${body}</svg>`)}")`;
  /* 一个字占多宽（着重点按它排列）：按实际套用该样式的元素来量 */
  const fxEm = k => { try { const e = doc.querySelector((CEL[k] || []).map(x => '#chat .mes_text ' + x).join(',')) || doc.querySelector('#chat .mes_text') || doc.body, cs = P.getComputedStyle(e), E = EF || S;
    return ((E.cx[k] || {}).size || (VALS.text || {}).size || parseFloat(cs.fontSize) || 16) + (parseFloat(cs.letterSpacing) || 0); } catch (x) { return 16; } };
  const markG = f => ({ dir: f.grad, c1: f.markColor || FXDEF, cm: f.g3 ? (f.markColor3 || MGD3) : '', c2: f.markColor2 || '#ffffff', p1: f.gp1, p2: f.gp2 });
  const fxTextCol = () => { try { const e = doc.querySelector('#chat .mes_text') || doc.body; const c = P.getComputedStyle(e).color; return /^rgba?\(/.test(c) ? c.replace(/\s+/g, '') : '#808080'; } catch (x) { return '#808080'; } };
  const fxDecls = (k, f, top, cur, part) => {
    /* part：'base' = 不画划线（划线交给内层 <fm-l>）；'line' = 只画划线 */
    const d = [], layers = [], padT = [], padB = [], padX = [];
    const th = f.lth || 1, off = f.loff == null ? 3 : f.loff, col = f.lineColor || (top ? top.c1 : 'currentColor');
    const pos = f.lpos || (k === 'del' ? 'through' : 'under');
    const dec = pos === 'over' ? 'overline' : pos === 'through' ? 'line-through' : 'underline';
    const over = pos === 'over', thru = pos === 'through';
    const isBox = f.line === 'box' || f.line === 'dbox';
    const rngOn = f.lpx != null && Number.isFinite(f.lpx);       /* 设置了左右范围：单实线 / 双实线 / 虚线 / 点线改用底纹来画（原生下划线没法调长短） */
    const lg = f.lgrad && f.line && f.line !== 'none' ? lineG(f) : null;
    if (lg && !f.lineColor) lg.c1 = top ? top.c1 : (cur || fxTextCol());
    const native = ['solid', 'double', 'wavy', 'dashed', 'dotted'].includes(f.line) && !rngOn && !lg;
    let extT = '0px', extB = '0px';                              /* 划线占用的上 / 下方空间：涂色「包裹划线」时要延伸到这里 */
    const mx = a => a.length === 1 ? a[0] : `max(${a.join(',')})`;
    /* 用底纹画线。左右范围：正数向外扩（加左右 padding），负数向里缩（缩短底纹） */
    const lineGeo = (kind, offEff, fudge) => {
      const two = kind === 'double' || kind === 'ddash' || kind === 'ddot';
      const gap = kind === 'double' ? th : th + 1, n = two ? 2 : 1, step = th + gap, Ht = n * th + (n - 1) * gap;
      const rx = rngOn ? f.lpx : 0, iX = Math.max(0, -rx), pX = Math.max(0, rx);
      const W = iX ? `calc(100% - ${2 * iX}px)` : '100%';
      if (kind === 'wavy') {
        const p = Math.max(4, th * 3), cy = th / 2 + p / 2, Hw = p + th, cc = col === 'currentColor' ? (cur || fxTextCol()) : col;
        const gw = lg ? gSvg(lg, Hw, `<rect width='100%' height='${Hw}' fill='url(#g)' mask='url(#m)'/>`, `<pattern id='w' width='${2 * p}' height='${Hw}' patternUnits='userSpaceOnUse'><path d='M0 ${cy} Q ${p / 2} ${cy - p / 2 - th / 2} ${p} ${cy} T ${2 * p} ${cy}' fill='none' stroke='#fff' stroke-width='${th}'/></pattern><mask id='m'><rect width='100%' height='${Hw}' fill='url(#w)'/></mask>`) : '';
        const svg = `<svg xmlns='http://www.w3.org/2000/svg'><defs><pattern id='w' width='${2 * p}' height='${Hw}' patternUnits='userSpaceOnUse'><path d='M0 ${cy} Q ${p / 2} ${cy - p / 2 - th / 2} ${p} ${cy} T ${2 * p} ${cy}' fill='none' stroke='${cc}' stroke-width='${th}'/></pattern></defs><rect width='100%' height='${Hw}' fill='url(#w)'/></svg>`;
        const y = thru ? '50%' : over ? '0px' : '100%';
        layers.push({ img: gw || `url("data:image/svg+xml,${encodeURIComponent(svg)}")`, pos: `${iX}px ${thru ? `calc(50% - ${Hw / 2}px)` : y}`, size: `${W} ${Hw}px`, rep: 'no-repeat' });
        if (!thru) { const sp = fudge ? `max(0px,calc(${offEff + Hw}px - .2em))` : `${offEff + Hw}px`; if (over) { padT.push(sp); extT = sp; } else { padB.push(sp); extB = sp; } }
        if (pX) padX.push(pX + 'px');
        return;
      }
      const dashK = kind === 'dashed' || kind === 'ddash', dotK = kind === 'dotted' || kind === 'ddot';
      const dash = Math.max(4, th * 4), hole = Math.max(3, th * 3);
      for (let i = 0; i < n; i++) {
        const y = thru ? `calc(50% + ${+(th / 2 - Ht / 2 + i * step).toFixed(2)}px)` : over ? `${i * step}px` : `calc(100% - ${i * step}px)`;
        if (lg) {
          const da = dashK ? ` stroke-dasharray='${dash} ${hole}'` : dotK ? ` stroke-dasharray='${th} ${th}'` : '';
          layers.push({ img: gSvg(lg, th, `<line x1='0' x2='100%' y1='${th / 2}' y2='${th / 2}' stroke='url(#g)' stroke-width='${th}'${da}/>`), pos: `${iX}px ${y}`, size: `${W} ${th}px`, rep: 'no-repeat' });
        }
        else if (dotK && !iX) layers.push({ img: `radial-gradient(circle closest-side,${col} 90%,transparent 100%)`, pos: `0 ${y}`, size: `${th * 2 + 1}px ${th}px`, rep: 'repeat-x' });
        else {
          const img = dashK ? `repeating-linear-gradient(90deg,${col} 0 ${dash}px,transparent ${dash}px ${dash + hole}px)` : dotK ? `repeating-linear-gradient(90deg,${col} 0 ${th}px,transparent ${th}px ${th * 2}px)` : `linear-gradient(${col},${col})`;
          layers.push({ img, pos: `${iX}px ${y}`, size: `${W} ${th}px`, rep: 'no-repeat' });
        }
      }
      if (!thru) { const sp = fudge ? `max(0px,calc(${offEff + Ht}px - .2em))` : `${offEff + Ht}px`; if (over) { padT.push(sp); extT = sp; } else { padB.push(sp); extB = sp; } }
      if (pX) padX.push(pX + 'px');
    };
    if (f.line === 'none') d.push('text-decoration-line:none', 'border-bottom:0');
    else if (native) {
      d.push('border-bottom:0', `text-decoration-line:${dec}`, `text-decoration-style:${f.line}`, `text-decoration-thickness:${th}px`, `text-underline-offset:${off}px`, 'text-decoration-skip-ink:none');
      if (f.lineColor) d.push(`text-decoration-color:${f.lineColor}`);
    } else if (['solid', 'double', 'dashed', 'dotted', 'wavy'].includes(f.line)) {
      d.push('text-decoration-line:none', 'border-top:0', 'border-bottom:0');
      lineGeo(f.line, off, true);
    } else if (f.line === 'ddash' || f.line === 'ddot') {
      d.push('text-decoration-line:none', 'border-top:0', 'border-bottom:0');
      lineGeo(f.line, f.loff == null ? 0 : f.loff, false);
    } else if (f.line === 'dotmark') {
      /* 着重点：用底纹画圆点（每个字一个），不用浏览器自带的 text-emphasis，所以不会撑大行高。
         点的大小 dpx、点与文字距离 dgap、下方 / 上方留白 loff 都只改内边距，不影响行高 */
      const D = Math.max(0.5, f.dpx != null ? f.dpx : ({ s: 2, l: 6 }[f.dsz] || 3)), gap = f.dgap == null ? 2 : f.dgap, ex = 0;
      const tot = gap + D, pad = Math.max(0, tot) + ex, tile = 'calc(1em + var(--fm-ls,0px))';
      let img = `radial-gradient(circle at .5em 50%,${col} ${+(D / 2 - 0.5).toFixed(2)}px,transparent ${+(D / 2).toFixed(2)}px)`;
      let tileW = tile;
      if (lg) { const em = fxEm(k), r = Math.max(0.25, D / 2 - 0.25); img = gSvg(lg, D, `<line x1='${em / 2}' x2='100%' y1='${D / 2}' y2='${D / 2}' stroke='url(#g)' stroke-width='${r * 2}' stroke-linecap='round' stroke-dasharray='0.01 ${em - 0.01}'/>`); tileW = '100%'; }
      d.push('text-decoration-line:none', 'border-top:0', 'border-bottom:0');
      if (over) { padT.push(pad + 'px'); extT = pad + 'px'; layers.push({ img, pos: `0 ${ex + Math.max(0, -tot)}px`, size: `${tileW} ${D}px`, rep: 'repeat-x' }); }
      else { padB.push(pad + 'px'); extB = pad + 'px'; layers.push({ img, pos: `0 calc(100% + ${Math.min(0, tot) - ex}px)`, size: `${tileW} ${D}px`, rep: 'repeat-x' }); }
    } else if (isBox) {
      const rx = f.lpx == null ? 2 : f.lpx, ry = Number(f.lbh) || 0;
      d.push('text-decoration-line:none');
      if (lg) {
        const iX = Math.max(0, -rx), iY = Math.max(0, -ry), rad = f.lround === 'rd' ? (f.lrad == null ? 6 : f.lrad) : 0;
        d.push('border:0'); padX.push(Math.max(0, rx) + th + 'px'); padT.push(Math.max(0, ry) + th + 'px'); padB.push(Math.max(0, ry) + th + 'px');
        if (f.lround === 'sq') d.push('border-radius:0'); else if (rad) d.push(`border-radius:${rad}px`);
        const da = f.line === 'dbox' ? ` stroke-dasharray='${Math.max(3, th * 3)} ${Math.max(2, th * 2)}'` : '';
        layers.push({ img: gSvg(lg, '100%', `<rect width='100%' height='100%' rx='${rad}' fill='none' stroke='url(#g)' stroke-width='${th * 2}'${da}/>`), pos: `${iX}px ${iY}px`, size: `${iX ? `calc(100% - ${2 * iX}px)` : '100%'} ${iY ? `calc(100% - ${2 * iY}px)` : '100%'}`, rep: 'no-repeat' });
      }
      else if (rx >= 0 && ry >= 0) {
        d.push(`border:${th}px ${f.line === 'box' ? 'solid' : 'dashed'} ${col}`);
        padX.push(rx + 'px'); if (ry) { padT.push(ry + 'px'); padB.push(ry + 'px'); }
        if (f.lround === 'sq') d.push('border-radius:0'); else if (f.lround === 'rd') d.push(`border-radius:${f.lrad == null ? 6 : f.lrad}px`);
      } else {
        /* 左右 / 上下留白出现负数：框线往里缩，用底纹画四条边（这时没有圆角） */
        const iX = Math.max(0, -rx), iY = Math.max(0, -ry);
        d.push('border:0');
        padX.push(Math.max(0, rx) + 'px'); if (ry > 0) { padT.push(ry + 'px'); padB.push(ry + 'px'); }
        const dsh = f.line === 'dbox', dash = Math.max(3, th * 3), hole = Math.max(2, th * 2);
        const hl = dsh ? `repeating-linear-gradient(90deg,${col} 0 ${dash}px,transparent ${dash}px ${dash + hole}px)` : `linear-gradient(${col},${col})`;
        const vl = dsh ? `repeating-linear-gradient(180deg,${col} 0 ${dash}px,transparent ${dash}px ${dash + hole}px)` : `linear-gradient(${col},${col})`;
        const Wd = iX ? `calc(100% - ${2 * iX}px)` : '100%', Hd = iY ? `calc(100% - ${2 * iY}px)` : '100%';
        layers.push({ img: hl, pos: `${iX}px ${iY}px`, size: `${Wd} ${th}px`, rep: 'no-repeat' }, { img: hl, pos: `${iX}px calc(100% - ${iY}px)`, size: `${Wd} ${th}px`, rep: 'no-repeat' },
          { img: vl, pos: `${iX}px ${iY}px`, size: `${th}px ${Hd}`, rep: 'no-repeat' }, { img: vl, pos: `calc(100% - ${iX}px) ${iY}px`, size: `${th}px ${Hd}`, rep: 'no-repeat' });
      }
    }
    if (part === 'base') { layers.length = 0; padX.length = 0; }
    if (part === 'line') top = null;
    let mk = null, mkOrg = 'content-box';
    if (part !== 'line' && f.mark && f.mark !== 'none') {
      const c1 = f.markColor || FXDEF;
      const img = f.grad ? gCss(markG(f)) : `linear-gradient(${c1},${c1})`;
      const fr = { full: 1, half: 0.5, third: 0.34, upper: 0.5 }[f.mark] || 1, low = f.mark === 'half' || f.mark === 'third', pct = +(fr * 100).toFixed(2);
      /* 包裹划线：涂色一直延伸到划线所在的空间 */
      if (f.mwrap && native && f.line !== 'none' && !thru) { const sp = `max(0px,calc(${off + th}px - .2em))`; if (over) { padT.push(sp); extT = sp; } else { padB.push(sp); extB = sp; } }
      const wrapB = isBox && f.mwrap; if (wrapB) mkOrg = 'border-box';
      const eT = f.mwrap && !wrapB ? extT : '0px', eB = f.mwrap && !wrapB ? extB : '0px';
      /* 涂色以「文字区域」为基准来算：高度增减（正数加高 / 负数降低），左右增减（正数外扩 / 负数内缩） */
      const dh = Number(f.mh) || 0;
      if (dh > 0) { padT.push(dh + 'px'); padB.push(dh + 'px'); }
      let hS, yS;
      if (f.mark === 'full') { hS = `calc(100% + ${dh}px + ${eT} + ${eB})`; yS = `calc(${-dh / 2}px - ${eT})`; }
      else if (low) { hS = `calc(${pct}% + ${dh}px + ${eB})`; yS = `calc(100% + ${eB})`; }
      else { hS = `calc(${pct}% + ${dh}px + ${eT})`; yS = `calc(0% - ${eT})`; }
      const mxs = f.mpx != null, m = mxs ? Number(f.mpx) || 0 : 0;
      let wAdd, xOff;
      if (!mxs && f.round === 'rd' && !isBox) { wAdd = '.5em'; xOff = '-.25em'; padX.push('.25em'); }
      else { wAdd = `${2 * m}px`; xOff = `${-m}px`; if (m > 0) padX.push(m + 'px'); }
      mk = { img, pos: `${xOff} ${yS}`, size: `calc(100% + ${wAdd}) ${hS}`, rep: 'no-repeat' };
      if (f.round === 'sq') d.push('border-radius:0');
      else if (f.round === 'rd') d.push(`border-radius:${f.rad == null ? 6 : f.rad}px`);
    }
    if (padT.length) d.push(`padding-top:${mx(padT)}`);
    if (padB.length) d.push(`padding-bottom:${mx(padB)}`);
    if (padX.length) d.push(`padding-left:${mx(padX)}`, `padding-right:${mx(padX)}`);
    const all = (top ? [{ img: top.img, pos: '0 0', size: '100% 100%', rep: 'no-repeat', clip: 'text' }] : []).concat(layers, mk ? [mk] : []);
    if (all.length) {
      if (mk || f.mark === 'none') d.push(`background:${all.map(l => `${l.img} ${l.pos} / ${l.size} ${l.rep}`).join(',')}`);
      else d.push(`background-image:${all.map(l => l.img).join(',')}`, `background-position:${all.map(l => l.pos).join(',')}`, `background-size:${all.map(l => l.size).join(',')}`, `background-repeat:${all.map(l => l.rep).join(',')}`);
      { const negL = !isBox && f.line && !['none', 'dotmark'].includes(f.line) && f.lpx != null && f.lpx < 0, negM = f.mark && f.mark !== 'none' && f.mpx != null && f.mpx < 0; const bd = (f.open && isBox) || negL || negM ? 'slice' : 'clone'; d.push(`-webkit-box-decoration-break:${bd}`, `box-decoration-break:${bd}`); }
      if (mk) d.push(`background-origin:${all.map(l => l === mk ? mkOrg : 'padding-box').join(',')}`);
      if (top) { const cl = all.map(l => l.clip || 'border-box').join(','); d.push(`-webkit-background-clip:${cl}`, `background-clip:${cl}`); }
    } else if (f.mark === 'none' && part !== 'line') d.push('background:none');
    if (isBox && !all.length) { const bd = f.open ? 'slice' : 'clone'; d.push(`-webkit-box-decoration-break:${bd}`, `box-decoration-break:${bd}`); }
    return d;
  };
  /* 当前实际生效的设置：主题绑定的配方 / 字体 > 手动「使用」的配方 > 你自己的设置（配方只是临时叠加，不会改动你自己的设置） */
  function effState() {
    const th = curTheme(), b = S.bind[th];
    let rec = null, fo = '', cancel = '', lab = '';
    if (b) { if (String(b).startsWith('font:')) { fo = b.slice(5); lab = '主题绑定的字体'; } else { rec = S.recipes.find(r => r.id === b) || null; if (rec) lab = `主题绑定的配方「${rec.name}」`; } }
    if (!rec && !fo && S.use && S.use.theme === th) { rec = S.recipes.find(r => r.id === S.use.id) || null; if (rec) { lab = `配方「${rec.name}」`; cancel = 'runuse'; } }
    const base = { g: S.g, cx: S.cx, colors: S.colors, fx: S.fx, eye: S.eye, src: null };
    if (fo) { const g = {}; for (const k of GROUPS) g[k] = Object.assign({}, S.g[k], { family: k === 'global' ? fo : '', sys: false }); return Object.assign(base, { g, src: { label: lab, cancel } }); }
    if (!rec) return base;
    const d = rec.data || {}, g = {}, cx = {}, fx = {};
    for (const k of GROUPS) g[k] = Object.assign(newGroup(), d.g && d.g[k]);
    for (const k of CKEYS) cx[k] = Object.assign(newCx(), d.cx && d.cx[k]);
    for (const k of STYLE_KEYS) fx[k] = Object.assign(newFx(), d.fx && d.fx[k]);
    return { g, cx, colors: Object.assign(Object.fromEntries(CKEYS.map(k => [k, ''])), d.colors), fx, eye: !!d.eye, src: { label: lab, cancel } };
  }
  const ovBanner = () => { const e = EF; if (!e || !e.src) return ''; return `<div class="fm-card"><div class="fm-prw"><span class="fm-pl">正在使用${esc(e.src.label)}</span>${e.src.cancel ? `<button class="fm-mini" data-act="${e.src.cancel}">取消</button>` : ''}</div></div>`; };
  let FAMS = {}, VALS = {}, EF = null, GW = {};
  function buildCSS() {
    GW = { l: new Set(), t: new Set() };
    FAMS = {}; VALS = {};
    EF = effState();
    LU = new Map(); LGACT = new Set();
    for (const k of GROUPS) { const L = EF.g[k] && EF.g[k].lang; if (L) for (const l of FLANGS) if (l[3] === 'm' && L[l[0]] && langEntry(L[l[0]])) LGACT.add(l[0]); }
    { const sg = [...LGACT].sort().join(); if (sg !== lgSigK) { lgSigK = sg; lgGen++; } }
    /* 状态栏改用标记 data-fm-sbm 排除：样式里不再放 :has()（每个元素都做一遍 :has 判断是卡顿的主因），识别仍用 SBS，由脚本打标记 */
    SBS = sbarSel(); NOSB = ':not([data-fm-sbm]):not([data-fm-sbm] *)';
    if (!S.enabled) return '';
    const LS = 'div,span,p,li,a,em,i,q,u,s,del,blockquote,b,strong,small,pre,code,td,th,label,dd,dt,summary,font,mark,figcaption,ul,ol,section,article,center,.name_text,.mesIDDisplay,.timestamp,.mes_timer,.tokenCounterDisplay,.swipes-counter';
    const LW = 'div,span,p,li,a,em,i,q,u,s,del,blockquote,small,pre,code,td,th,label,dd,dt,summary,button,input,textarea,select,option,font,mark,figcaption,ul,ol,section,article,center,.name_text,.mesIDDisplay,.timestamp,.mes_timer,.tokenCounterDisplay,.swipes-counter';
    const GF = '*';
    const PT = 'p,span,em,i,u,b,strong,a,q,small,mark,font,del,s,li,td,th,label,blockquote';
    const IT = 'span,em,i,u,b,strong,a,q,small,mark,font,del,s,code';
    let thinV = null; const thinC = () => (thinV === null ? (thinV = (followVars() || { bg: '#ffffff' }).bg) : thinV);
    const sel = (b, d, x) => d ? `${b}${x},${b} :where(${d})${x}` : `${b}${x}`;
    const pse = (b, x, decl, list) => (list || PSE).map(p => `${b}${x}${p},${b} :where(*)${x}${p}`).join(',') + `{${decl}}\n`;
    const wrap = arr => arr.map(x => x + '!important').join(';');
    const grp = (g, base, o) => {
      const xb = XB + (o.sbar ? '' : NOSB);
      let css = '';
      const fam = famN(g), gsk = gStack(g.lang);
      const a = [];
      if (g.size != null) a.push(`font-size:${g.size}px`);
      if (g.lineHeight != null) a.push(`line-height:${g.lineHeight}`);
      if (g.ls != null) a.push(`letter-spacing:${g.ls}px`, `--fm-ls:${g.ls}px`);
      const wd = (g.weight != null ? weightDecls(g.weight) : []).concat(boostDecls(g, thinC));
      const act = !!fam || g.weight != null || g.bold || g.thin;
      const rs = ['-webkit-text-stroke:0', 'text-shadow:none', 'font-variation-settings:normal', 'font-stretch:normal', 'font-synthesis:weight style small-caps', 'font-optical-sizing:auto', 'font-kerning:auto', 'font-feature-settings:normal', 'font-variant:normal', 'font-size-adjust:none', 'paint-order:normal', '-webkit-text-fill-color:currentcolor', 'text-rendering:auto', '-webkit-font-smoothing:auto'];
      const wr = (fam && g.weight == null) ? ['font-weight:400'] : [];
      if (o.famDesc) {
        if (a.length) css += `${sel(base, '', xb)}{${wrap(a)}}\n`;
        const blk = [];
        if (fam) blk.push(`font-family:${fam}!important`);
        if (act) blk.push(wrap(rs));
        if (wd.length) blk.push(wrap(wd));   /* 同一个选择器，合并成一条规则（顺序不变，后面的声明照旧覆盖前面的） */
        if (blk.length) css += `${sel(base, o.famDesc, xb)}{${blk.join(';')}}\n`;
      } else {
        /* 美化里让字体变细 / 变粗 / 发光的写法（描边、阴影、可变字重）一并清掉，再套用管理器自己的粗细设置；字体和清除写在同一条规则里 */
        const st = [];
        if (fam) st.push(`font-family:${fam}!important`);
        if (act) st.push(wrap(rs));
        if (st.length) css += `${sel(base, '*', xb)}{${st.join(';')}}\n`;
        if (a.length) css += `${sel(base, LS, xb)}{${wrap(a)}}\n`;
      }
      /* filter / transform 只在聊天范围内清掉（全局范围会误伤美化顶栏按钮等靠 transform 定位的元素） */
      if (act && !o.famDesc) {
        /* 楼层顶部的名字 / 序号 / 时间等：美化常用 transform 给它们定位，不能被清掉，否则一换字体名字就移位 */
        const HD = '.name_text,.ch_name,.mesIDDisplay,.timestamp,.mes_timer,.tokenCounterDisplay,.swipes-counter', kp = `:not(:is(${HD})):not(:is(${HD}) *)`;
        css += `${base} :where(${PT})${xb}${kp}${o.textBase ? `,${base}${xb}${kp}` : ''}{filter:none!important;-webkit-filter:none!important}\n`;
        css += `${base} :where(${IT})${xb}${kp}{transform:none!important}\n`;
        if (o.textBase) css += `${R} #chat .mes${xb},${R} #chat .mes_block${xb}{filter:none!important;-webkit-filter:none!important}\n`;
      }
      { const lw = o.famDesc ? wr : wr.concat(wd); if (lw.length) css += `${sel(base, LW, xb + (o.famDesc ? ':not(:is(#extensions_settings,#extensions_settings2,#rm_extensions_block) *)' : ''))}{${wrap(lw)}}\n`; }
      const pd = [];
      if (fam) pd.push(`font-family:${fam}`);
      if (g.size != null && !o.famDesc) pd.push(`font-size:${g.size}px`);
      if (g.weight != null && !o.famDesc) pd.push(...weightDecls(g.weight));
      /* 行内元素（对话 / 斜体 / 粗体等）用了渐变色时，不能再给 ::first-line 写规则：
         Chromium 内核浏览器里只要段落有 ::first-line 样式，行内元素 background-clip:text 的渐变在「第一行」就画不出来，
         文字又是透明的，结果第一行整个消失。所以这种情况下只处理 ::before / ::after / ::first-letter */
      const gInl = CKEYS.some(k => { const x = gParse((EF.colors || {})[k]); return k === 'text' ? gWhole(x) : !!x.dir; });
      /* 弹窗提示左侧的图案常是美化用 ::before 画的图标字，全局字体不能盖掉它的字体和粗细 */
      if (pd.length) css += pse(base, o.famDesc ? xb + ':not(.toast)' : xb, wrap(pd), o.famDesc ? ['::before', '::after'] : (gInl ? ['::before', '::after', '::first-letter'] : null));
      if (g.para != null) css += `${base} p${xb}{margin-top:0!important;margin-bottom:${g.para}px!important}\n`;
      if (!fam && gsk) css += `${sel(base, '*', xb)}{font-family:${gsk},var(--mainFontFamily),system-ui,sans-serif!important}\n`;
      css += markerCss(g, base, xb);
      return css;
    };
    let css = '';
    const G = EF.g;
    const GG = Object.assign({}, G.global);
    const GT = EF.eye ? Object.assign({}, G.text, eyeParams()) : G.text;
    const GM = mergeG(GG), CH = mergeG(GG, G.chat), TX = mergeG(GG, G.chat, GT);
    const own = g => !!g.family || g.sys || Object.keys(g.lang || {}).length > 0 || g.bold || g.thin || ['size', 'lineHeight', 'para', 'ls', 'weight'].some(k => g[k] != null);
    const ownS = g => own(g) || g.sbar;
    if (GG.size != null) css += `${R} body{--mainFontSize:${GG.size}px!important}\n`;
    { const gf = famN(GM); if (gf) css += `${R}{--mainFontFamily:${gf}!important}\n`; }
    css += grp(GM, `${R} body`, { famDesc: GF, sbar: G.global.sbar });
    /* 全局字号：输入框 / 文本框 / 下拉框自带字号，不会继承 body，这里单独让世界书页面和选择框里的控件跟随 */
    if (GM.size != null) css += `${R} :is(#WorldInfo,#world_popup,.world_entry,.select2-container,.select2-dropdown) :is(input,textarea,select,.select2-selection__rendered,.select2-results__option,.select2-search__field)${X}{font-size:${GM.size}px!important}\n`;
    /* 扩展页：每个插件的名称（抽屉标题）统一成同一字号、同一粗细。插件自己写死的字号 / 字重在这里被压过 */
    if (GM.size != null || GM.weight != null) {
      const P = `${R} :is(#extensions_settings,#extensions_settings2,#rm_extensions_block)`, H = ':is(.inline-drawer-header,.inline-drawer-toggle)';
      const nm = `${P} ${H}${X},${P} ${H} *:not(.menu_button):not(.menu_button *):not(input):not(select):not(textarea):not(button)${X},${P} :is(h1,h2,h3,h4,h5,h6)${X}`;
      const d = [];
      if (GM.size != null) d.push(`font-size:${GM.size}px`);
      if (GM.weight != null) d.push(...weightDecls(GM.weight));
      if (d.length)   css += `${nm}{${wrap(d)}}\n`;
      /* 展开后的面板内容：字号统一成全局字号（插件自己写死的字号被压过；图标不受影响） */
      if (GM.size != null) css += `${P} .inline-drawer-content${X},${P} .inline-drawer-content *${X}{font-size:${GM.size}px!important}\n`;
    }
    css += grp(CH, `${R} #chat`, { sbar: G.chat.sbar });
    /* 聊天页字体带上顶栏底栏：只作用在 barFix 标记出的“文字元素”上，图标不动 */
    if (G.chat.bars) {
      const d = [], f = famN(CH);
      if (f) d.push(`font-family:${f}`, '-webkit-text-stroke:0', 'text-shadow:none', 'font-variation-settings:normal');
      if (CH.size != null) d.push(`font-size:${CH.size}px`);
      if (CH.lineHeight != null) d.push(`line-height:${CH.lineHeight}`);
      if (CH.ls != null) d.push(`letter-spacing:${CH.ls}px`);
      if (CH.weight != null) d.push(...weightDecls(CH.weight));
      d.push(...boostDecls(CH, thinC));
      if (d.length) {
        const at = a => `${R} body ${`[${a}]`.repeat(3)}`;
        css += `${at('data-fm-bar')}{${wrap(d)}}\n`;
        css += `${at('data-fm-bar')}::placeholder{${wrap(d)}}\n`;   /* 输入框占位文字要单独写 */
        css += `${at('data-fm-barb')}::before{${wrap(d)}}\n${at('data-fm-bara')}::after{${wrap(d)}}\n`;   /* 美化用伪元素写的文字 */
      }
    }
    if (CH.size != null) css += `${R} #chat{--mainFontSize:${CH.size}px!important}\n`;
    const T = `${R} #chat .mes_text`;
    const uM = ownS(G.user) ? mergeG(GG, G.chat, GT, G.user) : TX, cM = ownS(G.char) ? mergeG(GG, G.chat, GT, G.char) : TX;
    FAMS = { global: famN(GM), chat: famN(CH), text: famN(TX), user: famN(uM), char: famN(cM) };
    VALS = { global: GM, chat: CH, text: TX, user: uM, char: cM };
    css += grp(TX, T, { sbar: G.text.sbar, textBase: true });
    if (TX.size != null) css += `${T}{--mainFontSize:${TX.size}px!important}\n`;
    if (ownS(G.user)) css += grp(uM, `${R} #chat .mes[is_user="true"] .mes_text`, { sbar: G.user.sbar, textBase: true });
    if (ownS(G.char)) css += grp(cM, `${R} #chat .mes:not([is_user="true"]) .mes_text`, { sbar: G.char.sbar, textBase: true });
    /* 左右边距：聊天页 / 正文 / User / Char 不叠加。
       聊天页的边距铺在整个聊天区；正文（或 User / Char）设置了自己的边距时，正文就用自己的边距，
       并把聊天页那一层抵消掉（负外边距），其余部分仍然遵循聊天页。User / Char 覆盖正文。 */
    { const pv = g => (g && g.pad != null) ? g.pad : null, pc = pv(G.chat);
      if (pc != null) css += `${R} #chat${X}{padding-left:${pc}px!important;padding-right:${pc}px!important}\n`;
      const emit = (sel, p) => `${sel}${X}{padding-left:${p}px!important;padding-right:${p}px!important${pc != null ? `;margin-left:${-pc}px!important;margin-right:${-pc}px!important` : ''}}\n`;
      if (pv(G.text) != null) css += emit(`${R} #chat .mes_text`, pv(G.text));
      if (pv(G.user) != null) css += emit(`${R} #chat .mes[is_user="true"] .mes_text`, pv(G.user));
      if (pv(G.char) != null) css += emit(`${R} #chat .mes:not([is_user="true"]) .mes_text`, pv(G.char)); }
    /* 状态栏自己的字号 / 粗细：默认不跟随，填了才单独生效 */
    const sbs = (key, base) => { const g = G[key], d = []; { const sf = sbFamOf(key); if (sf) d.push(`font-family:${sf}`); } if (colOK(g.sbColor)) d.push(`color:${g.sbColor}`, '-webkit-text-fill-color:currentcolor'); if (g.sbSize != null) d.push(`font-size:${g.sbSize}px`); if (g.sbWeight != null) d.push(...weightDecls(g.sbWeight)); d.push(...boostDecls({ weight: g.sbWeight, bold: g.sbBold, thin: g.sbThin }, thinC)); return d.length ? `${base} [data-fm-sbm]${X},${base} [data-fm-sbm] :where(*)${X}{${wrap(d)}}\n` : ''; };
    css += sbs('global', `${R} body`) + sbs('chat', `${R} #chat`) + sbs('text', `${R} #chat .mes_text`) + sbs('user', `${R} #chat .mes[is_user="true"]`) + sbs('char', `${R} #chat .mes:not([is_user="true"])`);
    /* 小剧场：单独的背景 / 字体 / 颜色 / 字号 / 粗细，压过正文和状态栏的设置（属性选择器多写几次是为了提高优先级） */
    if (thOn()) {
      const th = S.th, TM = '[data-fm-th][data-fm-th][data-fm-th][data-fm-th]', d = [], f = resolveFamily(th.sys ? SYSV : th.family);
      if (f) d.push(`font-family:${f}`, '-webkit-text-stroke:0', 'text-shadow:none', 'font-variation-settings:normal');
      if (!th.auto && colOK(th.color)) d.push(`color:${th.color}`, '-webkit-text-fill-color:currentcolor');
      if (th.size != null) d.push(`font-size:${th.size}px`);
      if (th.weight != null) d.push(...weightDecls(th.weight));
      if (d.length) css += `${R} #chat .mes_text ${TM}${X},${R} #chat .mes_text ${TM} :where(*)${X}{${wrap(d)}}\n`;
      /* 伪元素（::before / ::after 里的文字）也一起改 */
      { const pd = d.filter(x => /^(font-family|font-weight|font-synthesis|color|-webkit-text-fill-color)/.test(x)); if (pd.length) css += `${R} #chat .mes_text ${TM}${X}::before,${R} #chat .mes_text ${TM}${X}::after,${R} #chat .mes_text ${TM} :where(*)${X}::before,${R} #chat .mes_text ${TM} :where(*)${X}::after{${wrap(pd)}}\n`; }
      if (th.auto) for (const k in THC) { const b = `${R} #chat .mes_text ${`[data-fm-thc="${k}"]`.repeat(4)}${X}`; css += `${b},${b}::before,${b}::after{color:${THC[k]}!important;-webkit-text-fill-color:currentcolor!important}\n`; }
      if (colOK(th.bg)) css += `${R} #chat .mes_text [data-fm-thb][data-fm-thb][data-fm-thb][data-fm-thb]${X}{background:${th.bg}!important}\n`;
    }
    let C = EF.colors;
    if (S.colorFollow) { const A = autoColors(); if (A) { C = Object.assign({}, A); for (const k of CKEYS) if (EF.colors[k]) C[k] = EF.colors[k]; } }
    const nsb = G.text.sbar ? '' : NOSB, xbT = XB + nsb, x2T = X2 + nsb;
    if (C.text) {
      const gt = gParse(C.text);
      if (gt.dir) {
        css += `${T}${x2T},${T} :where(p,li,a)${x2T}{${wrap(gDecls(gt))}}\n`;
        if (gWhole(gt)) {
          /* 整体渐变：段落内容套一层行内 <fm-g>，渐变按阅读顺序从第一个字铺到最后一个字 */
          GW.text = true;
          css += `${T} [data-fm-gwp="text"]${x2T}{background-image:none!important}\n`;
          css += `${T} fm-g[data-fm-gw="text"]${x2T}{${wrap(gDecls(gt).concat('-webkit-box-decoration-break:slice', 'box-decoration-break:slice'))}}\n`;
          css += `${T} fm-g[data-fm-gw="text"] a${x2T}{color:transparent!important;background-image:none!important}\n`;
        }
      }
      else css += `${T}${x2T},${T} :where(p,span,li,div,a)${x2T}{color:${C.text}!important;-webkit-text-fill-color:currentcolor!important;text-shadow:none!important}\n`;
    }
    for (const k of CKEYS) {
      if (k === 'text') continue;
      const c = C[k], x = EF.cx[k], fam = (() => { const f = resolveFamily(x.family), l = gStack(TX.lang); return f && l ? l + ',' + f : f; })();
      const d = [];
      const gc = gParse(c), c0 = gc.dir ? gc.c1 : c;
      if (c && !gc.dir) d.push('-webkit-text-fill-color:currentcolor', 'text-shadow:none');
      if (c) d.push('filter:none', '-webkit-filter:none');
      if (c) { d.push(`color:${c0}`); if (k === 'u' || k === 'del') d.push(`text-decoration-color:${c0}`); }
      if (fam) d.push(`font-family:${fam}`);
      if (x.size != null) d.push(`font-size:${x.size}px`);
      if (x.weight != null) d.push(...weightDecls(x.weight));
      d.push(...boostDecls(x, thinC));
      const gt = gc.dir ? { img: gCss(gc), c1: gc.c1 } : null;
      const lineFb = (!gc.dir && c0 && colOK(c0) ? c0 : '') || ((() => { const gx = gParse(C.text); return !gx.dir && C.text && colOK(C.text) ? C.text : ''; })());
      const f = EF.fx[k] || {};
      const lineOwn = !!(f.lgrad && f.line && f.line !== 'none');
      const tm = gc.dir === 'h' ? (gc.line ? 'line' : 'whole') : '', mm = f.grad === 'h' && f.mark && f.mark !== 'none' ? (f.gline ? 'line' : 'whole') : '';
      const split = k !== 'blockquote' && !!tm && !!mm && tm !== mm;
      d.push(...fxDecls(k, f, split ? null : gt, lineFb, lineOwn ? 'base' : ''));
      if (gt) {
        d.push('color:transparent');
        if (!EF.fx[k].lineColor) { d.push(`text-decoration-color:${gc.c1}`); if (/box/.test(EF.fx[k].line || '')) d.push(`border-color:${gc.c1}`); }
      }
      { const whole = split ? mm === 'whole' : (tm === 'whole' || mm === 'whole');
        if (whole && (lineOwn || !/box/.test(f.line || ''))) d.push('-webkit-box-decoration-break:slice', 'box-decoration-break:slice'); }
      /* 内层标签：划线 / 文字各自决定整体还是每行，互不影响 */
      { const inner = (tag, attr, decls, mode) => {
          const br = mode === 'line' ? 'clone' : 'slice';
          css += `${T} ${k === 'blockquote' ? 'blockquote ' : ''}${tag}[${attr}="${k}"]${x2T}{${wrap(decls.concat(`-webkit-box-decoration-break:${br}`, `box-decoration-break:${br}`))}}\n`;
        };
        if (lineOwn) { GW.l.add(k); inner('fm-l', 'data-fm-l', fxDecls(k, f, null, gc.dir ? gc.c1 : lineFb, 'line'), f.lline ? 'line' : 'whole'); }
        if (split) { GW.t.add(k); inner('fm-t', 'data-fm-t', gDecls(gc), tm); }
      }
      if (k === 'blockquote') {
        GW.ownBq = !!c;
        if (gWhole(gc)) {
          GW.bq = true;
          const d2 = fxDecls(k, f, null, lineFb, lineOwn ? 'base' : '');
          if (!d2.some(x => /^background(-image)?:/.test(x))) d2.push('background-image:none');
          css += `${T} blockquote [data-fm-gwp="blockquote"]${x2T}{${wrap(d2.concat('color:transparent'))}}\n`;
          css += `${T} blockquote fm-g[data-fm-gw="blockquote"]${x2T}{${wrap(gDecls(gc).concat('-webkit-box-decoration-break:slice', 'box-decoration-break:slice'))}}\n`;
        }
      }
      if (!d.length) continue;
      const sels = CEL[k].map(e => `${T} ${e}${xbT}`);
      if (k === 'blockquote') sels.push(`${T} blockquote :where(p,span,li)${X}${nsb}`);
      css += `${sels.join(',')}{${wrap(d)}}\n`;
    }
    { const fm = S.fmt || {};
      if (fm.mode === 'indent') {
        css += `${T}>p${X}${nsb}{text-indent:${fm.indent ?? 2}em!important}\n`;
        /* 聊天气泡等不跟随首行缩进：段落里的元素不继承缩进；以气泡开头的段落本身也不缩进 */
        css += `${T}>p${X}${nsb} :where(*){text-indent:0!important}\n`;
        css += `${T}>p[data-fm-noin][data-fm-noin]${X}${nsb}{text-indent:0!important}\n`;
      }
      else if (isCap(fm.mode)) for (const r of ['user', 'char']) {
        if (!fm.on[r]) continue;
        const c = fmFor(r);
          const cap = ['float:left', `font-size:var(--fm-dcs,${c.size ?? 3}em)`, 'line-height:var(--fm-dch,1)', 'margin:var(--fm-dct,0) .1em var(--fm-dcb,0) var(--fm-dcml,0)', 'padding:0', 'text-indent:0', 'letter-spacing:0', 'vertical-align:top'], ff = resolveFamily(c.family);
          if (c.weight != null) cap.push(...weightDecls(c.weight));
          if (c.italic) cap.push('font-style:italic');
          /* 整体渐变下首字是浮动块，吃不到渐变：没单独设颜色时用起点色，避免首字变透明 */
          { const tg = gParse((EF.colors || {}).text); if (!colOK(c.color) && gWhole(tg)) cap.push(`color:${tg.c1}`, '-webkit-text-fill-color:currentcolor'); }
          if (colOK(c.color)) cap.push(`color:${c.color}`, '-webkit-text-fill-color:currentcolor');
          if (ff) cap.push(`font-family:${ff}`);
          const capSel = `${R} #chat .mes${r === 'user' ? '[is_user="true"]' : ':not([is_user="true"])'} .mes_text ${'[data-fm-dc]'.repeat(4)}${X}${nsb}`;
          css += `${capSel}{${wrap(cap)}}\n`;
          /* 正文设置了字体 / 字号后，会连 ::first-letter / ::first-line 一起改；首字自己就是个浮动块，
             这两个伪元素会把首字的字体、字号盖回正文的。这里让它们直接继承首字本身的设置，首字的设置优先于其他一切 */
          const capP = ['font-size:inherit', 'font-family:inherit'];
          if (c.weight != null) capP.push('font-weight:inherit', 'font-synthesis:weight style');
          css += `${capSel}::first-letter,${capSel}::first-line,${capSel}::before,${capSel}::after{${wrap(capP)}}\n`;
      } }
    const rp = (S.resetProps || '').split(/[,\s]+/).filter(x => /^-?[a-z][a-z-]*$/.test(x));
    if (rp.length) css += `${T}${xbT},${T} :where(*)${xbT}{${rp.map(p => p + ':unset!important').join(';')}}\n`;
    css += `/*fm-sc ${GROUPS.map(k => (G[k].sbScale == null ? '' : G[k].sbScale) + '/' + (G[k].sbShrink == null ? '' : G[k].sbShrink)).join(',')}*/`;
    return css;
  }

  doc.documentElement.setAttribute('data-fm', '1');
  const styleEl = doc.createElement('style'); styleEl.id = 'fm-style'; doc.head.appendChild(styleEl);
  /* 第二份样式放进最先声明的 @layer：带 !important 的声明里，先声明的层级压过其它所有样式表（包括美化里的 @layer） */
  const langEl = doc.createElement('style'); langEl.id = 'fm-lang-style'; doc.head.appendChild(langEl);
  const topEl = doc.createElement('style'); topEl.id = 'fm-style-top'; topEl.textContent = '@layer fmtop;';
  doc.head.insertBefore(topEl, doc.head.firstChild);
  let sbDirty = true, scDirty = true, scGen = 0;
  const LAYER_OK = (() => { try { return typeof P.CSSLayerBlockRule !== 'undefined'; } catch (e) { return false; } })();
  let lastTop = null;
  let ifrGen = 0;

  /* ========== 标记：状态栏（data-fm-sbm）与其他插件面板（data-fm-ext） ==========
     样式里只用属性选择器排除它们，不再在每个元素上做 :has() / 长选择器判断，开全局字体时才不会卡 */
  /* 酒馆自己会临时挂到 body 上的东西（弹窗、提示、下拉框等），不当作插件面板 */
  const CORE_DYN = '.popup,dialog,.toast,#toast-container,.select2-container,.select2-dropdown,.tooltip,.zoomed_avatar_container,.draggable,[class^="ui-"],[class*=" ui-"],[id*="popup"],[id*="toast"]';
  const NOT_PANEL = new Set(['SCRIPT', 'STYLE', 'LINK', 'META', 'TEMPLATE', 'NOSCRIPT', 'BR', 'IFRAME']);
  const INITB = new Set(doc.body ? [...doc.body.children] : []);
  /* 小剧场：预设自带、通常在角色回复末尾的模块。自动识别 class / id / 标签名里带 theater、theatre、剧场 的块，
     以及标题（summary）里带「剧场」的折叠块；识别不准时可在颜色页填自定义选择器 */
  const TH_BASE = '小剧场,theater,theatre,[class*="theater" i],[class*="theatre" i],[class*="剧场"],[id*="theater" i],[id*="theatre" i],[id*="剧场"]';
  /* 某一方实际使用的首字设置：单独填过的项覆盖通用项 */
  const fmFor = r => { const b = S.fmt || {}, o = Object.assign({}, b); for (const [k, v] of Object.entries(b[r] || {})) if (v != null && v !== '') o[k] = v; return o; };
  const thOn = () => { const t = S.th; return !!(t && (t.family || t.color || t.bg || t.auto || t.sys || t.size != null || t.weight != null)); };
  let THCS = '';
  const thSelOK = () => { const x = ((S.th && S.th.sel) || '').trim(); if (!x) return ''; try { doc.querySelector(x); return x; } catch (e) { return ''; } };
  const TH_Q = TH_BASE + ',details';
  const thQ = () => TH_Q + (THCS ? ',' + THCS : '');
  const thQM = () => '.mes_text :is(' + TH_Q + ')' + (THCS ? ',' + THCS : '');
  const thHit = e => {
    try {
      if (THCS && e.matches(THCS)) return true;
      if (e.tagName === 'DETAILS') { const sm = e.querySelector(':scope > summary'); return /剧场|theat(er|re)/i.test((sm && sm.textContent) || ''); }
      return e.matches(TH_BASE);
    } catch (x) { return false; }
  };
  /* iframe 里的小剧场：外面看不到 iframe 里的 class / id，要进到里面找；找不到时，开头文字带「剧场」的整个 iframe 当作小剧场 */
  const thIn = d => {
    try {
      const r = [...d.querySelectorAll(thQ())].filter(thHit);
      if (!r.length && d.body && /剧场|theat(er|re)/i.test(d.body.textContent.replace(/\s+/g, '').slice(0, 30))) return [d.body];
      return r;
    } catch (x) { return []; }
  };
  /* 背景颜色要加在小剧场里面的 HTML 模块上（内嵌页面 / 正文块），不是加在外面的小剧场条目上 */
  function thBgMark(r) {
    try {
      r.querySelectorAll('[data-fm-thb]').forEach(e => e.removeAttribute('data-fm-thb'));
      let t = r.matches('iframe,.TH-render') ? [r] : [...r.querySelectorAll('iframe,.TH-render')];
      if (!t.length) t = [...r.children].filter(c => c.tagName !== 'SUMMARY');
      if (!t.length) t = [r];
      t.forEach(e => e.setAttribute('data-fm-thb', '1'));
    } catch (e) {}
  }
  function mkTh(n) {
    try {
      const rs = [];
      if (n.matches(thQM()) && thHit(n)) rs.push(n);
      n.querySelectorAll(thQM()).forEach(e => { if (thHit(e)) rs.push(e); });
      const up = n.closest && n.closest('[data-fm-th]'); if (up && !rs.includes(up)) rs.push(up);
      rs.forEach(r => { r.setAttribute('data-fm-th', '1'); thBgMark(r); });
    } catch (e) {}
  }
  function thMarkAll() {
    THCS = thSelOK();
    if (!S.enabled || !thOn()) { doc.querySelectorAll('[data-fm-th]').forEach(e => e.removeAttribute('data-fm-th')); doc.querySelectorAll('[data-fm-thb]').forEach(e => e.removeAttribute('data-fm-thb')); return; }
    const want = new Set();
    try { doc.querySelectorAll(thQM()).forEach(e => { if (thHit(e)) want.add(e); }); } catch (e) {}
    doc.querySelectorAll('[data-fm-th]').forEach(e => { if (!want.has(e)) e.removeAttribute('data-fm-th'); });
    want.forEach(e => { e.setAttribute('data-fm-th', '1'); });
    doc.querySelectorAll('[data-fm-thb]').forEach(e => e.removeAttribute('data-fm-thb'));
    want.forEach(thBgMark);
  }
  /* 文字颜色自动适应背景：逐个「有文字的元素」读出它实际看到的背景（自己的背景色 / 渐变，没有就往上一层层找，半透明会叠加），
     浅底用深字、深底用浅字。结果写成 data-fm-thc 标记，由样式表上色（iframe 里同理） */
  const relL = c => { const f = v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const gAvg = s => { const a = (String(s).match(/rgba?\([^)]*\)/g) || []).map(parseC).filter(c => c && c[3] > 0.5); return a.length ? [0, 1, 2].map(i => a.reduce((t, c) => t + c[i], 0) / a.length) : null; };
  const thEff = (win, base) => {
    const cache = new Map();
    const eff = e => {
      if (!e || e.nodeType !== 1) return base;
      let r = cache.get(e); if (r) return r;
      const cs = win.getComputedStyle(e);
      let c = parseC(cs.backgroundColor), a = c ? c[3] : 0;
      if (!(a > 0)) { c = gAvg(cs.backgroundImage); a = c ? 1 : 0; }
      r = a <= 0 ? eff(e.parentElement) : a >= 0.98 ? c : mixA(eff(e.parentElement), c, a);
      cache.set(e, r); return r;
    };
    return eff;
  };
  const thClr = d => {
    try {
      d.querySelectorAll('[data-fm-thc]').forEach(e => e.removeAttribute('data-fm-thc'));
      d.querySelectorAll('[data-fm-tco]').forEach(e => { e.style.setProperty('color', e.getAttribute('data-fm-tco'), 'important'); e.removeAttribute('data-fm-tco'); });
    } catch (x) {}
  };
  function thTint(roots, win, eff) {
    roots.forEach(r => [r, ...r.querySelectorAll('*')].forEach(e => {
      let w = '';
      if (!/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|IFRAME)$/.test(e.tagName) && (/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(e.tagName) || [...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim()))) {
        const cs = win.getComputedStyle(e);
        if (!/text/.test(cs.webkitBackgroundClip || cs.backgroundClip)) w = relL(eff(e)) > 0.195 ? 'd' : 'l';   /* 0.195：深 / 浅两种字色对比度相等的分界 */
      }
      if (w) { if (e.getAttribute('data-fm-thc') !== w) e.setAttribute('data-fm-thc', w); } else if (e.hasAttribute('data-fm-thc')) e.removeAttribute('data-fm-thc');
      /* 元素自己写死了行内 !important 颜色：样式表压不过，直接改写（原值记下，关闭时还原） */
      if (w && e.style && e.style.getPropertyPriority('color') === 'important' && e.style.getPropertyValue('color') !== THC[w]) {
        if (!e.hasAttribute('data-fm-tco')) e.setAttribute('data-fm-tco', e.style.getPropertyValue('color'));
        e.style.setProperty('color', THC[w], 'important');
      }
    }));
  }
  let thTinted = false;
  function thAuto() {
    if (!(S.enabled && S.th && S.th.auto)) { if (thTinted) { thClr(doc); thTinted = false; } return; }
    thTinted = true;
    const base = parseC((followVars() || {}).bg || '#ffffff') || [255, 255, 255, 1], eff = thEff(P, base);
    doc.querySelectorAll('[data-fm-thc]').forEach(e => { if (!e.closest('[data-fm-th]')) e.removeAttribute('data-fm-thc'); });
    doc.querySelectorAll('[data-fm-th]').forEach(r => {
      const sig = ifrGen + '|' + r.getElementsByTagName('*').length + '|' + r.textContent.length + '|' + eff(r.parentElement);
      if (r.__fmTs !== sig) { r.__fmTs = sig; thTint([r], P, eff); }
    });
  }
  let EXTCS = '', mkSig = '';
  /* 段评（rdpc）插件：正文段落末尾的评论数字和它弹出的面板，按「其他插件」处理——不套用管理器的字号 / 字体，并固定它原本的大小 */
  const RDPC = '[class*="rdpc" i],[id*="rdpc" i]';
  const extSelOK = () => { const x = (S.extSel || '').trim(); if (x) { try { doc.querySelector(x); return RDPC + ',' + x; } catch (e) {} } return RDPC; };
  const extBodyOk = n => { try { return n.nodeType === 1 && !INITB.has(n) && !NOT_PANEL.has(n.tagName) && !/^fm-/.test(n.id || '') && !n.matches(CORE_DYN); } catch (e) { return false; } };
  function mkSb(n) {
    try { if (n.matches(SBS)) n.setAttribute('data-fm-sbm', '1'); n.querySelectorAll(SBS).forEach(e => e.setAttribute('data-fm-sbm', '1')); } catch (e) {}
  }
  function mkExt(n, atBody) {
    try {
      if (atBody && extBodyOk(n)) n.setAttribute('data-fm-ext', '1');
      if (EXTCS) { if (n.matches(EXTCS)) n.setAttribute('data-fm-ext', '1'); n.querySelectorAll(EXTCS).forEach(e => e.setAttribute('data-fm-ext', '1')); }
    } catch (e) {}
  }
  /* 整页重新对一遍：多出来的补上，不再符合的去掉 */
  function sbMarkAll() {
    if (!S.enabled) { doc.querySelectorAll('[data-fm-sbm]').forEach(e => e.removeAttribute('data-fm-sbm')); return; }
    let all; try { all = new Set(doc.querySelectorAll(SBS)); } catch (e) { return; }
    doc.querySelectorAll('[data-fm-sbm]').forEach(e => { if (!all.has(e)) e.removeAttribute('data-fm-sbm'); });
    all.forEach(e => { if (!e.hasAttribute('data-fm-sbm')) e.setAttribute('data-fm-sbm', '1'); });
  }
  function extMarkAll() {
    EXTCS = extSelOK();
    if (!S.enabled) { doc.querySelectorAll('[data-fm-ext]').forEach(e => e.removeAttribute('data-fm-ext')); return; }
    const want = new Set();
    if (EXTCS) { try { doc.querySelectorAll(EXTCS).forEach(e => want.add(e)); } catch (e) {} }
    if (doc.body) for (const e of doc.body.children) if (extBodyOk(e)) want.add(e);
    doc.querySelectorAll('[data-fm-ext]').forEach(e => { if (!want.has(e)) e.removeAttribute('data-fm-ext'); });
    want.forEach(e => { if (!e.hasAttribute('data-fm-ext')) e.setAttribute('data-fm-ext', '1'); });
  }
  function markAll(force) {
    const sig = (S.enabled ? 1 : 0) + '|' + SBS + '|' + (S.extSel || '') + '|' + (thOn() ? 1 : 0) + '|' + ((S.th && S.th.sel) || '');
    if (!force && sig === mkSig) return;
    mkSig = sig; sbMarkAll(); extMarkAll(); thMarkAll();
  }

  /* 读「原本样式」要临时关掉本脚本的样式表（会让整页重算一次）。同一轮里多处要读时合并成一次开关 */
  let offN = 0, offHold = false, offPend = false;
  function sheetsOff() { if (offN++ === 0) { if (offPend) offPend = false; else { styleEl.disabled = true; topEl.disabled = true; } } }
  function sheetsOn() { if (offN > 0 && --offN === 0) { if (offHold) offPend = true; else { styleEl.disabled = false; topEl.disabled = false; } } }
  function sheetsFlush() { offHold = false; if (offN === 0 && offPend) { offPend = false; styleEl.disabled = false; topEl.disabled = false; } }

  /* 其他插件面板：把它「本来的」字体 / 字号等固定在面板根元素上，全局样式改了 body 的字体 / 字号变量也不会影响它 */
  const EP = ['font-family', 'font-size', 'font-weight', 'line-height', 'letter-spacing', '--mainFontSize', '--mainFontFamily'];
  let epTheme = null, epRe = 0;
  function extUnpin() {
    doc.querySelectorAll('[data-fm-ep]').forEach(e => { const l = e.getAttribute('data-fm-ep'); if (l && l !== '-') l.split(',').forEach(p => e.style.removeProperty(p)); e.removeAttribute('data-fm-ep'); });
  }
  function extFix() {
    if (!S.enabled) { if (epTheme !== null) { extUnpin(); epTheme = null; } return; }
    const th = curTheme();
    if (epTheme !== null && epTheme !== th) { extUnpin(); epRe = Date.now() + 1500; later(() => { try { inSoon(); } catch (e) {} }, 1600); }
    else if (epRe && Date.now() > epRe) { epRe = 0; extUnpin(); }
    epTheme = th;
    const todo = [...doc.querySelectorAll('[data-fm-ext]:not([data-fm-ep])')];
    if (!todo.length) return;
    const vals = [];
    sheetsOff();
    try { for (const e of todo) { const cs = P.getComputedStyle(e); vals.push(EP.map(p => String(cs.getPropertyValue(p) || '').trim())); } }
    finally { sheetsOn(); }
    todo.forEach((e, i) => {
      const set = [];
      EP.forEach((p, j) => { const v = vals[i][j]; if (v && !e.style.getPropertyValue(p)) { e.style.setProperty(p, v); set.push(p); } });
      e.setAttribute('data-fm-ep', set.length ? set.join(',') : '-');
    });
  }
  /* 段评（rdpc）的评论数字：段评脚本把它的字号写成「所在段落字号的百分比」（行内 !important，样式表压不过），
     所以正文字号一改大，数字也跟着变大。这里量出段落「原本」的字号和现在的字号，用 zoom 把数字缩放回原本大小。
     分两步：rdMeasure 在关掉样式表时量原本字号，rdApply 在样式表恢复后量现在的字号并写入 zoom */
  let rdGen = 0, rdTheme = null, rdPend = [];
  const rdPar = m => m.parentElement || m;
  function rdMeasure() {
    rdPend = [];
    const all = doc.querySelectorAll('#chat .rdpc-marker');
    if (!S.enabled) { all.forEach(m => { if (m.hasAttribute('data-fm-rg')) { m.style.removeProperty('zoom'); m.removeAttribute('data-fm-rg'); } }); return; }
    const th = curTheme(); if (rdTheme !== th) { rdTheme = th; rdGen++; }
    const todo = [...all].filter(m => m.getAttribute('data-fm-rg') !== String(rdGen));
    if (!todo.length) return;
    sheetsOff();
    try { rdPend = todo.map(m => [m, parseFloat(P.getComputedStyle(rdPar(m)).fontSize) || 0]); }
    finally { sheetsOn(); }
  }
  function rdApply() {
    const list = rdPend; rdPend = [];
    for (const [m, orig] of list) {
      if (!m.isConnected) continue;
      const cur = parseFloat(P.getComputedStyle(rdPar(m)).fontSize) || 0, z = orig && cur ? orig / cur : 1;
      if (Math.abs(z - 1) < 0.01) m.style.removeProperty('zoom'); else m.style.setProperty('zoom', z.toFixed(4), 'important');
      m.setAttribute('data-fm-rg', String(rdGen));
    }
  }
  function apply() {
    const cssAll = buildCSS();
    try { markAll(); } catch (x) {}
    try { ensureUsed(); } catch (x) {}
    try { ensureLang(); } catch (x) {}
    const top = '@layer fmtop;' + (cssAll ? `@layer fmtop{${cssAll}}` : '');
    if (top !== lastTop) {
      lastTop = top; sbDirty = true; scDirty = true; ifrGen++; rdGen++;
      /* 支持 @layer 时，只保留最高优先级的这一份（另一份重复的样式会让整页多做一遍样式计算） */
      const plain = LAYER_OK ? '' : cssAll;
      if (styleEl.textContent !== plain) styleEl.textContent = plain;
      topEl.textContent = top;
    }
    dcGen++; try { gwFix(); } catch (e) {} try { dcFix(); } catch (e) {} try { noinFix(); } catch (e) {} try { barFix(); } catch (e) {}
    try { inSoon(); } catch (e) {}
  }
  let applyT = 0;
  const applySoon = () => { clearTimeout(applyT); applyT = later(() => { applyT = 0; apply(); }, 320); };

  /* ========== 实时渲染开关 ==========
     开启：随改随渲染。
     关闭（默认）：输入颜色 / 数值、选择字体时只记下改动，等输入完成（失焦 / 点别处 / 退出选字体页 / 关面板）再渲染 */
  const pend = { a: false, t: false, el: null };
  let pendPick = null;   /* 实时渲染关闭时：已点选、但还没点「确认」的字体 */
  const liveApply = el => { if (S.live) applySoon(); else { pend.a = true; if (el) pend.el = el; } };
  const liveTheme = el => { if (S.live) theme(); else { pend.t = true; if (el) pend.el = el; } };
  const flushPend = () => {
    if (!pend.a && !pend.t) return;
    const a = pend.a, t = pend.t; pend.a = pend.t = false; pend.el = null;
    clearTimeout(applyT); applyT = 0;
    if (t) { try { theme(); } catch (x) {} }
    if (a) apply();
  };
  const onPendDown = ev => {
    if (!pend.a && !pend.t) return;
    let tg = ev.target; try { tg = ev.composedPath()[0] || tg; } catch (x) {}
    const el = pend.el, cc = el && el.closest ? el.closest('.fm-cc') : null;
    if (tg === el || (cc && cc.contains(tg))) return;
    flushPend();
  };

  /* ========== 强制覆盖：行内 !important 字体 + 同源 iframe 里的字体 ========== */
  const chainOf = el => {
    const mt = el.closest && el.closest('.mes_text');
    if (mt) { const m = mt.closest('.mes'); return [(m && m.getAttribute('is_user') === 'true') ? 'user' : 'char', 'text', 'chat', 'global']; }
    if (el.closest && el.closest('#chat')) return ['chat', 'global'];
    return ['global'];
  };
  const isSb = el => { try { return !!(el.closest && el.closest('[data-fm-sbm]')); } catch (x) { return false; } };
  const thVals = () => { const th = S.th, o = {}, f = resolveFamily(th.sys ? SYSV : th.family); if (f) o['font-family'] = f; if (th.size != null) o['font-size'] = th.size + 'px'; if (th.weight != null) o['font-weight'] = String(th.weight); return o; };
  const valsFor = el => {
    let v = valsFor0(el);
    try { if (S.enabled && thOn() && el.closest && el.closest('[data-fm-th]')) { const o = thVals(); if (Object.keys(o).length) v = Object.assign({}, v || {}, o); } } catch (x) {}
    return v;
  };
  const valsFor0 = el => {
    const ch = chainOf(el), g0 = (EF || S).g;
    let key = ch[0], sbv = null;
    if (isSb(el)) {
      key = ch.find(k => g0[k].sbar);
      const ks = ch.find(k => g0[k].sbSize != null), kw = ch.find(k => g0[k].sbWeight != null), kf = ch.find(k => g0[k].sbFamily || g0[k].sbSys), kc = ch.find(k => colOK(g0[k].sbColor));
      if (!key && !ks && !kw && !kf && !kc) return null;
      sbv = {}; if (ks) sbv['font-size'] = g0[ks].sbSize + 'px'; if (kw) sbv['font-weight'] = String(g0[kw].sbWeight);
      if (kf) { const sf = sbFamOf(kf); if (sf) sbv['font-family'] = sf; } if (kc) sbv['color'] = g0[kc].sbColor;
    }
    const v = {};
    if (key) {
      const g = VALS[key], fam = FAMS[key];
      if (!g) return sbv;
      if (fam) v['font-family'] = fam;
      const keep = el.matches && el.matches('em,i,b,strong,q,blockquote,u,del,s,strike,code,pre,h1,h2,h3,h4,h5,h6,sub,sup,small');
      if (!keep) {
        if (g.size != null) v['font-size'] = g.size + 'px';
        if (g.weight != null) v['font-weight'] = String(g.weight);
        if (g.lineHeight != null) v['line-height'] = String(g.lineHeight);
        if (g.ls != null) v['letter-spacing'] = g.ls + 'px';
        if (fam && v['font-weight'] == null) v['font-weight'] = '400';
      }
    }
    return sbv ? Object.assign(v, sbv) : v;
  };
  const OVP = ['font-family', 'font-size', 'font-weight', 'line-height', 'letter-spacing'];
  /* 行内 style 里带 !important 的字体 / 字号 / 粗细 / 行高 / 字距：元素自带的行内样式连 @layer 也压不过，只能直接改写 */
  function inlineFix(roots) {
    const SEL = '[style*="font"], [style*="line-height"], [style*="letter-spacing"], [data-fm-ov]';
    let list;
    if (roots) {
      /* 增量：只扫刚新增的节点及其子孙，不再每次全文档扫描 */
      const seen = new Set();
      for (const r of roots) { try { if (!r.isConnected) continue; if (r.matches(SEL)) seen.add(r); r.querySelectorAll(SEL).forEach(n => seen.add(n)); } catch (x) {} }
      list = [...seen];
    } else list = doc.querySelectorAll(SEL);
    list.forEach(n => {
      try {
        if (n.closest('#fm-panel,#fm-btn,#fm-wand,[data-fm-ext]') || n.hasAttribute('data-fm-tp')) return;
        let saved = {}; const raw = n.getAttribute('data-fm-ov');
        if (raw) { try { saved = JSON.parse(raw); } catch (x) {} if (!saved || typeof saved !== 'object') saved = {}; }
        const want = S.enabled ? valsFor(n) : null;
        let ch = false;
        for (const p of OVP) {
          if (p === 'font-size' && n.hasAttribute('data-fm-sc')) continue;
          const w = want && want[p];
          if (!w) { if (saved[p]) { n.style.setProperty(p, saved[p][0], saved[p][1]); delete saved[p]; ch = true; } continue; }
          if (saved[p]) { if (n.style.getPropertyValue(p) !== w || n.style.getPropertyPriority(p) !== 'important') n.style.setProperty(p, w, 'important'); continue; }
          if (n.style.getPropertyPriority(p) !== 'important' && n.style.getPropertyPriority('font') !== 'important') continue;
          if (n.matches('.fa,[class*="fa-"]')) continue;
          saved[p] = [n.style.getPropertyValue(p), n.style.getPropertyPriority(p)];
          n.style.setProperty(p, w, 'important'); ch = true;
        }
        if (ch || raw) { if (Object.keys(saved).length) n.setAttribute('data-fm-ov', JSON.stringify(saved)); else n.removeAttribute('data-fm-ov'); }
      } catch (x) {}
    });
  }
  const ifrCache = new Map();
  async function fontCssFor(e) {
    if (e.kind === 'url') return `@font-face{font-family:${JSON.stringify(e.family)};src:url(${JSON.stringify(e.url)})}`;
    if (e.kind === 'file') {
      if (!ifrCache.has(e.id)) {
        let v = mem.get(e.id); if (!v) { try { v = await idbGet(e.id); } catch (x) {} }
        if (!v) return '';
        ifrCache.set(e.id, `@font-face{font-family:${JSON.stringify(e.family)};src:url(${P.URL.createObjectURL(new P.Blob([v]))})}`);
      }
      return ifrCache.get(e.id);
    }
    return (e.links || []).map(l => `@import url(${JSON.stringify(l)});`).join('') + (e.styles || []).map(onlyFace).join('\n');
  }
  let ifrBusy = false;
  async function iframeFix() {
    if (ifrBusy) return; ifrBusy = true;
    try {
      const th = S.enabled && thOn() ? S.th : null, auto = !!(th && th.auto), tv = th ? thVals() : {};
      const fixC = th && !th.auto && colOK(th.color) ? th.color : '', bg = th && colOK(th.bg) ? th.bg : '';
      const base = parseC((followVars() || {}).bg || '#ffffff') || [255, 255, 255, 1];
      const NF = ':not(.fa):not([class*="fa-"])';
      const dc = o => Object.entries(o).map(([p, v]) => `${p}:${v}!important`).join(';') + (o['font-family'] ? ';-webkit-text-stroke:0!important;text-shadow:none!important;font-variation-settings:normal!important' : '');
      for (const f of doc.querySelectorAll('#chat iframe')) {
        /* 加载监听放在最前面：iframe 刚建好、里面还是空白页时也要挂上，否则要等好几秒才会改到字体 */
        if (!f.dataset.fmL) { f.dataset.fmL = '1'; f.addEventListener('load', () => { try { inSoon(); } catch (x) {} }); }
        let d = null; try { d = f.contentDocument; } catch (x) {}
        if (!d || !d.head) continue;
        const st = d.getElementById('fm-ifr-style'), key = d.getElementsByTagName('*').length + '|' + ifrGen + '|' + S.fonts.length;
        if (f.__fmK === key && (!f.__fmY || st)) continue;
        const vals0 = S.enabled ? valsFor(f) : null, inTh = !!(th && f.closest('[data-fm-th]'));
        const inner = th && !inTh ? thIn(d) : [], roots = inTh ? [d.body] : inner;
        const vals = Object.assign({}, vals0 || {}), sv = {};
        if (inTh && fixC) { vals.color = fixC; vals['-webkit-text-fill-color'] = 'currentcolor'; }
        if (inner.length) { Object.assign(sv, tv); if (fixC) { sv.color = fixC; sv['-webkit-text-fill-color'] = 'currentcolor'; } }
        const nv = Object.keys(vals).length, ns = Object.keys(sv).length, tint = auto && roots.length > 0;
        d.querySelectorAll('[data-fm-ith]').forEach(e => e.removeAttribute('data-fm-ith'));
        if (!nv && !ns && !tint && !(roots.length && bg)) {
          if (st) st.remove(); if (f.__fmTc) { thClr(d); f.__fmTc = 0; }
          f.__fmK = key; f.__fmY = 0; continue;
        }
        inner.forEach(e => e.setAttribute('data-fm-ith', '1'));
        const fam = (vals['font-family'] || '') + (sv['font-family'] || ''), m = fam.match(/FM-[a-z0-9]+/g) || [];
        let css = '';
        for (const e of S.fonts) { if (e.kind === 'css' || e.kind === 'html' ? famOf(e).some(n => fam.includes(`"${n}"`)) : m.includes(e.family)) css += await fontCssFor(e) + '\n'; }
        for (const e of BI.values()) { if (famOf(e).some(n => fam.includes(`"${n}"`))) css += await fontCssFor(e) + '\n'; }
        if (fam.includes('FM-L-')) css += LANGCSS + '\n';
        if (fam.includes('FM-num')) css += NUMFACE + '\n';
        /* @import 必须排在所有规则前面，多个字体拼在一起时把它们统一提到最前，否则后面的会被浏览器丢掉 */
        const imps = []; css = css.replace(/@import url\("(?:[^"\\]|\\.)*"\);/g, x => (imps.push(x), ''));
        /* 规则放进最先声明的 @layer：带 !important 时先声明的层压过页面里所有样式表（不管选择器多具体） */
        let rules = '';
        if (nv) { rules += `html body,html body :where(*)${NF}${inTh ? '' : ':not(i)'}{${dc(vals)}}`; if (inTh) rules += `html body :where(*)${NF}::before,html body :where(*)${NF}::after{${dc(vals)}}`; }
        if (inTh && bg) rules += `html,html body{background:${bg}!important}`;
        if (inner.length) {
          const b = 'html [data-fm-ith][data-fm-ith]';
          if (ns) rules += `${b}${NF},${b} :where(*)${NF},${b}::before,${b}::after,${b} :where(*)${NF}::before,${b} :where(*)${NF}::after{${dc(sv)}}`;
          if (bg) rules += `${b}{background:${bg}!important}`;
        }
        if (tint) for (const k in THC) { const b = `html ${`[data-fm-thc="${k}"]`.repeat(2)}${NF}`; rules += `${b},${b}::before,${b}::after{color:${THC[k]}!important;-webkit-text-fill-color:currentcolor!important}`; }
        css = '@layer fmtop;\n' + imps.join('') + css + (rules ? `@layer fmtop{${rules}}` : '');
        /* 页面里元素自己写死的行内样式（带 !important 的字体 / 字号 / 粗细 / 颜色）样式表压不过，直接改写 */
        if (roots.length) {
          const iv = inTh ? vals : sv, els = inTh ? [...d.querySelectorAll('[style]')] : inner.flatMap(r => [r, ...r.querySelectorAll('[style]')]);
          els.forEach(e => { if (!e.style) return; if (e.style.getPropertyValue('font')) e.style.removeProperty('font'); for (const p of ['font-family', 'font-size', 'font-weight', 'color']) if (iv[p] && e.style.getPropertyValue(p)) e.style.setProperty(p, iv[p], 'important'); });
        }
        let sty = st; if (!sty) { sty = d.createElement('style'); sty.id = 'fm-ifr-style'; d.head.appendChild(sty); }
        if (sty.textContent !== css) sty.textContent = css;
        if (d.head.firstChild !== sty) d.head.insertBefore(sty, d.head.firstChild);
        if (tint) { const w = f.contentWindow; thTint(roots, w, thEff(w, thEff(P, base)(f))); f.__fmTc = 1; } else if (f.__fmTc) { thClr(d); f.__fmTc = 0; }
        f.__fmK = d.getElementsByTagName('*').length + '|' + ifrGen + '|' + S.fonts.length; f.__fmY = 1;
      }
    } catch (x) {} finally { ifrBusy = false; }
  }
  let inT = 0, mo = null, moTry = 0, dead = false, inCost = 0, lastRun = 0, fullNext = true;
  const inRoots = new Set();
  /* 状态栏不同步时：状态栏会从上层元素继承管理器的字体，所以把它「本来的字体」固定到它自己身上 */
  function sbFix() {
    if (sbDirty) { doc.querySelectorAll('[data-fm-sb]').forEach(e => { const l = e.getAttribute('data-fm-sb'); if (l && l !== '-') l.split(',').forEach(p => e.style.removeProperty(p)); e.removeAttribute('data-fm-sb'); }); sbDirty = false; }
    if (!S.enabled || !EF) return;
    let roots = [];
    try { roots = [...doc.querySelectorAll('[data-fm-sbm]')].filter(e => e.tagName !== 'IFRAME' && !e.hasAttribute('data-fm-sb') && !(e.parentElement && e.parentElement.closest('[data-fm-sbm]')) && !e.closest('#fm-panel')); } catch (x) { return; }
    const todo = [];
    for (const e of roots) {
      const ch = chainOf(e), key = ch[0], g = VALS[key];
      if (!g || ch.some(k => EF.g[k].sbar)) { e.setAttribute('data-fm-sb', '-'); continue; }
      const props = [];
      if (FAMS[key]) props.push('font-family');
      if (g.size != null) props.push('font-size');
      if (FAMS[key] || g.weight != null) props.push('font-weight');
      if (g.lineHeight != null) props.push('line-height');
      if (g.ls != null) props.push('letter-spacing');
      if (!props.length) { e.setAttribute('data-fm-sb', '-'); continue; }
      todo.push([e, props]);
    }
    if (!todo.length) return;
    const vals = [];
    sheetsOff();
    try { for (const [e, props] of todo) { const cs = P.getComputedStyle(e); vals.push(props.map(p => cs.getPropertyValue(p))); } }
    finally { sheetsOn(); }
    todo.forEach(([e, props], i) => { const set = []; props.forEach((p, j) => { if (!e.style.getPropertyValue(p) && vals[i][j]) { e.style.setProperty(p, vals[i][j]); set.push(p); } }); e.setAttribute('data-fm-sb', set.length ? set.join(',') : '-'); });
  }

  /* 状态栏字号「等比例放大」：状态栏里的文字本来就有大有小（大标题、小标题……），不能统一设成同一个字号，
     所以逐个元素读出它现在的字号，再乘以倍数写回去；设置一变就先还原再重算 */
  const SC_SKIP = new Set(['SCRIPT', 'STYLE', 'LINK', 'META', 'TEMPLATE', 'NOSCRIPT', 'BR', 'IFRAME']);
  function scRestore(e) {
    const raw = e.getAttribute('data-fm-sc'); e.removeAttribute('data-fm-sc');
    if (raw == null) return;
    let a; try { a = JSON.parse(raw); } catch (x) { return; }
    if (!Array.isArray(a) || e.style.getPropertyValue('font-size') !== a[2]) return;
    if (a[0]) e.style.setProperty('font-size', a[0], a[1]); else e.style.removeProperty('font-size');
  }
  function sbScaleFix() {
    if (scDirty) { doc.querySelectorAll('[data-fm-sc]').forEach(scRestore); scGen++; scDirty = false; }
    if (!S.enabled || !EF || !GROUPS.some(k => EF.g[k].sbScale != null || EF.g[k].sbShrink != null)) return;
    let roots;
    try { roots = [...doc.querySelectorAll('[data-fm-sbm]')].filter(e => !SC_SKIP.has(e.tagName) && !(e.parentElement && e.parentElement.closest('[data-fm-sbm]')) && !e.closest('#fm-panel')); } catch (x) { return; }
    for (const root of roots) {
      const g0 = EF.g, gk = chainOf(root).find(k => g0[k].sbScale != null || g0[k].sbShrink != null), k = gk ? (g0[gk].sbScale != null ? g0[gk].sbScale : 1 / g0[gk].sbShrink) : null;
      const all = root.getElementsByTagName('*'), sig = scGen + '|' + k + '|' + all.length;
      if (root.__fmSc === sig) continue;
      const list = [root, ...all];
      list.forEach(e => { if (e.hasAttribute('data-fm-sc')) scRestore(e); });
      root.__fmSc = sig;
      if (!k || k === 1) continue;
      const els = list.filter(e => !SC_SKIP.has(e.tagName) && (e.namespaceURI !== 'http://www.w3.org/2000/svg' || /^(svg|text|tspan|textPath)$/.test(e.tagName)));
      const sizes = els.map(e => parseFloat(P.getComputedStyle(e).fontSize));
      els.forEach((e, i) => {
        const px = sizes[i]; if (!(px > 0)) return;
        const prev = [e.style.getPropertyValue('font-size'), e.style.getPropertyPriority('font-size')];
        e.style.setProperty('font-size', (px * k).toFixed(2) + 'px', 'important');
        prev.push(e.style.getPropertyValue('font-size'));
        e.setAttribute('data-fm-sc', JSON.stringify(prev));
      });
    }
  }

  /* ========== 顶栏锁定：全局字号只管内容，不改顶栏（美化顶栏的按钮常按字号换算位置，字号一变就会错位） ========== */
  const TP_PROPS = ['font-size', '--mainFontSize'];
  let tpSig = '', tpT = 0;
  function tpClear() {
    doc.querySelectorAll('[data-fm-tp]').forEach(n => { TP_PROPS.forEach(p => n.style.removeProperty(p)); n.removeAttribute('data-fm-tp'); });
  }
  function topFix(again) {
    const holder = doc.getElementById('top-settings-holder'), bar = doc.getElementById('top-bar');
    if (!holder && !bar) return;
    const want = !!(S.enabled && EF && EF.g && EF.g.global && EF.g.global.size != null);
    if (!want) { if (tpSig) { tpClear(); tpSig = ''; } return; }
    const sig = (lastTop || '') + '|' + curTheme();
    const missing = holder ? !holder.hasAttribute('data-fm-tp') : !bar.hasAttribute('data-fm-tp');
    if (sig === tpSig && !missing) return;
    const changed = sig !== tpSig;
    tpSig = sig;
    tpClear();
    const read = el => { const cs = P.getComputedStyle(el); return [cs.getPropertyValue('font-size'), cs.getPropertyValue('--mainFontSize').trim()]; };
    const panels = holder ? [...holder.querySelectorAll('.drawer-content')] : [];
    const targets = [...doc.querySelectorAll('#top-bar,#top-settings-holder,#top-settings-holder .drawer,#top-settings-holder .drawer-toggle,#top-settings-holder .drawer-icon')];
    const pv = panels.map(read);
    let tv = [];
    sheetsOff();
    try { tv = targets.map(read); } finally { sheetsOn(); }
    const put = (el, v) => { if (v[0]) el.style.setProperty('font-size', v[0], 'important'); if (v[1]) el.style.setProperty('--mainFontSize', v[1], 'important'); el.setAttribute('data-fm-tp', '1'); };
    targets.forEach((el, i) => put(el, tv[i]));
    panels.forEach((el, i) => put(el, pv[i]));
    if (changed && !again) { clearTimeout(tpT); tpT = later(() => { tpSig = ''; try { topFix(true); } catch (x) {} }, 1200); }
  }
  /* inSoon()：整页重扫；inSoon([节点…])：只扫这些新增节点。
     间隔随上一轮耗时自适应（越慢越稀），并放进浏览器空闲时间执行 */
  const inSoon = roots => {
    if (Array.isArray(roots)) { for (const r of roots) inRoots.add(r); } else fullNext = true;
    if (inT) return;
    const wait = Math.min(3000, Math.max(250, inCost * 8));
    inT = later(() => { idle(runIn); }, wait);
  };
  /* 首字下沉：大字浮动在段落左上角，顶端对齐第一行文字（不是第一行的行框），底部补到整数行，
     这样正文才会整齐地绕着它排。第一个有字的段落如果在状态栏里，跳过它去找真正的正文 */
  const isCap = m => m === 'drop' || m === 'hang';
  /* 首字悬挂：整段左侧让出首字的宽度，首字挂在这块空白里，所有行都排在首字右侧 */
  const dcUnhang = p => { if (!p || !p.hasAttribute('data-fm-dch')) return; p.removeAttribute('data-fm-dch'); ['padding-left', 'display', 'text-indent'].forEach(k => p.style.removeProperty(k)); };
  const dcHang = (p, sp) => {
    dcUnhang(p);
    const w = sp.getBoundingClientRect().width + (parseFloat(P.getComputedStyle(sp).marginRight) || 0); if (!w) return;
    const pad = parseFloat(P.getComputedStyle(p).paddingLeft) || 0;
    p.setAttribute('data-fm-dch', '1');
    p.style.setProperty('padding-left', (pad + w) + 'px', 'important');
    p.style.setProperty('display', 'flow-root', 'important');   /* 段落太短时也把首字包在本段里 */
    p.style.setProperty('text-indent', '0', 'important');
    sp.style.setProperty('--fm-dcml', -w + 'px');
  };
  const dcSkip = '[data-fm-sbm],[data-fm-ext],[data-fm-th],details,iframe';
  const dcHid = 'style,script,noscript,template,textarea,svg';
  const dcNode = p => {
    const w = doc.createTreeWalker(p, 4, { acceptNode: x => (x.nodeValue.trim() && !(x.parentElement && x.parentElement.closest(dcHid))) ? 1 : 3 });
    return w.nextNode();
  };
  let dcGen = 0, lastFull = 0, lastLook = '';
  /* 美化指纹：主题名 + 页面里样式表的总长度（不含本脚本的），变了就立刻整页重扫 */
  const lookSig = () => { let n = 0; doc.querySelectorAll('style:not([id^="fm-"])').forEach(e => { n += e.textContent.length; }); return curTheme() + '|' + n + '|' + doc.body.className; };
  const dcUnwrap = sp => { const par = sp.parentNode; if (!par) return; const q = sp.closest('p'); dcUngap(q); dcUnhang(q); while (sp.firstChild) par.insertBefore(sp.firstChild, sp); sp.remove(); par.normalize(); };
  /* 量这一段的字号 / 行高，算出大字的字号、上边距、下边距：
     大字顶端对齐第一行文字，占满「下沉行数」行；只填行数 = 自动按行数定字号；只填大小 = 行数自动；都填 = 字号按大小、至少占满行数 */
  const dcMeasure = sp => {
    try {
      const p = sp.closest('p'); if (!p) return;
      const m = p.closest('.mes'), fm = fmFor(m && m.getAttribute('is_user') === 'true' ? 'user' : 'char'), cs = P.getComputedStyle(p);
      const f = parseFloat(cs.fontSize) || 16; let h = parseFloat(cs.lineHeight); if (!(h > 0)) h = f * 1.5;
      const top = Math.max(0, (h - f) / 2), hasN = fm.size != null && fm.size > 0, hasL = fm.lines != null && fm.lines >= 1;
      let lines = hasL ? Math.min(12, Math.max(1, Math.round(fm.lines))) : 2, big;
      if (hasN) big = fm.size * f; else big = (lines - 1) * h + f;
      lines = Math.max(lines, Math.ceil((top + big) / h - 0.02));
      const bot = lines * h - top - big - h * 0.35;
      sp.style.setProperty('--fm-dch', big + 'px');
      sp.style.setProperty('--fm-dct', top + 'px');
      sp.style.setProperty('--fm-dcb', bot + 'px');
      if (hasN) sp.style.removeProperty('--fm-dcs'); else sp.style.setProperty('--fm-dcs', big + 'px');
      sp.__dcg = dcGen; sp.__dcl = lines; sp.__dch = h;
      dcFit(sp);
    } catch (e) {}
  };
  /* 第一段行数比大字少（下一段会绕到大字旁边）时，去掉两段之间的间距，让两行紧挨着。
     用行内 !important 写入，美化和段距设置都压不过 */
  const dcGap = (el, sides) => { if (!el) return; sides.forEach(k => { el.style.setProperty('margin-' + k, '0', 'important'); el.style.setProperty('padding-' + k, '0', 'important'); }); };
  const dcUngap = p => {
    if (!p || !p.hasAttribute('data-fm-dcp')) return;
    p.removeAttribute('data-fm-dcp');
    for (const [el, k] of [[p, 'bottom'], [p.nextElementSibling, 'top']]) if (el) { el.style.removeProperty('margin-' + k); el.style.removeProperty('padding-' + k); }
  };
  const dcFit = sp => {
    try {
      const p = sp.closest('p'); if (!p || !sp.__dcl) return;
      if (S.fmt.mode === 'hang') { dcUngap(p); dcHang(p, sp); return; }
      dcUnhang(p); sp.style.removeProperty('--fm-dcml');
      const h = p.getBoundingClientRect().height; if (!h) return;
      if (h < (sp.__dcl - 0.5) * sp.__dch) { p.setAttribute('data-fm-dcp', '1'); dcGap(p, ['bottom']); dcGap(p.nextElementSibling, ['top']); }
      else dcUngap(p);
    } catch (e) {}
  };
  /* 正文段落：必须是消息正文的顶层 <p>，并且不在状态栏 / 其他插件 / 小剧场 / 折叠块里。
     状态栏里常见 <div><p>…</p></div> 这种写法，不算正文，所以只认顶层的 p */
  const dcBody = (mt, p) => {
    try {
      if (!p || p.parentElement !== mt) return false;
      if (p.closest(dcSkip)) return false;
      if (p.closest(SBS)) return false;
      return true;
    } catch (e) { return false; }
  };
  const dcWrap = mt => {
    try {
      const ex = mt.querySelector('[data-fm-dc]');
      const me = mt.closest('.mes');
      if (!S.fmt.on[me && me.getAttribute('is_user') === 'true' ? 'user' : 'char']) { if (ex) dcUnwrap(ex); return; }
      if (ex) {
        if (dcBody(mt, ex.closest('p'))) { if (ex.__dcg !== dcGen) dcMeasure(ex); else dcFit(ex); return; }
        dcUnwrap(ex);   /* 之前误加在状态栏等非正文里的，撤掉重找 */
      }
      let p = null, n = null;
      for (const x of mt.children) {
        if (x.tagName === 'BLOCKQUOTE' && dcNode(x)) return;   /* 开头是引用块：不做首字下沉 */
        if (x.tagName !== 'P') continue;
        const t = dcNode(x); if (!t) continue;
        if (!dcBody(mt, x)) continue;
        p = x; n = t; break;
      }
      if (!p || !n) return;
      const m = /^(\s*)([“"‘'「『（《〈【(\[]*[^\s])/u.exec(n.nodeValue); if (!m) return;
      const mid = m[1].length ? n.splitText(m[1].length) : n;
      if (mid.length > m[2].length) mid.splitText(m[2].length);
      const sp = doc.createElement('span'); sp.setAttribute('data-fm-dc', '1');
      mid.parentNode.insertBefore(sp, mid); sp.appendChild(mid);
      dcMeasure(sp);
    } catch (e) {}
  };
  const dcClr = () => doc.querySelectorAll('[data-fm-dc]').forEach(dcUnwrap);
  /* 首行缩进：标记“本身是气泡”或“以气泡 / 图片开头”的段落 */
  const isBox = el => {
    if (/^(IMG|VIDEO|AUDIO|IFRAME|SVG|TABLE|DIV|BUTTON)$/i.test(el.tagName)) return true;
    const c = P.getComputedStyle(el);
    return !['inline', 'none', 'contents', 'ruby'].includes(c.display) || c.backgroundImage !== 'none' || !/^(transparent|rgba\(.*,\s*0\))$/.test(c.backgroundColor);
  };
  const noinMark = mt => {
    /* 判断气泡要看美化原本的样式：关掉本脚本样式，免得把自己加的渐变 / 涂色当成气泡 */
    let off = false;
    try { for (const p of mt.children) {
      if (p.tagName !== 'P') continue;
      try {
        const sig = ifrGen + '|' + p.childNodes.length + '|' + p.textContent.length;
        if (p.__fmNi === sig) continue;
        p.__fmNi = sig;
        if (!off) { sheetsOff(); off = true; }
        const c = P.getComputedStyle(p);
        let box = c.display !== 'block' || c.backgroundImage !== 'none' || !/^(transparent|rgba\(.*,\s*0\))$/.test(c.backgroundColor);
        /* 沿着开头一层层往里找，直到碰到文字 */
        for (let n = p.firstChild; n && !box;) {
          if (n.nodeName === 'FM-G') { n = n.firstChild; continue; }
          if (n.nodeType === 8 || (n.nodeType === 3 && !n.nodeValue.trim())) { n = n.nextSibling; continue; }
          if (n.nodeType !== 1) break;
          if (isBox(n)) box = true; else n = n.firstChild;
        }
        if (box !== p.hasAttribute('data-fm-noin')) p.toggleAttribute('data-fm-noin', box);
      } catch (e) {}
    } } finally { if (off) sheetsOn(); }
  };
  function noinFix(roots) {
    if (!(S.enabled && S.fmt && S.fmt.mode === 'indent')) return;
    const set = new Set();
    if (!roots) doc.querySelectorAll('#chat .mes_text').forEach(m => set.add(m));
    else roots.forEach(r => { try { const m = r.closest && r.closest('.mes_text'); if (m) set.add(m); if (r.querySelectorAll) r.querySelectorAll('.mes_text').forEach(x => set.add(x)); } catch (e) {} });
    set.forEach(noinMark);
  }
  /* 顶栏底栏：只标记直接带文字的元素和输入框；图标类名、图标字符都跳过 */
  const BARS = '#top-bar,#top-settings-holder,#extensionTopBar,#form_sheld';
  /* 伪元素里写的是文字才算（含字母 / 汉字 / 数字）；图标字体、符号、emoji 装饰一律不算 */
  const pseudoText = (el, ps) => {
    const c = P.getComputedStyle(el, ps), v = c.content || '';
    return /^["']/.test(v) && /[\p{L}\p{N}]/u.test(v) && !/awesome|icon|material|symbol/i.test(c.fontFamily);
  };
  function barFix(roots) {
    const on = !!(S.enabled && (EF || S).g.chat.bars);
    /* 增量刷新时，只有顶栏底栏里（设置抽屉除外）有新内容才重扫 */
    if (on && roots && !roots.some(r => r.closest && r.closest(BARS) && !r.closest('.drawer-content'))) return;
    const keep = { 'data-fm-bar': new Set(), 'data-fm-barb': new Set(), 'data-fm-bara': new Set() };
    const skip = '.drawer-content,.popup,#fm-panel,#fm-btn,#fm-wand,svg', key = on ? ifrGen + '|' + lookSig() : '';
    const visit = el => {
      try {
        const k = key + '|' + el.id + '|' + el.getAttribute('class');
        if (el.__fmPk !== k) { el.__fmPk = k; el.__fmPb = pseudoText(el, '::before'); el.__fmPa = pseudoText(el, '::after'); }
        if (el.__fmPb) keep['data-fm-barb'].add(el);
        if (el.__fmPa) keep['data-fm-bara'].add(el);
        if (el.matches('.fa,[class*="fa-"],[class*="material-"]')) return;
        const text = el.matches('textarea,select,input:not([type]),input[type="text"],input[type="search"]')
          || [...el.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim() && !/^[\s\uE000-\uF8FF]+$/.test(n.nodeValue));
        if (text) keep['data-fm-bar'].add(el);
      } catch (e) {}
    };
    if (on) doc.querySelectorAll(BARS).forEach(root => {
      /* 设置抽屉里元素很多又用不到：整棵跳过 */
      const w = doc.createTreeWalker(root, 1, { acceptNode: e => e.matches(skip) ? 2 : 1 });
      for (let el = root; el; el = w.nextNode()) visit(el);
    });
    for (const k in keep) {
      doc.querySelectorAll(`[${k}]`).forEach(el => { if (!keep[k].has(el)) el.removeAttribute(k); });
      keep[k].forEach(el => { if (!el.hasAttribute(k)) el.setAttribute(k, '1'); });
    }
  }
  let dcOn = false;
  function dcFix(roots) {
    if (!(S.enabled && S.fmt && isCap(S.fmt.mode))) { if (dcOn) { dcClr(); dcOn = false; } return; }
    const full = !dcOn || !roots, set = new Set(); dcOn = true;
    if (full) doc.querySelectorAll('#chat .mes_text').forEach(m => set.add(m));
    else roots.forEach(r => { try { const m = r.closest && r.closest('.mes_text'); if (m) set.add(m); if (r.querySelectorAll) r.querySelectorAll('.mes_text').forEach(x => set.add(x)); } catch (e) {} });
    set.forEach(dcWrap);
  }
  /* 整体渐变的包裹层 <fm-g>：只包正文里的段落 / 列表项 */
  let gwOn = false;
  const gwInner = el => [...el.children].find(c => c.tagName === 'FM-G');
  const gwUnwrap = el => { const w = gwInner(el); if (w) { while (w.firstChild) el.insertBefore(w.firstChild, w); w.remove(); } el.removeAttribute('data-fm-gwp'); };
  const gwKind = el => {
    if (el.closest(dcSkip) || el.closest(SBS)) return '';
    if (el.querySelector(':scope > :is(div,table,pre,ul,ol,p,blockquote,details,section,iframe,hr,h1,h2,h3,h4,h5,h6), :scope > fm-g > :is(div,table,pre,ul,ol,p,blockquote,details,section,iframe,hr)')) return '';
    if (GW.ownBq && el.closest('blockquote')) return GW.bq ? 'blockquote' : '';
    return GW.text ? 'text' : '';
  };
  const gwMark = mt => {
    mt.querySelectorAll('p,li').forEach(el => {
      try {
        const kind = gwKind(el);
        if (!kind || !el.firstChild) { if (el.hasAttribute('data-fm-gwp')) gwUnwrap(el); return; }
        let w = gwInner(el);
        if (!w) { w = doc.createElement('fm-g'); while (el.firstChild) w.appendChild(el.firstChild); el.appendChild(w); }
        else if (el.childNodes.length > 1) {   /* 流式输出时新追加的内容也收进来 */
          const first = w.firstChild;
          while (el.firstChild !== w) w.insertBefore(el.firstChild, first);
          while (w.nextSibling) w.appendChild(w.nextSibling);
        }
        if (w.getAttribute('data-fm-gw') !== kind) w.setAttribute('data-fm-gw', kind);
        if (el.getAttribute('data-fm-gwp') !== kind) el.setAttribute('data-fm-gwp', kind);
      } catch (e) {}
    });
  };
  /* 样式元素（对话 / 斜体…）里的内层：<fm-l> 画划线，<fm-t> 画文字渐变 */
  const fxSlot = (el, tag, attr, k) => {
    let w = [...el.children].find(c => c.tagName === tag.toUpperCase());
    if (!k) { if (w) { while (w.firstChild) el.insertBefore(w.firstChild, w); w.remove(); } return null; }
    if (!w) { w = doc.createElement(tag); while (el.firstChild) w.appendChild(el.firstChild); el.appendChild(w); }
    else if (el.childNodes.length > 1) { const first = w.firstChild; while (el.firstChild !== w) w.insertBefore(el.firstChild, first); while (w.nextSibling) w.appendChild(w.nextSibling); }
    if (w.getAttribute(attr) !== k) w.setAttribute(attr, k);
    return w;
  };
  const fxWrap = mt => {
    for (const k of new Set([...GW.l, ...GW.t])) {
      const sel = k === 'blockquote' ? 'blockquote p, blockquote li' : CEL[k].join(',');
      mt.querySelectorAll(sel).forEach(el => {
        try {
          if (!el.firstChild || el.closest(dcSkip) || el.closest(SBS)) return;
          let host = el;
          if (k === 'blockquote') host = gwInner(el) || el;
          if (GW.l.has(k)) host = fxSlot(host, 'fm-l', 'data-fm-l', k);
          if (GW.t.has(k)) fxSlot(host, 'fm-t', 'data-fm-t', k);
        } catch (e) {}
      });
    }
  };
  const fxUnwrap = (root, all) => root.querySelectorAll('fm-l,fm-t').forEach(w => {
    const k = w.getAttribute(w.tagName === 'FM-L' ? 'data-fm-l' : 'data-fm-t');
    if (!all && (w.tagName === 'FM-L' ? GW.l : GW.t).has(k)) return;
    while (w.firstChild) w.parentNode.insertBefore(w.firstChild, w); w.remove();
  });
  const gwClr = () => { fxUnwrap(doc, true); doc.querySelectorAll('[data-fm-gwp]').forEach(gwUnwrap); };
  function gwFix(roots) {
    if (!(S.enabled && GW.l && (GW.text || GW.bq || GW.l.size || GW.t.size))) { if (gwOn) { gwClr(); gwOn = false; } return; }
    const full = !gwOn || !roots, set = new Set(); gwOn = true;
    if (full) doc.querySelectorAll('#chat .mes_text').forEach(m => set.add(m));
    else roots.forEach(r => { try { const m = r.closest && r.closest('.mes_text'); if (m) set.add(m); if (r.querySelectorAll) r.querySelectorAll('.mes_text').forEach(x => set.add(x)); } catch (e) {} });
    set.forEach(m => { if (full) fxUnwrap(m, false); gwMark(m); fxWrap(m); });
  }
  function runIn() {
    inT = 0;
    if (dead) return;
    if (doc.hidden) { fullNext = true; return; }
    const full = fullNext || inRoots.size > 150;
    const roots = full ? null : [...inRoots];
    fullNext = false; inRoots.clear();
    if (full) lastFull = Date.now();
    const t0 = P.performance.now();
    try { inlineFix(roots); } catch (x) {} try { gwFix(roots); } catch (x) {} try { dcFix(roots); } catch (x) {} try { noinFix(roots); } catch (x) {} try { barFix(roots); } catch (x) {} try { lgFix(); } catch (x) {}
    if (full) { try { markAll(true); } catch (x) {} }
    /* 需要读「原本样式」的几项放在一起，只关一次样式表 */
    offHold = true;
    try { try { sbFix(); } catch (x) {} try { extFix(); } catch (x) {} try { topFix(); } catch (x) {} try { rdMeasure(); } catch (x) {} }
    finally { sheetsFlush(); }
    try { rdApply(); } catch (x) {}
    try { thAuto(); } catch (x) {}
    try { sbScaleFix(); } catch (x) {} try { iframeFix(); } catch (x) {}
    inCost = P.performance.now() - t0; lastRun = Date.now();
  }
  function watchChat() {
    const c = doc.getElementById('chat');
    if (!c || !doc.body) { if (++moTry < 30) later(watchChat, 1000); return; }
    const mine = n => { try { const el = n && n.nodeType === 1 ? n : (n && n.parentElement); return !!(el && el.closest && el.closest('#fm-panel,#fm-btn,#fm-wand,#fm-ext-settings')); } catch (x) { return false; } };
    try {
      mo = new P.MutationObserver(ms => {
        try {
          const add = []; let any = false;
          for (const m of ms) {
            if (!m.addedNodes.length) continue;   /* 纯删除不需要处理 */
            if (mine(m.target)) continue;
            any = true;
            const inChat = !!(m.target.closest && m.target.closest('#chat')), atBody = m.target === doc.body;
            for (const n of m.addedNodes) if (n.nodeType === 1) { add.push(n); if (S.enabled) { mkSb(n); if (thOn()) mkTh(n); if (!inChat) mkExt(n, atBody); else if (EXTCS) mkExt(n, false); } }
            if (LGACT.size) { try { const mt = m.target.closest && m.target.closest('.mes_text'); if (mt) lgDirty.add(mt); } catch (x) {} }
          }
          if (any) inSoon(add);
        } catch (x) { inSoon(); }
      });
      mo.observe(doc.body, { childList: true, subtree: true });
    } catch (x) {}
    inSoon();
  }
  const ifrT = P.setInterval(() => {
    try {
      if (doc.hidden) return;
      /* 自愈：扩展页入口 / 魔棒入口如果被别的插件或主题清掉了，自动补回来 */
      try { if (typeof addExtEntry === 'function' && !doc.getElementById('fm-ext-settings')) addExtEntry(); } catch (x) {}
      try { if (typeof addWand === 'function' && !doc.getElementById('fm-wand')) addWand(); } catch (x) {}
      if (Date.now() - lastRun < 4000) return; const sig = lookSig(), changed = sig !== lastLook; lastLook = sig;
      inSoon(!changed && Date.now() - lastFull < 30000 ? [] : undefined);
    } catch (x) {}
  }, 5000);

  /* ========== 界面样式（无阴影 / 无模糊） ========== */
  const ui = doc.createElement('style'); ui.id = 'fm-ui-style';
  const UICSS = `
  #fm-btn{position:fixed;left:0;top:0;z-index:99998;width:var(--bs,44px);height:var(--bs,44px);display:none;align-items:center;justify-content:center;cursor:pointer;user-select:none;-webkit-user-select:none;touch-action:none;color:var(--bfg,#18181b);opacity:var(--bop,1);-webkit-tap-highlight-color:transparent}
  #fm-btn svg{position:relative;width:var(--bis,50%);height:var(--bis,50%);display:block;pointer-events:none;color:var(--bic,var(--bfg,#18181b))}
  #fm-btn svg.bgs{position:absolute;left:0;top:0;width:100%;height:100%}
  #fm-btn .bgs *{fill:var(--bbg,#fff);stroke:var(--bring,#e4e4e7);stroke-width:1px;stroke-linejoin:round;vector-effect:non-scaling-stroke}
  #fm-btn.nb .bgs *{stroke:none}
  #fm-btn i{position:absolute;right:-1px;top:-1px;width:5px;height:5px;border-radius:50%;background:var(--boff,#c4c4cb);border:1px solid var(--bdb,var(--bbg,#fff));box-sizing:content-box}
  #fm-btn.ndb i{border:0}
  #fm-btn.on i{background:var(--bon,#18181b)}
  #fm-panel{position:fixed;left:0;top:0;z-index:99999;display:none;flex-direction:column;width:330px;max-width:calc(100vw - 8px);background:var(--bg);color:var(--fg);border:1px solid var(--line);border-radius:18px;overflow:hidden;font-family:var(--pff,system-ui,-apple-system,sans-serif)!important;font-size:var(--fs,13px)!important;line-height:1.45!important;letter-spacing:normal!important;font-weight:400!important;text-align:left;font-style:normal!important;text-rendering:optimizeLegibility;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;filter:none;opacity:1;-webkit-text-stroke:0!important}
  #fm-panel.fm-dragging{will-change:transform}
  #fm-panel,#fm-panel *{box-sizing:border-box;-webkit-tap-highlight-color:transparent;text-shadow:none!important;-webkit-text-stroke:0!important}
  #fm-panel [hidden]{display:none!important}
  #fm-panel svg{width:1.2em;height:1.2em;display:block;flex-shrink:0;pointer-events:none}
  #fm-panel input,#fm-panel button,#fm-panel textarea,#fm-panel select{font:inherit;color:inherit;margin:0;letter-spacing:inherit}
  #fm-panel button{cursor:pointer;border:1px solid var(--line);background:var(--card);color:var(--fg);border-radius:10px;padding:.55em .9em;line-height:1.2;-webkit-appearance:none;appearance:none}
  #fm-panel input[type=text],#fm-panel input[type=number],#fm-panel input[data-num],#fm-panel textarea,#fm-panel select{width:100%;padding:.6em .75em;border:1px solid var(--line);border-radius:10px;background:var(--fld);color:var(--fg);outline:none;-webkit-appearance:none;appearance:none;-webkit-user-select:text;user-select:text}
  #fm-panel select,#fm-panel select:hover,#fm-panel select:focus,#fm-panel select:active{background-color:var(--selbg,var(--fld))!important;border-color:var(--selln,var(--line))!important;border-radius:14px!important;color:var(--fg)!important;-webkit-text-fill-color:var(--fg)!important;color-scheme:normal}
  #fm-panel select option{background:var(--card);color:var(--fg)}
  #fm-panel select{-webkit-user-select:none;user-select:none;padding-right:1.8em;background-image:linear-gradient(45deg,transparent 50%,var(--sub) 50%),linear-gradient(135deg,var(--sub) 50%,transparent 50%);background-position:calc(100% - 1.05em) 55%,calc(100% - .75em) 55%;background-size:.3em .3em,.3em .3em;background-repeat:no-repeat}
  #fm-panel input[type=number]{-moz-appearance:textfield}
  #fm-panel input[type=number]::-webkit-outer-spin-button,#fm-panel input[type=number]::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
  #fm-panel input:focus,#fm-panel textarea:focus,#fm-panel select:focus{border-color:var(--act)}
  #fm-panel input::placeholder,#fm-panel textarea::placeholder{color:var(--ph)!important;opacity:1!important;-webkit-text-fill-color:var(--ph)!important}
  #fm-panel input::-webkit-input-placeholder,#fm-panel textarea::-webkit-input-placeholder{color:var(--ph)!important;opacity:1!important;-webkit-text-fill-color:var(--ph)!important}
  #fm-panel input::-moz-placeholder,#fm-panel textarea::-moz-placeholder{color:var(--ph)!important;opacity:1!important}
  #fm-panel input[data-num]:focus::placeholder,#fm-panel input[type=number]:focus::placeholder{color:transparent!important;opacity:0!important;-webkit-text-fill-color:transparent!important}
  #fm-panel textarea{resize:none;min-height:6em;line-height:1.4;display:block}
  #fm-panel textarea.s{min-height:3.6em}
  #fm-panel #fm-file,#fm-panel #fm-file2{position:absolute;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none}

  .fm-top{display:flex;align-items:center;gap:.3em;padding:.7em .6em .6em .95em;cursor:grab;touch-action:none;flex-shrink:0}
  .fm-title{font-size:1.2em;font-weight:600!important;letter-spacing:.04em!important;flex:1;white-space:nowrap}
  #fm-panel .fm-ib{width:2.3em;height:2.3em;padding:0;display:flex;align-items:center;justify-content:center;border:0;background:transparent;border-radius:50%;color:var(--fg);flex-shrink:0}
  #fm-panel .fm-ib.sm{width:2em;height:2em;color:var(--sub)}
  #fm-panel .fm-ib:active{background:var(--inp)}
  #fm-panel .fm-pill{display:flex;align-items:center;gap:.3em;padding:.38em .7em;border-radius:999px;background:var(--inp);border:0;color:var(--fg);font-size:.92em;flex-shrink:0}
  #fm-panel .fm-pill svg{width:1.1em;height:1.1em}
  .fm-sw{width:2.7em;height:1.55em;border-radius:1em;background:var(--track);position:relative;cursor:pointer;flex-shrink:0;margin-right:.3em}
  .fm-sw::after{content:"";position:absolute;top:.15em;left:.15em;width:1.25em;height:1.25em;border-radius:50%;background:var(--card)}
  .fm-sw.on{background:var(--acc)}
  .fm-sw.on::after{left:1.3em;background:var(--on)}

  .fm-tabs{display:flex;gap:.15em;margin:0 .8em .7em;padding:.2em;background:var(--inp);border-radius:12px;flex-shrink:0}
  .fm-tabs>span{flex:1;display:flex;flex-direction:row;flex-wrap:nowrap;align-items:center;justify-content:center;gap:.35em;padding:.5em 0;border-radius:9px;color:var(--sub);cursor:pointer;font-weight:500;border:1px solid transparent;white-space:nowrap;line-height:1}
  .fm-tabs>span.on{background:var(--card);color:var(--fg);border-color:var(--line)}
  .fm-tabs svg{width:1.15em!important;height:1.15em!important;display:block}
  .fm-tabs em{display:block;font-style:normal;line-height:1.15;position:relative;top:.07em}
  .fm-body{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;padding:0 .8em 2.6em;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;scrollbar-width:none;-ms-overflow-style:none}
  .fm-body::-webkit-scrollbar{display:none;width:0;height:0}
  .fm-rz{position:absolute;right:0;bottom:0;width:2.2em;height:2.2em;touch-action:none;z-index:5;cursor:nwse-resize}

  .fm-seg{display:flex;border:1px solid var(--line);border-radius:11px;overflow:hidden;margin-bottom:.7em;background:var(--card)}
  .fm-seg span{flex:1;text-align:center;padding:.5em 0;cursor:pointer;color:var(--sub)}
  .fm-seg span.on{background:var(--acc);color:var(--on);font-weight:600}
  .fm-card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:.15em .9em;margin-bottom:.7em}
  .fm-card.pad{padding:.8em .9em}
  .fm-lb{font-size:.82em;color:var(--sub);margin:.9em .3em .4em;letter-spacing:.06em}
  .fm-hint{font-size:.8em;color:var(--sub);margin:-.3em .3em .7em;line-height:1.5}
  .fm-sel{display:flex;align-items:center;gap:.6em;padding:.75em .9em;border:1px solid var(--line);background:var(--card);border-radius:14px;margin-bottom:.5em;cursor:pointer}
  .fm-sel .fl{flex-shrink:0;font-weight:400}
  .fm-sel .fp{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--sub);text-align:right;font-size:.98em}
  .fm-sel svg{color:var(--sub)}
  .fm-sel.mini{padding:.55em .8em;margin:.3em 0 .9em;border-radius:11px}
  #fm-panel .fm-bar2{box-sizing:border-box;height:calc(2.95em + 2px);min-height:calc(2.95em + 2px);max-height:calc(2.95em + 2px);flex:none;padding-top:0;padding-bottom:0;overflow:hidden}
  #fm-panel .fm-rstc{justify-content:center}
  #fm-panel .fm-rstc .fl{position:relative;display:block;text-align:center}
  #fm-panel .fm-rstc .fl svg{position:absolute;right:100%;top:50%;transform:translateY(-50%);margin-right:.5em}
  #fm-panel .fm-bar3{box-sizing:border-box;height:calc(2.95em + 2px);padding-top:0;padding-bottom:0;display:flex;align-items:center}
  #fm-panel .fm-bar3 .fm-prw{width:100%;padding:0}
  #fm-panel .fm-bar1{box-sizing:border-box;height:calc(2.85em + 2px);padding-top:0;padding-bottom:0;display:flex;align-items:center}
  #fm-panel .fm-bar1 .fm-prw{width:100%;padding:0}

  .fm-prw{display:flex;align-items:center;gap:.5em;padding:.5em 0;border-top:1px solid var(--line)}
  .fm-prw:first-child{border-top:0}
  .fm-prw .fm-pl{flex:1;min-width:0}
  .fm-sbf{cursor:pointer}
  .fm-sbf .fm-pl{flex:0 0 auto}
  .fm-sbf .fp{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--sub);text-align:right}
  .fm-sbf svg{color:var(--sub);flex-shrink:0}
  .fm-seg.fm-sbseg{margin:.1em 0 .6em}
  .fm-pl i{font-style:normal;font-size:.8em;color:var(--sub);margin-left:.35em}
  #fm-panel .fm-prw input[data-num],#fm-panel .fm-prw input[type=number]{width:5.2em;padding:.4em .3em;text-align:center;flex-shrink:0}
  #fm-panel .fm-mini{display:inline-flex;align-items:center;gap:.3em;padding:.32em .7em;border-radius:999px;font-size:.88em;background:transparent;color:var(--sub);flex-shrink:0;white-space:nowrap}
  #fm-panel .fm-mini svg{width:1em;height:1em}
  .fm-ci{border-top:1px solid var(--line);padding:.1em 0}
  .fm-ci:first-child{border-top:0}
  .fm-c{display:flex;align-items:center;gap:.5em;padding:.5em 0}
  .fm-c .pv{flex:1;min-width:0;font-weight:600}
  .fm-c .fm-pl{flex:1;min-width:0}
  .fm-c .pv.em{font-style:italic}.fm-c .pv.strong{font-weight:800!important}
  .fm-c .pv.u{text-decoration:underline}.fm-c .pv.del{text-decoration:line-through}
  .fm-c .pv.code{font-family:ui-monospace,Menlo,Consolas,monospace}
  .fm-c .pv.blockquote{border-left:3px solid var(--line);padding-left:.4em}
  .fm-more{padding:0 0 .5em}
  .fm-cc{display:flex;align-items:center;gap:.5em;padding:.28em .85em .28em .3em;background:var(--fld);border:1px solid var(--line);border-radius:999px;flex-shrink:0}
  .fm-cc:focus-within{border-color:var(--act)}
  .fm-dot{position:relative;display:block;width:1.55em;height:1.55em;border-radius:50%;border:1px solid var(--line);overflow:hidden;flex-shrink:0;cursor:pointer;background:var(--card)}
  .fm-dot.unset{background:repeating-linear-gradient(135deg,var(--card) 0 .22em,var(--track) .22em .34em)}
  .fm-dot input{position:absolute;left:-6px;top:-6px;width:calc(100% + 12px);height:calc(100% + 12px);opacity:0;cursor:pointer;border:0;padding:0}
  #fm-panel .fm-cc input[type=text]{width:5.6em;padding:0;border:0;background:transparent;border-radius:0;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.95em}

  .fm-links{display:flex;gap:.4em;margin-bottom:.7em;flex-wrap:wrap}
  .fm-links a{display:flex;align-items:center;gap:.3em;padding:.45em .7em;white-space:nowrap;border:1px solid var(--line);border-radius:999px;background:var(--card);color:var(--fg)!important;text-decoration:none;font-size:.92em}
  .fm-links svg{width:1em!important;height:1em!important;color:var(--sub)}
  .fm-drop{display:flex;flex-direction:column;align-items:center;gap:.3em;padding:1.3em .5em;border:1.5px dashed var(--line);border-radius:12px;cursor:pointer;color:var(--fg);background:var(--fld);margin:.7em 0;text-align:center}
  .fm-drop svg{width:1.8em!important;height:1.8em!important;color:var(--fg)}
  .fm-drop b{font-weight:600}
  .fm-drop .fmt{font-size:.86em;color:var(--fg);opacity:.72}
  #fm-panel .fm-pri{display:flex;align-items:center;justify-content:center;gap:.5em;width:100%;margin-top:.7em;padding:.75em;background:var(--acc);color:var(--on);border-color:transparent;font-weight:600;border-radius:12px}
  #fm-panel .fm-pri:disabled{opacity:.5}
  #fm-panel .fm-btn.block{display:flex;align-items:center;justify-content:center;gap:.5em;width:100%}
  .fm-msg{font-size:.9em;margin-top:.6em;min-height:1.2em;color:var(--sub);word-break:break-all}
  .fm-msg.err{color:var(--dng)}.fm-msg.ok{color:var(--fg)}
  .fm-srow{display:flex;align-items:center;gap:.4em;margin-bottom:.5em}
  #fm-panel .fm-ebtn{flex-shrink:0;align-self:stretch;padding:0 .95em;border:1px solid var(--line);border-radius:10px;background:var(--fld);color:var(--fg);line-height:1.2;white-space:nowrap}
  .fm-n{font-weight:400;margin-left:.6em;opacity:.75}
  #fm-panel .fm-rsall{display:flex;align-items:center;justify-content:center;gap:.5em;width:100%;margin:.2em 0 .6em;padding:0 .7em;box-sizing:border-box;height:calc(2.85em + 2px);background:var(--card);color:var(--sub);border-radius:12px}
  #fm-panel .fm-pri.fm-trn:disabled{opacity:1}
  .fm-trn i{display:inline-block;font-style:normal;animation:fmwave 1s ease-in-out infinite}
  @keyframes fmwave{0%,100%{transform:translateY(0);opacity:.5}50%{transform:translateY(-.2em);opacity:1}}
  .fm-search{position:relative;flex:1;min-width:0}
  .fm-search>svg{position:absolute;left:.7em;top:50%;margin-top:-.55em;width:1.1em!important;height:1.1em!important;color:var(--sub)}
  #fm-panel .fm-search input{padding-left:2.2em;padding-right:2.4em}
  #fm-panel .fm-search .fm-x{position:absolute;right:.25em;top:50%;margin-top:-1em;width:2em;height:2em;padding:0;border:0;background:transparent;color:var(--sub);display:flex;align-items:center;justify-content:center;border-radius:50%}
  #fm-panel .fm-search .fm-x svg{width:1em!important;height:1em!important}
  .fm-gh{display:flex;align-items:center;justify-content:space-between;font-size:.82em;color:var(--sub);margin:.9em .3em .3em;letter-spacing:.06em}
  .fm-gh.fold{cursor:pointer;padding:.25em 0}
  .fm-gh svg{width:1.1em!important;height:1.1em!important}
  .fm-empty{text-align:center;color:var(--sub);padding:1.2em 0}
  .fm-pk{display:flex;align-items:center;gap:.2em;margin-bottom:.5em;font-weight:600}
  .fm-pkt{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

  #fm-panel .fm-langbtn{display:flex;align-items:center;gap:.5em;width:100%;padding:.55em .8em;border-radius:11px;margin-bottom:.5em;text-align:left}
  .fm-langbtn svg{color:var(--sub)}
  .fm-langbtn .t{font-weight:600}
  .fm-langbtn .cur{flex:1;min-width:0;text-align:right;color:var(--sub);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .fm-lm{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:.7em;margin-bottom:.5em}
  .fm-lgs{display:flex;flex-wrap:wrap;gap:.4em}
  .fm-lg{display:inline-flex;align-items:center;padding:.3em .75em;border:1px solid var(--line);border-radius:999px;color:var(--sub);cursor:pointer;white-space:nowrap;background:transparent}
  .fm-lg.on{background:var(--acc);color:var(--on);border-color:var(--acc)}
  .fm-trr{display:flex;align-items:center;gap:.6em;margin-bottom:.5em}
  .fm-trr>span{flex-shrink:0;width:4.6em;color:var(--sub)}
  .fm-tbox .fm-pri{margin-top:.2em;padding:.6em}
  .fm-lm .fm-hint{margin:.6em 0 0}
  .fm-prow{display:flex;gap:.4em;margin-bottom:.5em}
  #fm-panel .fm-sbtn{flex-shrink:0;padding:.45em .9em;border-radius:10px}
  .fm-svl{margin-bottom:.5em}
  .fm-sv{display:flex;align-items:center;gap:.3em;padding:.45em .3em .45em .7em;border:1px solid var(--line);border-radius:10px;margin-bottom:.3em;cursor:pointer;background:var(--card)}
  .fm-sv.on{border-color:var(--act)}
  .fm-sv .t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  #fm-panel .fm-sv .fm-ib{width:1.8em;height:1.8em;color:var(--sub)}

  .fm-fi{border:1px solid transparent;border-radius:12px;padding:.1em .5em;margin-bottom:.1em}
  .fm-fi.sel,.fm-fi.open{border-color:var(--act);background:var(--card)}
  .fm-fi.open:not(.sel){border-color:var(--line)}
  .fm-fr{display:flex;align-items:center;gap:.4em;padding:.3em 0;cursor:pointer;min-height:2.4em}
  .fm-fr .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:500}
  .fm-fr>svg{width:1.1em!important;height:1.1em!important}
  .fm-pvt{font-size:1.12em;line-height:1.4;padding:.1em .1em .35em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

  .fm-li{border-top:1px solid var(--line)}
  .fm-li:first-child{border-top:0}
  .fm-lrow{display:flex;align-items:center;gap:.5em;padding:.7em 0;cursor:pointer}
  .fm-lrow .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}
  .fm-lrow>svg{color:var(--sub);width:1.1em!important;height:1.1em!important}
  .fm-lbody{padding:0 0 .6em}
  .fm-ned{display:flex;gap:.4em;margin-bottom:.5em}
  #fm-panel .fm-ned input{flex:1;min-width:0;padding:.45em .7em}
  .fm-acts{display:flex;align-items:center;gap:.3em;margin-top:.2em}
  .fm-acts .sp{flex:1}
  #fm-panel .fm-txb{display:inline-flex;align-items:center;gap:.35em;border:0;background:transparent;padding:.3em .2em;color:var(--sub);border-radius:8px}
  #fm-panel .fm-txb svg{width:1.05em;height:1.05em}
  #fm-panel .fm-txb.dng{color:var(--dng)}
  .fm-tag{font-size:.75em;padding:.15em .55em;border-radius:999px;border:1px solid var(--line);color:var(--sub);flex-shrink:0}
  .fm-li-st{font-size:.82em;color:var(--sub);margin:.2em .2em 0;word-break:break-all}
  .fm-li-st.bad{color:var(--dng)}

  .fm-bgs{display:grid;grid-template-columns:repeat(5,1fr);gap:.4em;padding:.8em 0 .5em}
  .fm-bgo{text-align:center;cursor:pointer;font-size:.82em;color:var(--sub);white-space:nowrap}
  .fm-bgo .sq{height:2.6em;border-radius:10px;border:1px solid var(--line);margin-bottom:.35em}
  .fm-bgo.on .sq{border:2px solid var(--act)}
  .fm-bgo.on{color:var(--fg);font-weight:600}
  .fm-rsb{margin-bottom:.5em}
  .fm-rsb small{display:block;color:var(--sub);font-size:.8em;margin:.3em .3em 0}
  .fm-dz{margin-top:1.3em;padding-top:1em;border-top:1px solid var(--line)}
  .fm-dz .t{color:var(--sub);font-size:.82em;margin:0 .3em .5em;letter-spacing:.06em}
  #fm-panel .fm-danger{display:flex;align-items:center;justify-content:center;gap:.5em;width:100%;padding:.8em;border:0;border-radius:12px;background:var(--dngbg);color:var(--dng);font-weight:600}
  #fm-panel .fm-danger:active{opacity:.7}
  .fm-dz small{display:block;color:var(--sub);font-size:.8em;margin:.4em .3em 0;line-height:1.5}

  .fm-mask{position:absolute;left:0;top:0;right:0;bottom:0;z-index:10;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.35);padding:1.2em}
  .fm-dlg{width:100%;max-width:21em;background:var(--bg);border:1px solid var(--line);border-radius:16px;padding:1.1em 1.1em .9em}
  .fm-dlg .t{font-weight:600;font-size:1.1em;margin-bottom:.4em}
  .fm-dlg .m{color:var(--sub);line-height:1.5;margin-bottom:.9em;white-space:pre-wrap}
  .fm-dlg .b{display:flex;gap:.5em}
  .fm-dlg .b button{flex:1;padding:.65em 0;border-radius:11px}
  #fm-panel .fm-dlg .b button{border:0;background:var(--inp);color:var(--sub);font-weight:500}
  #fm-panel .fm-dlg .b .ok{background:var(--okbg);color:var(--fg);font-weight:600}
  #fm-panel .fm-dlg .b .dng{background:var(--dngbg);color:var(--dng);font-weight:600}
  .fm-toast{position:absolute;left:50%;bottom:1.1em;transform:translateX(-50%);z-index:11;background:var(--acc);color:var(--on);padding:.5em 1em;border-radius:999px;font-size:.92em;white-space:normal;text-align:center;line-height:1.4;max-width:90%;pointer-events:none}
  #fm-panel .fm-ib.dng{color:var(--dng)}
  .fm-sub{font-size:.8em;color:var(--sub);margin:-.15em 0 .5em;line-height:1.4}
  .fm-sp{width:2em;flex-shrink:0}
  .fm-dim{opacity:.4;pointer-events:none}
  .fm-ck{width:1.4em;height:1.4em;border-radius:50%;border:1.5px solid var(--act);display:flex;align-items:center;justify-content:center;flex-shrink:0;color:var(--on)}
  .fm-ck.on{background:var(--acc);border-color:var(--acc)}
  .fm-rsn{display:flex;align-items:center;gap:.5em;padding:.1em 0 .9em;cursor:pointer;color:var(--sub);font-size:.9em}
  .fm-ck svg{width:.9em!important;height:.9em!important}
  .fm-tools{display:flex;align-items:center;gap:.4em;flex-wrap:wrap;margin-bottom:.6em}
  .fm-tools .sp{flex:1}
  #fm-panel .fm-mini.on{background:var(--acc);color:var(--on)}
  #fm-panel .fm-tools .fm-mini{background:var(--card)}
  .fm-cat{margin-bottom:.4em}
  .fm-chd{display:flex;align-items:center;gap:.3em;padding:.4em .3em;cursor:pointer}
  .fm-chd .nm{font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .fm-chd .fm-cnt{flex:1;color:var(--sub);font-size:.85em}
  .fm-chd>svg{color:var(--sub);width:1.1em!important;height:1.1em!important}
  .fm-exl{flex:1;min-height:0;max-height:15em;overflow-y:auto;margin:.5em 0;scrollbar-width:none}
  .fm-exl::-webkit-scrollbar{display:none}
  .fm-exi{display:flex;align-items:center;gap:.6em;padding:.55em .2em;border-top:1px solid var(--line);cursor:pointer}
  .fm-exi .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .fm-exh{display:flex;align-items:center;gap:.4em;margin-top:.5em}
  .fm-exh .sp{flex:1;color:var(--sub);font-size:.88em;text-align:right}
  .fm-dlg.big{display:flex;flex-direction:column;max-height:100%}
  .fm-dlg .b.col{flex-direction:column}
  .fm-mvl{display:flex;flex-direction:column;gap:.4em;max-height:13em;overflow-y:auto;margin-bottom:.7em;scrollbar-width:none}
  #fm-panel .fm-mvl button{text-align:left}
  .fm-btnrow{display:flex;gap:.5em}
  .fm-btnrow button{flex:1}
  .fm-bf{color:var(--sub);font-size:.9em;max-width:45%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .fm-prw>svg{color:var(--sub)}
  #fm-panel .fm-cc input[type=text]:focus::placeholder{color:transparent!important;-webkit-text-fill-color:transparent!important}
  .fm-lbr{display:flex;align-items:center;justify-content:space-between;font-size:.82em;color:var(--sub);margin:.9em .3em .4em;letter-spacing:.06em}
  #fm-panel .fm-lbr .fm-ib{margin-right:-.3em}
  [data-act="nedit"] svg,[data-act="cedit"] svg{width:1em!important;height:1em!important}
  .fm-shps{display:grid;grid-template-columns:repeat(5,1fr);gap:.5em;padding:.4em 0 .7em}
  .fm-shp{display:flex;align-items:center;justify-content:center;aspect-ratio:1;border:1px solid var(--line);border-radius:10px;color:var(--sub);cursor:pointer;background:var(--fld)}
  #fm-panel .fm-shp svg{width:56%;height:56%;overflow:visible}
  .fm-shp svg *{fill:none;stroke:currentColor;stroke-width:6;stroke-linejoin:round}
  .fm-shp.on{border-color:var(--act);color:var(--fg);background:var(--card)}
  .fm-ico{display:flex;align-items:center;justify-content:center;aspect-ratio:1;border:1px solid var(--line);border-radius:10px;color:var(--sub);cursor:pointer;background:var(--fld);--bbg:var(--fld)}
  #fm-panel .fm-ico svg{width:58%;height:58%}
  .fm-ico.on{border-color:var(--act);color:var(--fg);background:var(--card);--bbg:var(--card)}
  `;
  const _cut = UICSS.indexOf('#fm-panel{');
  ui.textContent = UICSS.slice(0, _cut);
  doc.head.appendChild(ui);
  /* 面板放进 Shadow DOM：页面 / 美化里的任何 CSS 都进不来，面板样式只由下面的规则决定 */
  const ROOT_CSS = `
  :host{position:fixed!important;left:0;top:0;z-index:99999;display:none;flex-direction:column;width:330px;max-width:calc(100vw - 8px);margin:0!important;padding:0!important;border:0!important;background:none!important;box-sizing:border-box;filter:none!important}
  #fm-in{all:initial;position:relative;display:flex;flex-direction:column;flex:1 1 auto;width:100%;min-width:0;min-height:0;box-sizing:border-box;background:var(--bg);color:var(--fg);border:1px solid var(--line);border-radius:18px;overflow:hidden;font-family:var(--pff,system-ui,-apple-system,sans-serif);font-size:var(--fs,13px);line-height:1.45;letter-spacing:normal;font-weight:400;text-align:left;font-style:normal;text-rendering:optimizeLegibility;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-text-size-adjust:100%;text-shadow:none}
  #fm-in input[data-num],#fm-in input[type=number]{font-family:system-ui,-apple-system,'Helvetica Neue',Arial,sans-serif!important;font-size:.9em!important;line-height:1.3;font-weight:400;font-variant-numeric:tabular-nums;letter-spacing:0}
  .fm-c .pv.nl{text-decoration:none}
  .fm-rec.on{border-color:var(--act)}
  `;
  const PANEL_CSS = ROOT_CSS + UICSS.slice(_cut).replace(/^#fm-panel\{[^}]*\}/, '').replace(/#fm-panel\.fm-dragging/g, ':host(.fm-dragging)').replace(/#fm-panel\.fm-resizing/g, ':host(.fm-resizing)').replace(/#fm-panel/g, '#fm-in');

  /* ========== 主题 ========== */
  const parseC = s => {
    s = String(s || '').trim(); let m;
    if ((m = /^#([0-9a-f]{3,8})$/i.exec(s))) {
      let h = m[1]; if (h.length < 6) h = [...h.slice(0, 3)].map(c => c + c).join('');
      const n = parseInt(h.slice(0, 6), 16); return [n >> 16, (n >> 8) & 255, n & 255, 1];
    }
    if ((m = /^rgba?\(([^)]+)\)/i.exec(s))) {
      const t = m[1].split(/[\s,\/]+/).filter(Boolean);
      const ch = x => /%$/.test(x) ? parseFloat(x) * 2.55 : parseFloat(x);
      const a = t[3] == null ? 1 : (/%$/.test(t[3]) ? parseFloat(t[3]) / 100 : parseFloat(t[3]));
      const r = [ch(t[0]), ch(t[1]), ch(t[2]), a];
      return r.every(x => isFinite(x)) ? r : null;
    }
    return null;
  };
  const toHex = a => '#' + a.slice(0, 3).map(x => clamp(Math.round(x), 0, 255).toString(16).padStart(2, '0')).join('');
  const mixA = (a, b, t) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t);
  const lumA = a => (0.299 * a[0] + 0.587 * a[1] + 0.114 * a[2]) / 255;
  const lum = hex => { const c = parseC(hex); return c ? lumA(c) : 1; };
  const tone = (a, t) => t >= 0 ? mixA(a, [255, 255, 255], t) : mixA(a, [0, 0, 0], -t);
  /* 由面板底色推出整套配色：保持底色的色相，输入框、按钮、开关都随之变化 */
  const derive = (bg, fg) => {
    const B = parseC(bg).slice(0, 3), F = parseC(fg).slice(0, 3), light = lumA(B) > 0.5;
    const away = t => toHex(tone(B, light ? -t : t));
    return { bg: toHex(B), card: light ? toHex(tone(B, 0.7)) : away(0.06), line: away(0.11), fg: toHex(F), sub: toHex(mixA(F, B, 0.4)), inp: away(0.06), fld: light ? toHex(tone(B, 0.55)) : away(0.05), acc: light ? toHex(tone(B, -0.74)) : toHex(tone(B, 0.8)), on: light ? toHex(tone(B, 0.92)) : toHex(tone(B, -0.85)), track: away(0.11), ph: away(0.3), act: away(0.24) };
  };
  const THEMES = {
    gray: { bg: '#f4f4f5', card: '#ffffff', line: '#e4e4e7', fg: '#18181b', sub: '#65656d', inp: '#ececef', fld: '#f9f9fa', acc: '#18181b', on: '#ffffff', track: '#dcdce0', ph: '#b2b2ba', act: '#bfbfc6' },
    white: { bg: '#ffffff', card: '#f6f6f7', line: '#e8e8eb', fg: '#18181b', sub: '#65656d', inp: '#f1f1f3', fld: '#f8f8f9', acc: '#18181b', on: '#ffffff', track: '#e2e2e6', ph: '#b2b2ba', act: '#c6c6cd' },
    dark: { bg: '#1b1b1d', card: '#262628', line: '#38383b', fg: '#f2f2f3', sub: '#a8a8ae', inp: '#2e2e31', fld: '#2e2e31', acc: '#f2f2f3', on: '#1b1b1d', track: '#3c3c40', ph: '#66666c', act: '#5e5e64' },
  };
  function followVars() {
    try {
      const cs = P.getComputedStyle(doc.documentElement);
      const gv = n => parseC(cs.getPropertyValue(n));
      const fgV = gv('--SmartThemeBodyColor');
      /* 优先取真实界面元素的底色（美化往往直接改元素背景，而不是改变量），把半透明层逐层叠起来 */
      const sample = el => {
        const layers = []; let e = el, cov = 1;
        while (e && e.nodeType === 1) {
          const st = P.getComputedStyle(e);
          if ((e === doc.body || e === doc.documentElement) && st.backgroundImage !== 'none' && cov > 0.02) return null;
          const c = parseC(st.backgroundColor);
          if (c && c[3] > 0.02) { layers.push(c); cov *= (1 - c[3]); if (c[3] >= 0.98) break; }
          e = e.parentElement;
        }
        if (1 - cov < 0.45) return null;
        const f = parseC(P.getComputedStyle(el).color) || fgV; if (!f) return null;
        let acc = lumA(f) < 0.5 ? [255, 255, 255] : [22, 22, 24];
        for (let i = layers.length - 1; i >= 0; i--) acc = mixA(acc, layers[i], layers[i][3]);
        return { bg: acc, fg: f };
      };
      for (const sl of ['.drawer-content.openDrawer', '#send_form', '#chat', '#top-bar', '#sheld', '.mes']) {
        const el = doc.querySelector(sl); if (!el || !el.getClientRects().length) continue;
        const r = sample(el); if (r) return derive(toHex(r.bg), toHex(r.fg));
      }
      let bg = gv('--SmartThemeBlurTintColor') || gv('--SmartThemeChatTintColor');
      if (!fgV || !bg) return null;
      const base = lumA(fgV) < 0.5 ? [255, 255, 255] : [22, 22, 24];
      const o = mixA(base, bg, bg[3]);
      return derive(toHex(o), toHex(fgV));
    } catch (e) { return null; }
  }
  function themeVars() {
    const m = S.ui.bg; let v;
    if (m === 'custom') v = derive(S.ui.custom, lum(S.ui.custom) > 0.55 ? '#18181b' : '#f2f2f3');
    else if (m === 'follow') v = followVars() || { ...THEMES.gray };
    else v = { ...(THEMES[m] || THEMES.gray) };
    const fc = parseC(S.ui.fc);
    if (S.ui.fc && fc) { v.fg = toHex(fc); v.sub = toHex(mixA(parseC(v.bg), fc, 0.62)); }
    const dk = lum(v.bg) < 0.5;
    v.dng = dk ? '#ff7b72' : '#d23a2f';
    v.dngbg = dk ? 'rgba(255,123,114,.14)' : 'rgba(210,58,47,.09)';
    v.okbg = toHex(mixA(parseC(v.bg), parseC(v.fg), 0.12));
    return v;
  }
  /* 悬浮球配色：跟随酒馆时按当前美化自动取色，否则用自己选的颜色（默认白色） */
  function ballCols() {
    let bbg = '', bfg = '';
    if (S.ui.ballFollow) { const fv = followVars(); if (fv) { bbg = fv.bg; bfg = fv.fg; } }
    if (!bbg) { const c = parseC(S.ui.ballColor) || [255, 255, 255, 1]; bbg = toHex(c); bfg = lumA(c) > 0.55 ? '#18181b' : '#ffffff'; }
    const ic = parseC(S.ui.ballIconColor), B = parseC(bbg), F = parseC(bfg);
    return { bg: bbg, fg: bfg, icon: ic ? toHex(ic) : bfg, ring: toHex(mixA(B, F, 0.1)), on: lum(bbg) > 0.55 ? '#18181b' : '#ffffff', off: toHex(mixA(B, F, 0.25)) };
  }
  function theme() {
    const v = themeVars();
    for (const k in v) panel.style.setProperty('--' + k, v[k]);
    { const Bc = parseC(v.bg), Fc = parseC(v.fld), Lc = parseC(v.line);
      if (Bc && Fc && Lc) {
        panel.style.setProperty('--selbg', toHex(lumA(Bc) > 0.5 ? mixA(Fc, [255, 255, 255], 0.55) : mixA(Fc, [255, 255, 255], 0.04)));
        panel.style.setProperty('--selln', toHex(mixA(Lc, Bc, 0.45)));
      } }
    { const pfv = resolveFamily(S.ui.pf); if (pfv) panel.style.setProperty('--pff', pfv); else panel.style.removeProperty('--pff'); }
    const bc = ballCols(), bcl = parseC(S.ui.ballBorderColor), dcl = parseC(S.ui.ballDot), dof = parseC(S.ui.ballDotOff);
    btn.style.setProperty('--bbg', bc.bg); btn.style.setProperty('--bfg', bc.fg); btn.style.setProperty('--bic', bc.icon);
    btn.style.setProperty('--bring', bcl ? toHex(bcl) : bc.ring);
    btn.style.setProperty('--bon', dcl ? toHex(dcl) : bc.on);
    btn.style.setProperty('--boff', dof ? toHex(dof) : bc.off);
    { const dbc = parseC(S.ui.ballDotBorderColor); if (dbc) btn.style.setProperty('--bdb', toHex(dbc)); else btn.style.removeProperty('--bdb'); }
    const dn = SR.querySelector('[data-act="daynight"]');
    if (dn) dn.innerHTML = lum(v.bg) < 0.5 ? IC.sun : IC.moon;
  }
  const isDark = () => lum(themeVars().bg) < 0.5;

  /* ========== DOM ========== */
  const btn = doc.createElement('div'); btn.id = 'fm-btn';
  const panel = doc.createElement('div'); panel.id = 'fm-panel';
  const SR = panel.attachShadow({ mode: 'open' });
  /* 面板里的触摸 / 方向键不往外传，否则酒馆会当成左右滑动切换回复 */
  panel.setAttribute('data-swipe-ignore', 'true');
  for (const ev of ['touchstart', 'touchmove', 'touchend']) panel.addEventListener(ev, e => e.stopPropagation(), { passive: true });
  panel.addEventListener('keydown', e => { if (/^Arrow/.test(e.key)) e.stopPropagation(); });
  const pst = doc.createElement('style'); pst.textContent = PANEL_CSS; SR.appendChild(pst);
  const inner = doc.createElement('div'); inner.id = 'fm-in'; SR.appendChild(inner);
  inner.innerHTML = `
    <div class="fm-top">
      <span class="fm-title">${NAME}</span>
      <div class="fm-sw" data-act="toggle" data-nodrag></div>
      <button class="fm-ib" data-act="daynight" data-nodrag></button>
      <button class="fm-ib" data-act="close" data-nodrag>${IC.close}</button>
    </div>
    <div class="fm-tabs">
      <span data-act="tab" data-v="type">${IC.type}<em>排版</em></span><span data-act="tab" data-v="color">${IC.palette}<em>颜色</em></span>
      <span data-act="tab" data-v="fonts">${IC.lib}<em>字体库</em></span><span data-act="tab" data-v="look">${IC.sliders}<em>设置</em></span>
    </div>
    <div class="fm-body"></div>
    <div class="fm-rz" data-nodrag></div>
    <div class="fm-mask" hidden></div>
    <div class="fm-toast" hidden></div>
    <input type="file" id="fm-file" multiple><input type="file" id="fm-file2" accept=".json,application/json">`;
  doc.body.appendChild(btn); doc.body.appendChild(panel);
  const $ = s => SR.querySelector(s), $$ = s => [...SR.querySelectorAll(s)];
  const body = $('.fm-body'), fileEl = $('#fm-file'), fileEl2 = $('#fm-file2'), mask = $('.fm-mask'), toastEl = $('.fm-toast'), rzEl = $('.fm-rz');

  let toastT = 0;
  function toast(t, ms) { toastEl.textContent = t; toastEl.hidden = false; clearTimeout(toastT); toastT = later(() => { toastEl.hidden = true; }, ms || 1600); }
  let cfm = null;
  function ask(title, msg, ok, danger, fn) {
    cfm = fn;
    mask.innerHTML = `<div class="fm-dlg"><div class="t">${esc(title)}</div><div class="m">${esc(msg)}</div><div class="b"><button data-act="cno">取消</button><button class="${danger ? 'dng' : 'ok'}" data-act="cok">${esc(ok)}</button></div></div>`;
    mask.hidden = false;
  }
  let rsNo = false;
  function askRs(nm, fn) {
    rsNo = false;
    ask('重置样式', `确定重置「${nm}」的所有样式吗？`, '重置', false, () => { if (rsNo) { S.ui.noRsAsk = true; save(); } fn(); });
    const m = mask.querySelector('.m'); if (m) m.insertAdjacentHTML('afterend', '<div class="fm-rsn" data-act="rsnk"><span class="fm-ck"></span><span>不再提醒</span></div>');
  }
  const closeAsk = () => { mask.hidden = true; mask.innerHTML = ''; cfm = null; try { dropPack(); } catch (x) {} };

  /* ========== 渲染 ========== */
  let pick = null, pickRet = 0, q = '', lq = '', impKind = 'url', impMsg = '', impType = '', ucSub = 'user', pvMenu = false, lastHas = false;
  const pvOpen = new Set(), libOpen = new Set(), ciOpen = new Set(), nameEdit = new Set();
  const dr = { url: '', css: '', html: '', name: '' };
  let justDragged = false;
  const seg = (items, act, cur) => `<div class="fm-seg">${items.map(([k, n]) => `<span data-act="${act}" data-v="${k}" class="${cur === k ? 'on' : ''}">${n}</span>`).join('')}</div>`;
  const fam1 = v => esc(resolveFamily(v) || 'inherit');
  const objOf = row => row.dataset.fmt ? (row.dataset.fmt === '1' ? S.fmt : S.fmt[row.dataset.fmt]) : row.dataset.th ? S.th : row.dataset.g ? S.g[row.dataset.g] : S.cx[row.dataset.cx];

  /* 颜色控件：圆形色点（点击取色）+ 无边框色号文字，整体是一个胶囊 */
  const colorCtl = (v, ph, dflt) => { const sh = v || dflt || ''; return `<span class="fm-cc"><label class="fm-dot ${sh ? '' : 'unset'}" ${sh ? `style="background:${esc(sh)}"` : ''}><input type="color" value="${isHex6(sh) ? sh : '#888888'}"></label><input type="text" class="hx" placeholder="${esc(ph || '')}" value="${esc(v)}" autocapitalize="off" autocomplete="off" spellcheck="false"></span>`; };

  const prow = (attr, obj, list, phO) => `<div class="fm-card">${list.map(([p, lb, u]) => {
    const v = obj[p];
    return `<div class="fm-prw fm-p" ${attr} data-p="${p}"><span class="fm-pl">${lb}</span>
      <input type="number" inputmode="decimal" step="any" placeholder="${(phO && phO[p] != null) ? phO[p] : PDEF[p]}${u || ''}" value="${v ?? ''}"><button class="fm-ib sm" data-act="rs">${IC.reset}</button></div>`;
  }).join('')}</div>`;
  const selRow = (attr, val, mini, label) => `<div class="fm-sel ${mini ? 'mini' : 'fm-bar2'}" data-act="pick" ${attr}><span class="fl">${label || '字体'}</span>
    <span class="fp" style="font-family:${fam1(val)}">${esc(val ? fontName(val) : '默认字体')}</span>${IC.chevR}</div>`;
  const searchBox = (id, val, ph, tk) => `<div class="fm-search">${IC.search}<input type="text" id="${id}" placeholder="${ph}" value="${esc(val)}" autocomplete="off"><button class="fm-x" data-act="sclear" data-t="${tk}">${IC.close}</button></div>`;
  const swH = (act, on) => `<div class="fm-sw ${on ? 'on' : ''}" style="margin-right:0" data-act="${act}"></div>`;

  let fmWho = 'all';
  function tabType() {
    let key = S.scope, sub = '';
    if (S.scope === 'uc') { sub = seg([['user', 'User'], ['char', 'Char']], 'ucsub', ucSub); key = ucSub; }
    const g = S.g[key];
    const eye = S.scope === 'text' ? `<div class="fm-card fm-bar3" style="margin-bottom:.4em"><div class="fm-prw"><span class="fm-pl">护眼模式</span>${swH('eyesw', S.eye)}</div></div>` : '';
    const chainOf = { global: [], chat: ['global'], text: ['global', 'chat'], user: ['global', 'chat', 'text'], char: ['global', 'chat', 'text'] }[key] || [];
    const inh = mergeG(...chainOf.map(k => S.g[k]));
    let params = prow(`data-g="${key}"`, g, key === 'global' ? PARAMS.filter(p => p[0] !== 'pad') : PARAMS, inh);
    if (S.scope === 'text' && S.eye) params = `<div class="fm-dim">${params}</div>`;
    const bw = `<div class="fm-card"><div class="fm-prw"><span class="fm-pl">粗细增强</span>${swH('gbold', g.bold)}</div><div class="fm-sub">开启后导入的字体可强制变粗</div>
      <div class="fm-prw"><span class="fm-pl">粗细减弱</span>${swH('gthin', g.thin)}</div><div class="fm-sub">开启后导入的字体可强制变细</div></div>`;
    const sbp = (p, lb, v) => `<div class="fm-prw fm-p" data-g="${key}" data-p="${p}"><span class="fm-pl">${lb}</span><input type="number" inputmode="decimal" step="any" placeholder="不跟随" value="${v ?? ''}"><button class="fm-ib sm" data-act="rs">${IC.reset}</button></div>`;
    const FD = S.ui.fold, chv = f => f ? IC.chevR : IC.chevD;
    const sumS = g.sbSize != null ? g.sbSize + 'px' : g.sbScale != null ? '×' + g.sbScale : g.sbShrink != null ? '÷' + g.sbShrink : '不跟随';
    const sumW = [g.sbWeight != null ? String(g.sbWeight) : '', g.sbBold ? '增强' : '', g.sbThin ? '减弱' : ''].filter(Boolean).join(' · ') || '不跟随';
    const sbSizeH = `<div class="fm-prw fm-sbf" data-act="fold" data-k="sbSize"><span class="fm-pl">字号</span><span class="fp">${sumS}</span>${chv(FD.sbSize)}</div>`;
    const sbSizeB = FD.sbSize ? '' : sbp('sbSize', '字号', g.sbSize)
      + `<div class="fm-prw fm-p" data-g="${key}" data-p="sbScale"><span class="fm-pl">等比例放大</span><input type="number" inputmode="decimal" step="any" placeholder="倍数" value="${g.sbScale ?? ''}"><button class="fm-ib sm" data-act="sbscale" data-v="">${IC.reset}</button></div>`
      + `<div class="fm-seg fm-sbseg" data-sbk="${key}" data-sbt="scale">${[1.1, 1.2, 1.5, 2].map(v => `<span data-act="sbscale" data-v="${v}" class="${g.sbScale === v ? 'on' : ''}">×${v}</span>`).join('')}</div>`
      + `<div class="fm-prw fm-p" data-g="${key}" data-p="sbShrink"><span class="fm-pl">等比例缩小</span><input type="number" inputmode="decimal" step="any" placeholder="倍数" value="${g.sbShrink ?? ''}"><button class="fm-ib sm" data-act="sbshrink" data-v="">${IC.reset}</button></div>`
      + `<div class="fm-seg fm-sbseg" data-sbk="${key}" data-sbt="shrink">${[1.1, 1.2, 1.5, 2].map(v => `<span data-act="sbshrink" data-v="${v}" class="${g.sbShrink === v ? 'on' : ''}">÷${v}</span>`).join('')}</div>`;
    const sbWeightH = `<div class="fm-prw fm-sbf" data-act="fold" data-k="sbWeight"><span class="fm-pl">粗细</span><span class="fp">${sumW}</span>${chv(FD.sbWeight)}</div>`;
    const sbWeightB = FD.sbWeight ? '' : sbp('sbWeight', '粗细', g.sbWeight)
      + `<div class="fm-prw"><span class="fm-pl">粗细增强</span>${swH('sbbold', g.sbBold)}</div><div class="fm-prw"><span class="fm-pl">粗细减弱</span>${swH('sbthin', g.sbThin)}</div>`;
    const FM = S.fmt, who = isCap(FM.mode) && fmWho !== 'all' ? fmWho : '';
    let fmtH = S.scope !== 'text' ? '' : `<div class="fm-gh"><span>特殊格式</span></div>` + seg([['indent', '首行缩进'], ['drop', '首字下沉'], ['hang', '首字悬挂']], 'fmmode', FM.mode);
    if (fmtH && FM.mode === 'indent') fmtH += prow('data-fmt="1"', FM, [['indent', '缩进字数', '字']], { indent: 2 });
    if (fmtH && isCap(FM.mode)) {
      const tag = who || '1', own = who ? FM[who] : FM, eff = who ? fmFor(who) : FM;
      const ph = who ? { lines: FM.lines ?? 2, size: FM.size ?? '自动', weight: FM.weight ?? '默认' } : { lines: 2, size: '自动', weight: '默认' };
      fmtH += `<div class="fm-card"><div class="fm-prw"><span class="fm-pl">User 启用</span>${swH('fmonu', FM.on.user)}</div><div class="fm-prw"><span class="fm-pl">Char 启用</span>${swH('fmonc', FM.on.char)}</div></div>`
        + seg([['all', '通用'], ['user', 'User'], ['char', 'Char']], 'fmwho', fmWho)
        + prow(`data-fmt="${tag}"`, own, [['lines', FM.mode === 'hang' ? '首字行数' : '下沉行数', '行'], ['size', '首字大小', ''], ['weight', '首字粗细', '']], ph)
        + `<div class="fm-card"><div class="fm-prw"><span class="fm-pl">首字斜体</span>${swH('fmit', eff.italic)}</div><div class="fm-prw" data-fmc="${tag}"><span class="fm-pl">首字颜色</span>${colorCtl(own.color || '', who ? '同通用' : '默认', who ? FM.color : '')}<button class="fm-ib sm" data-act="fmcrs">${IC.reset}</button></div></div>`
        + selRow(`data-fmt="${tag}"`, eff.family, true, '首字字体')
        + (who ? `<button class="fm-rsall" data-act="fmsame" style="color:var(--fg);margin:.2em 0 .6em">${IC.reset}<span>恢复与通用相同</span></button>` : '');
    }
    const sw2 = `<div class="fm-card"><div class="fm-prw"><span class="fm-pl">恢复手机系统字体</span>${swH('gsys', g.sys)}</div><div class="fm-sub">开启后强制使用手机系统字体</div></div>
      ${fmtH}
      <div class="fm-gh"><span>状态栏</span></div>
      <div class="fm-card"><div class="fm-prw"><span class="fm-pl">状态栏字体同步</span>${swH('gsbar', g.sbar)}</div><div class="fm-sub">开启后状态栏字体样式跟随修改</div></div>
      <div class="fm-card"><div class="fm-prw" data-sbc="${key}"><span class="fm-pl">字体颜色</span>${colorCtl(g.sbColor, '默认', '')}<button class="fm-ib sm" data-act="sbcrs">${IC.reset}</button></div></div>
      <div class="fm-card"><div class="fm-prw"><span class="fm-pl">恢复手机系统字体</span>${swH('sbsys', g.sbSys)}</div></div>
      <div${g.sbSys ? ' class="fm-dim"' : ''}>${selRow(`data-g="${key}" data-sb="1"`, g.sbSys ? SYSV : g.sbFamily, true)}</div>
      <div class="fm-card">${sbSizeH}${sbSizeB}</div>
      <div class="fm-card">${sbWeightH}${sbWeightB}</div>
      <div class="fm-card"><div class="fm-prw"><input type="text" id="fm-sbsel" placeholder="自定义状态栏选择器（选填）" value="${esc(S.sbarSel)}" autocomplete="off" spellcheck="false"></div><div class="fm-sub">自动识别聊天里插入的 HTML 块；识别不准时，可在此填 CSS 选择器（各页共用）</div></div>
      ${thCardHTML()}`;
    const selH = selRow(`data-g="${key}"`, g.sys ? SYSV : g.family);
    const rstBar = `<div class="fm-sel fm-bar2 fm-rstc" data-act="greset"${S.scope === 'text' ? ' style="margin-bottom:.4em"' : ''}><span class="fl">${IC.reset}恢复默认</span></div>`;
    const barsH = key !== 'chat' ? '' : `<div class="fm-card"><div class="fm-prw"><span class="fm-pl">包含顶栏底栏</span>${swH('gbars', g.bars)}</div></div>`;
    return ovBanner() + seg([['global', '全局'], ['chat', '聊天页'], ['text', '正文'], ['uc', '角色']], 'scope', S.scope) + sub + rstBar
      + eye + barsH + (g.sys ? `<div class="fm-dim">${selH}</div>` : selH) + params + bw + sw2 + langSec(key);
  }
  function thCardHTML() {
    const T0 = S.th;
    return `<div class="fm-gh"><span>小剧场</span></div>`
      + `<div class="fm-card"><div class="fm-prw"><span class="fm-pl">文字颜色自动适应背景</span>${swH('thauto', T0.auto)}</div></div>`
      + `<div class="fm-card"><div class="fm-prw" data-thc="bg"><span class="fm-pl">背景颜色</span>${colorCtl(T0.bg, '默认', '')}<button class="fm-ib sm" data-act="thcrs" data-k="bg">${IC.reset}</button></div>
      <div class="fm-prw" data-thc="color"><span class="fm-pl">文字颜色</span>${colorCtl(T0.color, '默认', '')}<button class="fm-ib sm" data-act="thcrs" data-k="color">${IC.reset}</button></div></div>`
      + `<div class="fm-card"><div class="fm-prw"><span class="fm-pl">恢复手机系统字体</span>${swH('thsys', T0.sys)}</div></div>`
      + `<div${T0.sys ? ' class="fm-dim"' : ''}>${selRow('data-th="1"', T0.sys ? SYSV : T0.family, true)}</div>` + prow('data-th="1"', T0, [['size', '字号', ''], ['weight', '粗细', '']], { size: '不跟随', weight: '不跟随' })
      + `<div class="fm-card"><div class="fm-prw"><input type="text" id="fm-thsel" placeholder="自定义小剧场选择器（选填）" value="${esc(T0.sel)}" autocomplete="off" spellcheck="false"></div><div class="fm-sub">自动识别聊天里的小剧场；识别不准时，可在此填 CSS 选择器</div></div>`;
  }
  function langSec(key) {
    const lg = S.g[key].lang || {}, folded = S.ui.fold.lang, n = FLANGS.filter(l => lg[l[0]]).length;
    const h = `<div class="fm-gh fold" data-act="fold" data-k="lang"><span>特定语言字体${n ? ' · ' + n : ''}</span>${folded ? IC.chevR : IC.chevD}</div>`;
    return folded ? h : h + FLANGS.map(l => selRow(`data-l="${l[0]}" data-lg="${key}"`, lg[l[0]] || '', false, l[1])).join('');
  }

  const fxPvRaw = (k, v) => { const g = gParse(v), t = g.dir ? { img: gCss(g), c1: g.c1 } : null; const d = fxDecls(k, S.fx[k], t, g.dir ? g.c1 : (v || '')); if (t) { d.push('color:transparent'); if (!S.fx[k].lineColor) d.push(`text-decoration-color:${g.c1}`); } return d.join(';'); };
  const fxPv = (k, v) => esc(fxPvRaw(k, v));
  function updPvColor(k) {
    const pv = SR.querySelector(`[data-c="${k}"] .pv`); if (!pv) return;
    const A = S.colorFollow ? autoColors() : null, val = S.colors[k] || (A && A[k]) || '';
    if (k === 'text') { pv.setAttribute('style', gPv(val)); return; }
    pv.setAttribute('style', gPvO(val)); const sp = pv.firstElementChild; if (sp) sp.setAttribute('style', fxPvRaw(k, val));
  }
  const FXL = [['', '默认'], ['none', '无'], ['solid', '单实线'], ['double', '双实线'], ['wavy', '波浪线'], ['dashed', '虚单线'], ['ddash', '虚双线'], ['dotted', '单点线'], ['ddot', '双点线'], ['dotmark', '着重点'], ['box', '实线框'], ['dbox', '虚线框']];
  const FXP = [['', '自动'], ['under', '下划线'], ['over', '上划线'], ['through', '删除线']];
  const FXM = [['', '默认'], ['none', '无'], ['full', '全涂'], ['half', '下半涂'], ['third', '下三分之一'], ['upper', '上半涂']];
  const FXG = [['', '纯色'], ['h', '横向渐变'], ['v', '竖向渐变']];
  const FXR = [['', '默认'], ['sq', '方角'], ['rd', '圆角']];
  const chips = (arr, field, cur) => `<div class="fm-lgs" style="padding:.2em 0 .6em">${arr.map(([v, n]) => `<span class="fm-lg ${cur === v ? 'on' : ''}" data-act="fxset" data-f="${field}" data-v="${v}">${n}</span>`).join('')}</div>`;
  const fxNum = (k, key, lb, ph, v) => `<div class="fm-prw" data-fx="${k}"><span class="fm-pl">${lb}</span><input type="text" inputmode="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-num="1" data-fxn="${key}" placeholder="${ph}" value="${v ?? ''}"><button class="fm-ib sm" data-act="fxnrs" data-fxn="${key}">${IC.reset}</button></div>`;
  const fxCol = (k, key, lb, v, ph, d) => `<div class="fm-prw" data-fx="${k}" data-fxk="${key}"><span class="fm-pl">${lb}</span>${colorCtl(v, ph, d)}<button class="fm-ib sm" data-act="fxcrs">${IC.reset}</button></div>`;
  const fxDim = (on, h) => on ? h : `<div class="fm-dim">${h}</div>`;
  const fxLab = (t, w) => `<div class="fm-prw"><span class="fm-pl">${t}</span><button class="fm-ib sm" data-act="fxrs" data-w="${w}">${IC.reset}</button></div>`;
  const fxT = t => `<div class="fm-prw"><span class="fm-pl">${t}</span></div>`;
  const gShare = g => { const [a, b] = gPos(!!g.cm, g.p1, g.p2); return g.cm ? `起点 ${a}% · 中间 ${b - a}% · 终点 ${100 - b}%` : `起点 ${a}% · 终点 ${100 - a}%`; };
  const gRange = (n, v, lb) => `<input type="range" min="5" max="95" step="1" data-gpos="${n}" value="${v}" aria-label="${lb}" style="display:block;width:100%;margin:.6em 0 0;accent-color:var(--fg);touch-action:pan-y">`;
  const gSlider = (kind, k, g) => { const pos = gPos(!!g.cm, g.p1, g.p2); return `<div data-gsl="${kind}" data-k="${k}" style="padding:.5em 0;border-top:1px solid var(--line)"><div class="fm-pl">渐变范围</div><div class="fm-gbar" style="height:14px;border-radius:7px;margin-top:.5em;background:${esc(gCss(Object.assign({}, g, { dir: 'h' })))}"></div>${gRange(1, pos[0], '第一个分界点')}${g.cm ? gRange(2, pos[1], '第二个分界点') : ''}<div class="fm-gtx" style="margin-top:.4em;color:var(--sub)">${gShare(g)}</div></div>`; };
  const fxBlock = (k, f) => {
    const lo = f.line && f.line !== 'none', mo = f.mark && f.mark !== 'none', fr = f.line === 'box' || f.line === 'dbox', dm = f.line === 'dotmark';
    const rng = ['solid', 'double', 'wavy', 'dashed', 'dotted', 'ddash', 'ddot', 'box', 'dbox'].includes(f.line);
    const c1 = `<div class="fm-card" style="margin-top:.7em">` + fxLab('划线', 'line') + chips(FXL, 'line', f.line)
      + fxDim(lo, fxT('位置') + chips(FXP, 'lpos', f.lpos)
        + (dm ? fxNum(k, 'dpx', '点的大小', '3px', f.dpx) + fxNum(k, 'dgap', '点与文字距离', '2px', f.dgap)
          : fxNum(k, 'lth', '线条粗细', '1px', f.lth) + (fr ? '' : fxNum(k, 'loff', '与文字距离', ['ddash', 'ddot'].includes(f.line) ? '0px' : '3px', f.loff)))
        + (fr ? fxNum(k, 'lbh', '框上下高度', '0px', f.lbh) : '')
        + (rng ? fxNum(k, 'lpx', fr ? '框左右宽度' : '线条宽度', fr ? '2px' : '0px', f.lpx) : '')
        + fxT('线条颜色样式') + chips([['', '纯色'], ['1', '渐变']], 'lgrad', f.lgrad ? '1' : '')
        + (f.lgrad ? fxT('颜色数量') + chips([['', '双色'], ['1', '三色']], 'l3', f.l3 ? '1' : '') + fxT('渐变方式') + chips([['', '整体渐变'], ['1', '每行渐变']], 'lline', f.lline ? '1' : '') : '')
        + fxCol(k, 'line', f.lgrad ? '渐变起点色' : '线条颜色', f.lineColor, '跟随文字')
        + (f.lgrad && f.l3 ? fxCol(k, 'line3', '渐变中间色', f.lineColor3, '默认灰', GD3) : '') + (f.lgrad ? fxCol(k, 'line2', '渐变终点色', f.lineColor2, '默认浅灰', GD2) + gSlider('line', k, lineG(f)) : '')
        + (fr ? fxT('边角') + chips(FXR, 'lround', f.lround) + (f.lround === 'rd' ? fxNum(k, 'lrad', '圆角大小', '6px', f.lrad) : '') + (f.lgrad ? '' : `<div class="fm-prw"><span class="fm-pl">全闭合</span>${swH('lopen', !f.open)}</div>`) : '')) + `</div>`;
    const c2 = `<div class="fm-card" style="margin-top:.5em">` + fxLab('涂色', 'mark') + chips(FXM, 'mark', f.mark)
      + fxDim(mo, fxT('样式') + chips(FXG, 'grad', f.grad)
        + (f.grad ? fxT('颜色数量') + chips([['', '双色'], ['1', '三色']], 'g3', f.g3 ? '1' : '') : '')
        + (f.grad === 'h' ? fxT('渐变方式') + chips([['', '整体渐变'], ['1', '每行渐变']], 'gline', f.gline ? '1' : '') : '')
        + fxCol(k, 'mark', f.grad ? '渐变起点色' : '涂色颜色', f.markColor, '默认灰', FXDEF) + (f.grad && f.g3 ? fxCol(k, 'mark3', '渐变中间色', f.markColor3, '默认浅灰', MGD3) : '') + (f.grad ? fxCol(k, 'mark2', '渐变终点色', f.markColor2, '默认白', '#ffffff') + gSlider('mark', k, markG(f)) : '')
        + fxNum(k, 'mh', '涂抹高度', '0px', f.mh) + fxNum(k, 'mpx', '涂抹宽度', '0px', f.mpx) + `<div class="fm-prw"><span class="fm-pl">包裹划线</span>${swH('mwrap', f.mwrap)}</div>` + fxT('边角') + chips(FXR, 'round', f.round) + (f.round === 'rd' ? fxNum(k, 'rad', '圆角大小', '6px', f.rad) : '')) + `</div>`;
    return c1 + c2;
  };
  const phCtl = (v, d) => colorCtl(v, d, d).replace('class="hx"', 'class="hx" data-phg="1"');
  const mainCtl = v => { const g = gParse(v); return g.dir ? phCtl(g.c1 === GD1 ? '' : g.c1, GD1) : colorCtl(v); };
  const rcBtn = `<button class="fm-ib sm" data-act="ccrs" title="重置颜色">${IC.close}</button>`;
  const GCH = [['', '纯色'], ['h', '横向渐变'], ['v', '竖向渐变']];
  const gradBlock = (k, v) => {
    const g = gParse(v);
    const opt = (f, cur, arr) => `<div class="fm-lgs" style="padding:.2em 0 .6em">${arr.map(([x, n]) => `<span class="fm-lg ${cur === x ? 'on' : ''}" data-act="${f === 'dir' ? 'cgset' : 'gset'}" data-k="${k}" data-f="${f}" data-v="${x}">${n}</span>`).join('')}</div>`;
    const lab = t => `<div class="fm-prw"><span class="fm-pl">${t}</span></div>`;
    let h = lab('颜色样式') + opt('dir', g.dir, GCH);
    if (g.dir) {
      h += lab('颜色数量') + opt('n', g.cm ? '3' : '2', [['2', '双色'], ['3', '三色']]);
      if (g.dir === 'h') h += lab('渐变方式') + opt('line', g.line ? '1' : '', [['', '整体渐变'], ['1', '每行渐变']]);
      if (g.cm) h += `<div class="fm-prw" data-gc3="${k}"><span class="fm-pl">渐变中间色</span>${phCtl(g.cm === GD3 ? '' : g.cm, GD3)}</div>`;
      h += `<div class="fm-prw" data-gc2="${k}"><span class="fm-pl">渐变终点色</span>${phCtl(g.c2 === GD2 ? '' : g.c2, GD2)}</div>` + gSlider('color', k, g);
    }
    return `<div class="fm-card" style="margin-top:.5em">${h}</div>`;
  };
  function tabColor() {
    const A = S.colorFollow ? autoColors() : null;
    const eff = k => S.colors[k] || (A && A[k]) || '';
    const tv = eff('text');
    const top = `<button class="fm-rsall" data-act="crsall" style="color:var(--fg);margin:.2em 0 .6em">${IC.reset}<span>全部恢复默认</span></button>
      <div class="fm-card fm-bar1"><div class="fm-prw"><span class="fm-pl">跟随酒馆</span>${swH('cfollow', S.colorFollow)}</div></div>
      <div class="fm-lbr"><span>正文样式</span></div>
      <div class="fm-card"><div class="fm-ci" data-c="text"><div class="fm-c" data-act="cmore" style="cursor:pointer"><span class="pv text" style="${esc(gPv(tv))}">正文</span>${mainCtl(tv)}<span class="fm-ib sm" aria-hidden="true" style="visibility:hidden;pointer-events:none"></span>${rcBtn}<button class="fm-ib sm" data-act="cmore">${ciOpen.has('text') ? IC.chevU : IC.chevD}</button></div>${ciOpen.has('text') ? `<div class="fm-more">${gradBlock('text', tv)}</div>` : ''}</div></div>`;
    const items = STYLE_ITEMS.map(([k, n]) => {
      const v = eff(k), x = S.cx[k], open = ciOpen.has(k);
      const more = open ? `<div class="fm-more">${gradBlock(k, v)}${selRow(`data-c="${k}"`, x.family, true)}${prow(`data-cx="${k}"`, x, CXPARAMS)}
        <div class="fm-card" style="margin-bottom:.3em"><div class="fm-prw"><span class="fm-pl">粗细增强</span>${swH('cbold', x.bold)}</div><div class="fm-prw"><span class="fm-pl">粗细减弱</span>${swH('cthin', x.thin)}</div></div>${fxBlock(k, S.fx[k])}</div>` : '';
      return `<div class="fm-card"><div class="fm-ci" data-c="${k}"><div class="fm-c" data-act="cmore" style="cursor:pointer"><span class="pv ${k} ${S.fx[k].line ? 'nl' : ''}" style="${esc(gPvO(v))}"><span style="${fxPv(k, v)}">${n}</span></span>${mainCtl(v)}
        ${rcBtn}<button class="fm-ib sm" data-act="crs" title="重置全部样式">${IC.reset}</button><button class="fm-ib sm" data-act="cmore">${open ? IC.chevU : IC.chevD}</button></div>${more}</div></div>`;
    }).join('');
    return ovBanner() + top + `<div class="fm-lbr"><span>文字样式</span></div>` + items;
  }

  /* ----- 预览条：一个「预览语言切换」按钮 + 自定义文字 + 已保存文案 ----- */
  let trBusy = false;
  const trBtn = () => trBusy ? '<button class="fm-pri fm-trn" data-act="tr" disabled>' + [...'翻译中…'].map((c, i) => `<i style="animation-delay:${(i * 0.12).toFixed(2)}s">${c}</i>`).join('') + '</button>' : '<button class="fm-pri" data-act="tr">翻译</button>';
  const curLabel = () => hasCustom() ? '自定义文字' : langName(S.pv.lang);
  function lmHTML() {
    if (!hasCustom()) return `<div class="fm-lgs">${LANGS.map(([k, n]) => `<span class="fm-lg ${S.pv.lang === k ? 'on' : ''}" data-act="lang" data-v="${k}">${n}</span>`).join('')}</div>`;
    const opt = (arr, cur) => arr.map(([k, n]) => `<option value="${k}" ${cur === k ? 'selected' : ''}>${n}</option>`).join('');
    return `<div class="fm-tbox"><div class="fm-trr"><span>原文</span><select id="fm-src">${opt([['auto', '自动识别'], ...TLANGS], S.pv.src)}</select></div>
      <div class="fm-trr"><span>译为</span><select id="fm-tgt">${opt(TLANGS, S.pv.tgt)}</select></div>
      ${trBtn()}</div>`;
  }
  function pvBar() {
    const fold = S.ui.fold.pv; lastHas = hasCustom();
    let h = `<div class="fm-gh fold" data-act="pvfold"><span>预览</span>${fold ? IC.chevR : IC.chevD}</div>`;
    if (fold) return h;
    h += `<button class="fm-langbtn" data-act="pvmenu">${IC.globe}<span class="t">语言切换</span><span class="cur" id="fm-cur">${esc(curLabel())}</span>${pvMenu ? IC.chevU : IC.chevD}</button>
      <div class="fm-lm" id="fm-lm" ${pvMenu ? '' : 'hidden'}>${lmHTML()}</div>
      <div class="fm-prow"><input type="text" id="fm-sample" placeholder="自定义预览文字" value="${esc(S.pv.custom)}" autocomplete="off" spellcheck="false"><button class="fm-sbtn" data-act="pvclear">清空</button><button class="fm-sbtn" data-act="pvsave">保存</button></div>`;
    if (S.pv.saved.length) {
      const sf = S.ui.fold.pvSaved, cur = S.pv.custom.trim();
      h += `<div class="fm-gh fold" data-act="svfold" style="margin-top:.2em"><span>已保存文案 · ${S.pv.saved.length}</span>${sf ? IC.chevR : IC.chevD}</div>`;
      if (!sf) h += `<div class="fm-svl">${S.pv.saved.map(s => `<div class="fm-sv ${cur === s.text ? 'on' : ''}" data-act="svuse" data-id="${s.id}"><span class="t">${esc(s.text)}</span><button class="fm-ib" data-act="pvdel" data-id="${s.id}">${IC.close}</button></div>`).join('')}</div>`;
    }
    return h;
  }
  const updPvText = () => { const t = sampleText(); $$('.fm-pvt[data-pv]').forEach(n => n.textContent = t); };
  function syncPv() {
    const cur = $('#fm-cur'); if (cur) cur.textContent = curLabel();
    if (hasCustom() !== lastHas) { lastHas = hasCustom(); const lm = $('#fm-lm'); if (lm) lm.innerHTML = lmHTML(); }
    const t = S.pv.custom.trim();
    $$('.fm-sv').forEach(n => { const s = S.pv.saved.find(x => x.id === n.dataset.id); n.classList.toggle('on', !!s && s.text === t); });
    updPvText();
  }
  let warmT = 0;
  const warmSoon = () => { clearTimeout(warmT); warmT = later(() => S.fonts.forEach(warm), 400); };
  function refreshPvBar() { const b = $('#fm-pvbar'); if (b) b.innerHTML = pvBar(); updPvText(); warmSoon(); }

  async function translate(text, tl, sl) {
    try {
      const r = await P.fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl || 'auto'}&tl=${tl}&dt=t&q=${encodeURIComponent(text)}`);
      if (!r.ok) throw new Error('http');
      const j = await r.json();
      const out = (j[0] || []).map(x => x[0]).join('');
      if (out) return out;
    } catch (e) {}
    const r2 = await P.fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${sl && sl !== 'auto' ? sl : 'Autodetect'}|${tl}`);
    const j2 = await r2.json();
    const t2 = j2 && j2.responseData && j2.responseData.translatedText;
    if (!t2) throw new Error('fail');
    return t2;
  }

  const eyeBtn = (act, on, key) => `<button class="fm-ib sm" data-act="${act}" ${key ? `data-key="${esc(key)}"` : ''}>${on ? IC.eyeoff : IC.eye}</button>`;

  /* ----- 字体库 ----- */
  const tagOf = { url: '链接', css: 'CSS', html: 'HTML', file: '本地' };
  let selMode = false, exScope = 'all', exSel = new Set(), exq = '', tq = '';
  const selIds = new Set(), catEdit = new Set();

  function fontRow(f) {
    const open = libOpen.has(f.id), editing = nameEdit.has(f.id), sel = selIds.has(f.id);
    const ck = selMode ? `<span class="fm-ck ${sel ? 'on' : ''}">${sel ? IC.check : ''}</span>` : '';
    const tools = (open && !selMode) ? `<button class="fm-ib sm" data-act="nedit">${IC.edit}</button><button class="fm-ib sm dng" data-act="del">${IC.bin}</button>` : '';
    const head = `<div class="fm-lrow" data-act="flopen">${ck}<span class="nm">${esc(f.name)}</span><span class="fm-tag">${tagOf[f.kind]}</span>${tools}${selMode ? '' : (open ? IC.chevU : IC.chevD)}</div>`;
    if (!open || selMode) return `<div class="fm-li" data-id="${f.id}">${head}</div>`;
    if (lazyKind(f) && !loaded.has(f.id)) ensureMounted(f);
    let st = '';
    const needName = (f.kind === 'css' || f.kind === 'html') && (!lazyKind(f) || loaded.has(f.id)) && !(f.fams && f.fams.length) && !f.famGuess;
    if (errs.get(f.id)) st = errs.get(f.id); else if (needName) st = '未检测到字体名，请在下方填写';
    const guess = (f.kind === 'css' || f.kind === 'html') && (!lazyKind(f) || loaded.has(f.id)) && !(f.fams && f.fams.length)
      ? `<input type="text" class="fm-guess" placeholder="CSS 中的 font-family 名称" value="${esc(f.famGuess || '')}" style="margin:.4em 0 .3em">` : '';
    const ned = editing ? `<div class="fm-ned"><input type="text" class="fm-nm" value="${esc(f.name)}" placeholder="字体名称" autocomplete="off" spellcheck="false"><button class="fm-sbtn" data-act="nsave">保存</button><button class="fm-sbtn" data-act="nclear">清空</button></div>` : '';
    return `<div class="fm-li" data-id="${f.id}">${head}<div class="fm-lbody">${ned}
      <div class="fm-pvt" data-pv="1" data-fv="f:${f.id}" style="font-family:${fam1('f:' + f.id)}">${esc(sampleText())}</div>
      ${st ? `<div class="fm-li-st bad">${esc(st)}</div>` : ''}${guess}</div></div>`;
  }
  function libList() {
    const kw = lq.trim().toLowerCase();
    const list = S.fonts.filter(f => !kw || f.name.toLowerCase().includes(kw));
    if (!S.fonts.length) return `<div class="fm-card"><div class="fm-empty">暂无字体</div></div>`;
    const nf = `<div class="fm-card"><div class="fm-empty">Not Found</div></div>`;
    if (!S.cats.length) return list.length ? `<div class="fm-card">${list.map(fontRow).join('')}</div>` : nf;
    const secs = [...S.cats.map(c => ({ c, list: list.filter(f => f.cat === c.id) })), { c: null, list: list.filter(f => !f.cat) }];
    let h = '';
    for (const sc of secs) {
      if (kw && !sc.list.length) continue;
      const id = sc.c ? sc.c.id : '';
      const fold = S.ui.fold['c:' + (id || '_')] && !kw;
      const tools = (sc.c && !fold) ? `<button class="fm-ib sm" data-act="cedit">${IC.edit}</button><button class="fm-ib sm dng" data-act="cdel">${IC.bin}</button>` : '';
      h += `<div class="fm-cat" data-cid="${id}"><div class="fm-chd" data-act="cfold"><span class="nm">${esc(sc.c ? sc.c.name : '未分类')}</span><span class="fm-cnt">${sc.list.length}</span>${tools}${fold ? IC.chevR : IC.chevD}</div>`;
      if (sc.c && catEdit.has(id)) h += `<div class="fm-ned"><input type="text" class="fm-cn" value="${esc(sc.c.name)}" placeholder="分类名称" autocomplete="off" spellcheck="false"><button class="fm-sbtn" data-act="csave">保存</button><button class="fm-sbtn" data-act="cclear">清空</button></div>`;
      if (!fold) h += `<div class="fm-card">${sc.list.length ? sc.list.map(fontRow).join('') : '<div class="fm-empty">暂无字体</div>'}</div>`;
      h += `</div>`;
    }
    return h || nf;
  }
  const visFonts = () => { const kw = lq.trim().toLowerCase(); return S.fonts.filter(f => !kw || f.name.toLowerCase().includes(kw)); };
  const toolsHTML = () => `<button class="fm-mini" data-act="exopen">导出</button><button class="fm-mini" data-act="selmode">${selMode ? '完成' : '整理'}</button><button class="fm-mini" data-act="catnew">新建分类</button>${selMode ? `<span class="sp"></span><span class="fm-sub" style="margin:0">已选 ${selIds.size}</span><button class="fm-mini" data-act="selall">${(() => { const v = visFonts(); return v.length && v.every(f => selIds.has(f.id)) ? '全不选' : '全选'; })()}</button><button class="fm-mini" data-act="mvopen">移入分类</button><button class="fm-mini" data-act="seldel" style="color:var(--dng)">删除</button>` : ''}`;
  function bRow(p) {
    const val = 'p:' + p[0], open = pvOpen.has(val);
    if (open) ensureMounted(BI.get(p[0]));
    const head = `<div class="fm-lrow" data-act="bpv" data-val="${val}"><span class="nm">${esc(p[1])}</span>${open ? `<button class="fm-ib sm dng" data-act="bdel" data-val="${val}">${IC.bin}</button>` : ''}${open ? IC.chevU : IC.chevD}</div>`;
    if (!open) return `<div class="fm-li">${head}</div>`;
    return `<div class="fm-li">${head}<div class="fm-lbody"><div class="fm-pvt" data-pv="1" data-fv="${val}" style="font-family:${fam1(val)}">${esc(sampleText())}</div>${errs.get('bi-' + p[0]) ? `<div class="fm-li-st bad">${esc(errs.get('bi-' + p[0]))}</div>` : ''}</div></div>`;
  }
  function blistHTML() {
    const kw = lq.trim().toLowerCase();
    if (S.ui.fold.libBuiltin && !kw) return '';
    const list = visiblePresets().filter(p => !kw || p[1].toLowerCase().includes(kw));
    return list.length ? `<div class="fm-card">${list.map(bRow).join('')}</div>` : '';
  }
  const refreshB = () => { const b = $('#fm-blist'); if (b) b.innerHTML = blistHTML(); };
  const refreshLib = () => { refreshB(); const l = $('#fm-llist'); if (l) l.innerHTML = libList(); const t = $('#fm-tools'); if (t) t.innerHTML = toolsHTML(); };

  /* ----- 字体配方：保存 / 改名 / 删除 / 使用，并可绑定到酒馆主题 ----- */
  const recEdit = new Set(); let recName = '';
  const boundOf = n => { const b = S.bind[n]; if (!b) return null; if (String(b).startsWith('font:')) return { name: '字体 · ' + fontName(b.slice(5)) }; return S.recipes.find(r => r.id === b) || null; };
  const inUse = r => !!(S.use && S.use.id === r.id && S.use.theme === curTheme());
  const snapNow = () => JSON.parse(JSON.stringify({ g: S.g, cx: S.cx, colors: S.colors, fx: S.fx, eye: S.eye }));
  const uniqName = base => { let n = base, i = 2; while (S.recipes.some(r => r.name === n)) n = base + ' ' + (i++); return n; };
  function recipeListHTML() {
    if (!S.recipes.length) return `<div class="fm-card"><div class="fm-empty">暂无配方</div></div>`;
    return `<div class="fm-svl">` + S.recipes.map(r => recEdit.has(r.id)
      ? `<div class="fm-rec" data-id="${r.id}"><div class="fm-ned"><input type="text" class="fm-rn" value="${esc(r.name)}" placeholder="配方名称" autocomplete="off" spellcheck="false"><button class="fm-sbtn" data-act="rnsave">保存</button><button class="fm-sbtn" data-act="rnclear">清空</button></div></div>`
      : `<div class="fm-sv fm-rec ${inUse(r) ? 'on' : ''}" data-id="${r.id}" data-act="ruse"><span class="t">${esc(r.name)}</span>${inUse(r) ? '<button class="fm-mini" data-act="runuse">取消</button>' : ''}<button class="fm-ib" data-act="rren">${IC.edit}</button><button class="fm-ib dng" data-act="rdel">${IC.bin}</button></div>`).join('') + `</div>`;
  }
  function recipeSec() {
    const folded = S.ui.fold.recipe;
    const h = `<div class="fm-gh fold" data-act="fold" data-k="recipe"><span>字体配方 · ${S.recipes.length}</span>${folded ? IC.chevR : IC.chevD}</div>`;
    if (folded) return h;
    return h + `<div class="fm-hint">配方保存当前的字体、字号、粗细、颜色和文字效果。点击配方即可使用到当前页面。</div>
      <div class="fm-prow"><input type="text" id="fm-rname" placeholder="配方名称，留空自动命名" value="${esc(recName)}" autocomplete="off" spellcheck="false"><button class="fm-sbtn" data-act="rsave">保存当前</button></div><div id="fm-rlist">${recipeListHTML()}</div>`;
  }
  const refreshRec = () => { const l = $('#fm-rlist'); if (l) l.innerHTML = recipeListHTML(); const t = $('#fm-tlist'); if (t) t.innerHTML = themeListHTML(); };
  function askBind(th) {
    cfm = null; const cur = boundOf(th);
    mask.innerHTML = `<div class="fm-dlg"><div class="t">绑定</div><div class="m">${esc(th)}${cur ? '\n当前：' + esc(cur.name) : ''}</div><div class="fm-mvl"><button data-act="bfont" data-th="${esc(th)}">仅绑定字体</button><button data-act="brec" data-th="${esc(th)}">绑定字体配方</button></div><div class="b col">${cur ? `<button class="dng" data-act="bun" data-th="${esc(th)}">解除绑定</button>` : ''}<button data-act="cno">取消</button></div></div>`;
    mask.hidden = false;
  }
  function askBindRec(th) {
    cfm = null; const cur = boundOf(th);
    mask.innerHTML = `<div class="fm-dlg"><div class="t">绑定字体配方</div><div class="m">${esc(th)}${cur ? '\n当前：' + esc(cur.name) : ''}</div><div class="fm-mvl"><button data-act="bnow" data-th="${esc(th)}">绑定当前配方</button>${S.recipes.map(r => `<button data-act="bto" data-th="${esc(th)}" data-id="${r.id}">${esc(r.name)}</button>`).join('')}</div><div class="b col">${cur ? `<button class="dng" data-act="bun" data-th="${esc(th)}">解除绑定</button>` : ''}<button data-act="bback" data-th="${esc(th)}">返回</button></div></div>`;
    mask.hidden = false;
  }
  function themeListHTML() {
    const names = themeNames(), cur = curTheme(), kw = tq.trim().toLowerCase();
    if (!names.length) return `<div class="fm-card"><div class="fm-empty">未检测到酒馆主题</div></div>`;
    const list = names.filter(n => !kw || n.toLowerCase().includes(kw));
    if (!list.length) return `<div class="fm-card"><div class="fm-empty">Not Found</div></div>`;
    const row = n => { const r = boundOf(n); return `<div class="fm-prw" data-act="tbind" data-th="${esc(n)}" style="cursor:pointer"><span class="fm-pl">${esc(n)}${n === cur ? '<i>当前</i>' : ''}</span><span class="fm-bf">${r ? esc(r.name) : ''}</span>${IC.chevR}</div>`; };
    const sec = (t, arr) => arr.length ? `<div class="fm-gh"><span>${t} · ${arr.length}</span></div><div class="fm-card">${arr.map(row).join('')}</div>` : '';
    return sec('已绑定', list.filter(n => boundOf(n))) + sec('未绑定', list.filter(n => !boundOf(n)));
  }
  function themeSec() {
    const folded = S.ui.fold.theme;
    const h = `<div class="fm-gh fold" data-act="fold" data-k="theme"><span>主题绑定 · ${themeNames().length}</span>${folded ? IC.chevR : IC.chevD}</div>`;
    if (folded) return h;
    return h + `<div class="fm-srow">${searchBox('fm-tq', tq, '搜索主题', 'tq')}</div><div id="fm-tlist">${themeListHTML()}</div>`;
  }

  function tabFonts() {
    const kinds = [['url', '链接'], ['css', 'CSS'], ['html', 'HTML'], ['file', '本地']];
    let form;
    if (impKind === 'file') form = `<div class="fm-drop" data-act="pickfile">${IC.upload}<b>从本地上传</b><span class="fmt">支持导入TTF • OTF • WOFF • WOFF2文件</span><span class="fmt">支持导入JSON文件</span></div>`;
    else {
      const nmPh = { url: '字体名称，每行一个，与链接对应，留空使用默认', css: '字体名称，每行一个，与CSS对应，留空使用默认', html: '字体名称，每行一个，与HTML对应，留空使用默认' }[impKind];
      const field = impKind === 'url'
        ? `<textarea class="s" id="fm-imp-url" placeholder="上传字体链接，每行一个，可批量上传" spellcheck="false" autocapitalize="off">${esc(dr.url)}</textarea>`
        : impKind === 'css'
          ? `<textarea id="fm-imp-css" placeholder="@font-face / @import 代码，或 CSS 链接，可批量上传" spellcheck="false">${esc(dr.css)}</textarea>`
          : `<textarea id="fm-imp-html" placeholder="&lt;link href=&quot;…&quot; rel=&quot;stylesheet&quot;&gt;，可批量上传" spellcheck="false">${esc(dr.html)}</textarea>`;
      form = `${field}<textarea class="s" id="fm-imp-name" placeholder="${nmPh}" spellcheck="false" style="margin-top:.5em">${esc(dr.name)}</textarea><button class="fm-pri" data-act="add">${IC.plus}添加</button>`;
    }
    const folded = S.ui.fold.libMine && !lq.trim();
    const bFold = S.ui.fold.libBuiltin && !lq.trim();
    const mine = folded ? '' : `<div class="fm-srow">${searchBox('fm-lq', lq, '搜索', 'lq')}</div>
      <div id="fm-pvbar">${pvBar()}</div>
      <div class="fm-gh fold" data-act="fold" data-k="libBuiltin"><span>内置字体 · ${visiblePresets().length}</span>${bFold ? IC.chevR : IC.chevD}</div>
      <div id="fm-blist">${blistHTML()}</div>
      <div class="fm-gh fold" data-act="fold" data-k="fontList"><span>我的字体 · ${S.fonts.length}</span>${S.ui.fold.fontList ? IC.chevR : IC.chevD}</div>
      ${S.ui.fold.fontList ? '' : `<div class="fm-tools" id="fm-tools">${toolsHTML()}</div><div id="fm-llist">${libList()}</div>`}`;
    return `<div class="fm-links"><a href="https://fonts.zeoseven.com" target="_blank" rel="noopener">ZeoSeven${IC.ext}</a><a href="https://fonts.google.com" target="_blank" rel="noopener">Google Fonts${IC.ext}</a><a href="https://www.maoken.com" target="_blank" rel="noopener">Maoken${IC.ext}</a></div>
      <div class="fm-card pad">${seg(kinds, 'kind', impKind)}${form}<div class="fm-msg ${impType}">${esc(impMsg)}</div></div>
      <div class="fm-gh fold" data-act="fold" data-k="libMine"><span>字体 · ${visiblePresets().length + S.fonts.length}</span>${S.ui.fold.libMine ? IC.chevR : IC.chevD}</div>${mine}${recipeSec()}${themeSec()}`;
  }

  /* ----- 字体库导出 / 分类 / 打包 ----- */
  const b64 = buf => { let t = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 0x8000) t += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return P.btoa(t); };
  const unb64 = t => { const bin = P.atob(t), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; };
  const fname = t => `Pie字体管理-${t}-${new Date().toISOString().slice(0, 10)}.json`;
  const tick = () => new Promise(r => P.setTimeout(r, 0));
  /* 分块转 base64 并分段写入 Blob，避免一次性拼出巨大的字符串（大字体文件会把手机浏览器撑爆，表现为卡住后页面自动刷新） */
  async function fileToParts(v, push) {
    const size = v.size != null ? v.size : v.byteLength, STEP = 3 * 8192;
    const isBlob = typeof v.arrayBuffer === 'function';
    for (let i = 0; i < size; i += STEP) {
      let u;
      if (isBlob) u = new Uint8Array(await v.slice(i, Math.min(size, i + STEP)).arrayBuffer());
      else if (ArrayBuffer.isView(v)) u = new Uint8Array(v.buffer, v.byteOffset + i, Math.min(STEP, size - i));
      else u = new Uint8Array(v, i, Math.min(STEP, size - i));
      push(P.btoa(String.fromCharCode.apply(null, u)));
      if ((i / STEP) % 16 === 15) await tick();
    }
  }
  async function packBlob(head, list, keepCat, onProg) {
    const parts = []; let buf = '';
    const push = t => { buf += t; if (buf.length >= (1 << 20)) { parts.push(buf); buf = ''; } };
    push(JSON.stringify(head).slice(0, -1) + ',"fonts":[');
    let n = 0;
    for (const f of list) {
      const o = JSON.parse(JSON.stringify(f));
      if (!keepCat) { const c = S.cats.find(x => x.id === f.cat); if (c) o.catName = c.name; delete o.cat; }
      let v = null;
      if (f.kind === 'file') { v = mem.get(f.id); if (!v) { try { v = await idbGet(f.id); } catch (e) {} } }
      const js = JSON.stringify(o);
      if (n++) push(',');
      if (v) { push(js.slice(0, -1) + ',"data":"'); await fileToParts(v, push); push('"}'); }
      else push(js);
      if (onProg) onProg(n, list.length);
      await tick();
    }
    push(']}'); if (buf) parts.push(buf);
    return new P.Blob(parts, { type: 'application/json' });
  }
  /* 打包完成后弹出「保存」按钮：由用户亲手点击来触发下载，手机浏览器 / 内置浏览器才不会拦截 */
  let packing = false, lastPack = null;
  function dropPack() { if (lastPack) { try { P.URL.revokeObjectURL(lastPack.url); } catch (x) {} lastPack = null; } }
  function showPack(name, blob) {
    dropPack();
    lastPack = { name, blob, url: P.URL.createObjectURL(blob) };
    const mb = blob.size / 1048576, sz = mb >= 1 ? mb.toFixed(1) + ' MB' : Math.max(1, Math.round(blob.size / 1024)) + ' KB';
    let canShare = false;
    try { canShare = !!(P.navigator.canShare && P.navigator.share && P.navigator.canShare({ files: [new P.File([blob], name, { type: 'application/json' })] })); } catch (x) {}
    mask.innerHTML = `<div class="fm-dlg"><div class="t">打包完成</div><div class="m">${esc(name)}<br>${sz}</div><div class="b col"><button class="ok" data-act="dlsave">保存文件</button>${canShare ? '<button data-act="dlshare">分享 / 存到文件</button>' : ''}<button data-act="cno">关闭</button></div></div>`;
    mask.hidden = false;
  }
  function savePack() {
    if (!lastPack) return;
    const a = doc.createElement('a'); a.href = lastPack.url; a.download = lastPack.name; a.style.display = 'none'; doc.body.appendChild(a); a.click(); a.remove();
  }
  async function sharePack() {
    if (!lastPack) return;
    try { await P.navigator.share({ files: [new P.File([lastPack.blob], lastPack.name, { type: 'application/json' })] }); } catch (e) { if (!e || e.name !== 'AbortError') toast('分享失败，请改用「保存文件」'); }
  }
  const packErr = e => { packing = false; try { console.error('[字体管理] 导出失败', e); } catch (x) {} toast('导出失败：' + ((e && e.message) || '内存不足或文件过大，请减少选择数量后分批导出'), 5000); };
  let packBad = [];
  async function addPacked(arr, keepCat, strict) {
    let n = 0; packBad = [];
    if (strict) await ensureSigs();
    const dd = dupSets();
    for (const o of arr) {
      if (!o || !o.kind || !o.id) continue;
      const e = Object.assign({}, o), data = e.data, cn = e.catName; delete e.data; delete e.catName;
      if (S.fonts.some(f => f.id === e.id)) { if (strict) packBad.push(`${e.name || '字体'}：该字体已存在`); continue; }
      if (strict) {
        if (e.kind === 'file' && data && !e.sig) { try { e.sig = fileSig(unb64(data)); } catch (x) {} }
        const why = dupWhy(e, dd); if (why) { packBad.push(`${e.name || '字体'}：${why}`); continue; }
        dupAdd(e, dd);
      }
      if (!keepCat) {
        e.cat = '';
        if (cn) { let c = S.cats.find(x => x.name === cn); if (!c) { c = { id: uid(), name: cn }; S.cats.push(c); } e.cat = c.id; }
      }
      if (e.kind === 'file') {
        if (!data) continue;
        const buf = unb64(data); try { await idbPut(e.id, buf); } catch (x) { mem.set(e.id, buf); }
      }
      S.fonts.push(e); if (!lazyKind(e)) await mount(e).catch(() => false); n++;
    }
    save(); apply(); return n;
  }
  function removeFont(e) {
    unmount(e); if (e.kind === 'file') idbDel(e.id).catch(() => {});
    S.fonts = S.fonts.filter(f => f.id !== e.id);
    for (const k of GROUPS) if (S.g[k].family === 'f:' + e.id) S.g[k].family = '';
    for (const k of CKEYS) if (S.cx[k].family === 'f:' + e.id) S.cx[k].family = '';
    for (const k in S.bind) if (S.bind[k] === 'f:' + e.id) delete S.bind[k];
    if (S.ui.pf === 'f:' + e.id) S.ui.pf = '';
    theme();
    libOpen.delete(e.id); nameEdit.delete(e.id); selIds.delete(e.id);
  }
  function exListHTML() {
    const kw = exq.trim().toLowerCase(), list = S.fonts.filter(f => !kw || f.name.toLowerCase().includes(kw));
    return list.length ? list.map(f => `<div class="fm-exi" data-act="exchk" data-id="${f.id}"><span class="fm-ck ${exSel.has(f.id) ? 'on' : ''}">${exSel.has(f.id) ? IC.check : ''}</span><span class="nm">${esc(f.name)}</span><span class="fm-tag">${tagOf[f.kind]}</span></div>`).join('') : '<div class="fm-empty">Not Found</div>';
  }
  const exCount = () => `已选 ${exSel.size} / ${S.fonts.length}`;
  function openExport() {
    if (!S.fonts.length) { toast('字体库是空的'); return; }
    exSel = new Set(S.fonts.map(f => f.id)); exq = ''; cfm = null;
    mask.innerHTML = `<div class="fm-dlg big"><div class="t">导出字体</div>${searchBox('fm-exq', '', '搜索字体', 'exq')}
      <div class="fm-exh"><button class="fm-mini" data-act="exall">全选</button><button class="fm-mini" data-act="exnone">全不选</button><span class="sp" id="fm-exn">${exCount()}</span></div>
      <div class="fm-exl" id="fm-exl">${exListHTML()}</div>
      <div class="b"><button data-act="cno">取消</button><button class="ok" data-act="exgo">导出</button></div></div>`;
    mask.hidden = false;
  }
  async function exportFonts() {
    const list = S.fonts.filter(f => exSel.has(f.id)); if (!list.length) { toast('没有选中字体'); return; }
    if (packing) { toast('正在打包，请稍候…'); return; }
    packing = true;
    try {
      toast('正在打包…', 60000);
      const blob = await packBlob({ fmType: 'pie-fonts', version: 1 }, list, false, (n, t) => toast(`正在打包 ${n}/${t}…`, 60000));
      packing = false; closeAsk(); toast(`已打包 ${list.length} 个字体`); showPack(fname('字体库'), blob);
    } catch (e) { packErr(e); }
  }
  function askMove() {
    if (!selIds.size) { toast('请先选择字体'); return; }
    cfm = null;
    mask.innerHTML = `<div class="fm-dlg"><div class="t">移入分类 · ${selIds.size} 个字体</div><div class="fm-mvl"><button data-act="mvto" data-id="">未分类</button>${S.cats.map(c => `<button data-act="mvto" data-id="${c.id}">${esc(c.name)}</button>`).join('')}</div>
      <div class="fm-ned"><input type="text" id="fm-newcat" placeholder="新分类名称" autocomplete="off"><button class="fm-sbtn" data-act="mvnew">创建并移入</button></div>
      <div class="b"><button data-act="cno">取消</button></div></div>`;
    mask.hidden = false;
  }
  function moveSel(cid) {
    S.fonts.forEach(f => { if (selIds.has(f.id)) f.cat = cid; });
    selIds.clear(); closeAsk(); save(); render(); toast('已移入分类');
  }
  function askCatDel(id) {
    const c = S.cats.find(x => x.id === id); if (!c) return;
    const n = S.fonts.filter(f => f.cat === id).length; cfm = null;
    mask.innerHTML = `<div class="fm-dlg"><div class="t">删除分类</div><div class="m">「${esc(c.name)}」里有 ${n} 个字体。</div><div class="b col"><button class="ok" data-act="cdelonly" data-id="${id}">只删除分类，字体保留</button><button class="dng" data-act="cdelall" data-id="${id}">删除分类和其中的字体</button><button data-act="cno">取消</button></div></div>`;
    mask.hidden = false;
  }

  /* ----- 导入导出（整个脚本 / 当前配方） ----- */
  async function exportScope(scope) {
    if (packing) { toast('正在打包，请稍候…'); return; }
    packing = true;
    try {
      toast('正在打包…', 60000);
      const prog = (n, t) => toast(`正在打包 ${n}/${t}…`, 60000);
      let blob, name;
      if (scope === 'all') {
        const st = JSON.parse(JSON.stringify(S)); st.fonts = [];
        blob = await packBlob({ fmType: 'pie-fm', kind: 'all', version: 1, state: st }, S.fonts, true, prog); name = fname('全部');
      } else {
        const refs = new Set();
        [...GROUPS.map(k => S.g[k].family), ...CKEYS.map(k => S.cx[k].family)].forEach(v => { if (v && v.startsWith('f:')) refs.add(v.slice(2)); });
        const used = S.fonts.filter(f => refs.has(f.id));
        blob = await packBlob({ fmType: 'pie-fm', kind: 'recipe', version: 1, recipe: JSON.parse(JSON.stringify({ g: S.g, cx: S.cx, colors: S.colors, fx: S.fx, eye: S.eye })) }, used, false, prog); name = fname('配方');
      }
      packing = false; toast('已打包'); showPack(name, blob);
    } catch (e) { packErr(e); }
  }
  async function doImportAll(j) {
    S.fonts.forEach(e => { unmount(e); if (e.kind === 'file') idbDel(e.id).catch(() => {}); });
    S = loadState(Object.assign({}, j.state, { fonts: [] }));
    pick = null; libOpen.clear(); nameEdit.clear(); catEdit.clear(); selIds.clear(); selMode = false;
    await addPacked(j.fonts || [], true);
    apply(); theme(); updEnable(); updBall(); applySize(); placeBall(); save(); render(true); toast('已导入全部内容');
  }
  async function doImportRecipe(j) {
    const r = j.recipe || {};
    for (const k of GROUPS) Object.assign(S.g[k], r.g && r.g[k]);
    for (const k of CKEYS) Object.assign(S.cx[k], r.cx && r.cx[k]);
    Object.assign(S.colors, r.colors); S.eye = !!r.eye;
    for (const k of STYLE_KEYS) Object.assign(S.fx[k], r.fx && r.fx[k]);
    await addPacked(j.fonts || [], false);
    apply(); save(); render(); toast('已导入当前配方');
  }
  fileEl2.addEventListener('change', async () => {
    const f = (fileEl2.files || [])[0];
    try {
      if (!f) return;
      const j = JSON.parse(new P.TextDecoder().decode(await readBuf(f)));
      if (!j || j.fmType !== 'pie-fm') throw new Error('不是本脚本导出的配置文件');
      if (j.kind !== exScope) throw new Error(`这是“${j.kind === 'all' ? '全部内容' : '当前配方'}”文件，请切换到对应选项再导入`);
      if (j.kind === 'all') ask('导入全部内容', '将覆盖当前全部设置和字体库。\n确定继续吗？', '导入', true, () => { doImportAll(j); });
      else await doImportRecipe(j);
    } catch (err) { toast((err && err.message) || '导入失败'); }
    finally { try { fileEl2.value = ''; } catch (x) {} }
  });

  /* ----- 设置 ----- */
  function tabLook() {
    const fb = followVars(), U = S.ui, F = U.fold, bcl = ballCols();
    const bgs = [['gray', '灰白', '#f4f4f5'], ['white', '纯白', '#ffffff'], ['dark', '深色', '#1b1b1d'], ['follow', '跟随酒馆', fb ? fb.bg : '#999999'], ['custom', '自定义', U.custom]];
    const uirow = (k, lb) => `<div class="fm-prw" data-ui="${k}"><span class="fm-pl">${lb}</span><input type="number" inputmode="decimal" step="1" placeholder="${UD[k]}${UNIT[k]}" value="${U[k] ?? ''}"><button class="fm-ib sm" data-act="uirs" data-k="${k}">${IC.reset}</button></div>`;
    const secRow = (k, lb) => `<div class="fm-prw" data-act="fold" data-k="${k}" style="cursor:pointer"><span class="fm-pl">${lb}</span>${F[k] ? IC.chevR : IC.chevD}</div>`;
    const crow = (attr, lb, v, ph, rs, dflt) => `<div class="fm-prw" ${attr}="1"><span class="fm-pl">${lb}</span>${colorCtl(v, ph, dflt)}<button class="fm-ib sm" data-act="${rs}">${IC.reset}</button></div>`;
    const sec = (k, lb, inner) => secRow(k, lb) + (F[k] ? '' : inner);
    const shapes = `<div class="fm-shps">${SHAPES.map(([k, n]) => `<span class="fm-shp ${U.ballShape === k ? 'on' : ''}" data-act="ballshape" data-v="${k}" title="${n}"><svg viewBox="-8 -8 116 116"><g>${ballShapeEl(k)}</g></svg></span>`).join('')}</div>`;
    const colorIn = crow('data-ballc', '色号', U.ballColor, bcl.bg, 'ballcrs', bcl.bg) + `<div class="fm-prw"><span class="fm-pl">跟随酒馆</span>${swH('ballfollow', U.ballFollow)}</div>`;
    const borderIn = `<div class="fm-prw"><span class="fm-pl">开启边框</span>${swH('ballborder', U.ballBorder)}</div><div class="${U.ballBorder ? '' : 'fm-dim'}">${crow('data-ballb', '边框颜色', U.ballBorderColor, bcl.ring, 'ballbcrs', bcl.ring)}</div>`;
    const dotIn = `<div class="fm-prw"><span class="fm-pl">开启圆点</span>${swH('balldoton', U.ballDotOn)}</div><div class="${U.ballDotOn ? '' : 'fm-dim'}">${crow('data-balld', '激活颜色', U.ballDot, bcl.on, 'balldcrs', bcl.on)}${crow('data-balldo', '未激活颜色', U.ballDotOff, bcl.off, 'balldocrs', bcl.off)}</div>
      <div class="${U.ballDotOn ? '' : 'fm-dim'}"><div class="fm-prw"><span class="fm-pl">圆点边框</span>${swH('balldotborder', U.ballDotBorder)}</div><div class="${U.ballDotBorder ? '' : 'fm-dim'}">${crow('data-balldb', '边框颜色', U.ballDotBorderColor, bcl.bg, 'balldbcrs', bcl.bg)}</div></div>`;
    const icons = `<div class="fm-shps">${BICONS.map(([k, n]) => `<span class="fm-ico ${U.ballIcon === k ? 'on' : ''}" data-act="ballicon" data-v="${k}" title="${n}">${ballIconSvg(k, U.ballIconSolid)}</span>`).join('')}</div>` + seg([['hollow', '空心'], ['solid', '实心']], 'iconstyle', U.ballIconSolid ? 'solid' : 'hollow');
    const iconIn = icons + uirow('ballIconSize', '大小') + crow('data-ballic', '颜色', U.ballIconColor, bcl.icon, 'balliccrs', bcl.icon);
    const pfRow = `<div class="fm-sel" data-act="pick" data-u="pf"><span class="fl">字体</span><span class="fp" style="font-family:${fam1(U.pf)}">${esc(U.pf ? fontName(U.pf) : '系统默认')}</span>${IC.chevR}</div>`;
    return `<div class="fm-lb">渲染</div>
      <div class="fm-card"><div class="fm-prw"><span class="fm-pl">实时渲染</span>${swH('livesw', !!S.live)}</div></div>
      <div class="fm-lb">面板颜色</div>
      <div class="fm-card"><div class="fm-bgs">${bgs.map(([k, n, c]) => `<div class="fm-bgo ${U.bg === k ? 'on' : ''}" data-act="bg" data-v="${k}"><div class="sq" style="background:${c}"></div>${n}</div>`).join('')}</div>
      ${U.bg === 'custom' ? `<div class="fm-c" style="border-top:1px solid var(--line)"><span class="fm-pl">自定义颜色</span><label class="fm-dot" style="background:${esc(U.custom)};width:2em;height:2em"><input type="color" id="fm-bgc" value="${U.custom}"></label></div>` : ''}</div>
      <div class="fm-lb">面板设置</div>
      <div class="fm-card">${UIP.map(([k, lb]) => uirow(k, lb)).join('')}${uirow('panelTr', '透明度')}</div>
      <div class="fm-lb">面板字体</div>
      ${pfRow}
      <div class="fm-card"><div class="fm-prw" data-fc="1"><span class="fm-pl">字体颜色</span>${colorCtl(U.fc)}<button class="fm-ib sm" data-act="fcrs">${IC.reset}</button></div></div>
      <div class="fm-lb">悬浮球</div>
      <div class="fm-card">
        <div class="fm-prw"><span class="fm-pl">开启悬浮球</span>${swH('ballsw', U.ball && !U.ballHidden)}</div>
        ${sec('ballSizeSec', '大小', uirow('ballSize', '数值'))}
        ${sec('ballShape', '形状', shapes)}
        ${sec('ballColorSec', '颜色', colorIn)}
        ${sec('ballTrSec', '透明度', uirow('ballTr', '数值'))}
        ${sec('ballBorderSec', '边框', borderIn)}
        ${sec('ballDotSec', '圆点', dotIn)}
        ${sec('ballIconSec', '中央图标', iconIn)}
      </div>
      <div class="fm-lb">位置</div>
      <div class="fm-card"><div class="fm-prw"><span class="fm-pl">面板位置</span><button class="fm-ib sm" data-act="rspanel">${IC.reset}</button></div>
        <div class="fm-prw"><span class="fm-pl">悬浮球位置</span><button class="fm-ib sm" data-act="rsball">${IC.reset}</button></div></div>
      <div class="fm-lb">备份</div>
      <div class="fm-card pad">${seg([['all', '全部内容'], ['recipe', '当前配方']], 'exscope', exScope)}<div class="fm-btnrow"><button data-act="doexport">导出</button><button data-act="doimport">导入</button></div></div>
      <div class="fm-lb">重置</div>
      <div class="fm-rsb"><button class="fm-btn block" data-act="rs-style">${IC.reset}重置面板样式</button><small>面板颜色、大小、字号、字体、字体颜色</small></div>
      <div class="fm-rsb"><button class="fm-btn block" data-act="rs-font">${IC.reset}重置字体和颜色样式</button><small>排版参数、字体选择、各类文字颜色</small></div>
      <div class="fm-dz"><div class="t">危险操作</div><button class="fm-danger" data-act="rs-all">${IC.trash}<span>清空设置</span></button>
        <small>清空全部设置，并删除字体库中所有字体，无法恢复</small></div>`;
  }

    /* ----- 选择字体 ----- */
  const presetItems = () => visiblePresets().map(p => ({ val: 'p:' + p[0], name: p[1], css: preFam(p[0]) }));
  const mineItems = () => S.fonts.map(f => ({ val: 'f:' + f.id, name: f.name, css: resolveFamily('f:' + f.id), cat: f.cat || '' }));
  const tgGet = t => t.t === 'fm' ? (t.k === 'fm' ? S.fmt.family : S.fmt[t.k].family || '') : t.t === 'th' ? S.th.family : t.t === 'sb' ? (S.g[t.k].sbFamily || '') : t.t === 'l' ? ((S.g[t.g].lang || {})[t.k] || '') : t.t === 'b' ? (String(S.bind[t.k] || '').startsWith('font:') ? S.bind[t.k].slice(5) : '') : t.t === 'u' ? (S.ui[t.k] || '') : t.t === 'c' ? S.cx[t.k].family : S.g[t.k].family;
  const tgSet = (t, v) => { if (t.t === 'fm') (t.k === 'fm' ? S.fmt : S.fmt[t.k]).family = v; else if (t.t === 'th') S.th.family = v; else if (t.t === 'sb') S.g[t.k].sbFamily = v; else if (t.t === 'l') { const L = S.g[t.g].lang || (S.g[t.g].lang = {}); if (v) L[t.k] = v; else delete L[t.k]; } else if (t.t === 'b') { if (v) S.bind[t.k] = 'font:' + v; else delete S.bind[t.k]; } else if (t.t === 'u') S.ui[t.k] = v; else if (t.t === 'c') S.cx[t.k].family = v; else S.g[t.k].family = v; };
  const tgName = t => t.t === 'fm' ? '特殊格式 · 首字' : t.t === 'th' ? '小剧场' : t.t === 'sb' ? '状态栏 · ' + (GNAME[t.k] || '') : t.t === 'l' ? (GNAME[t.g] || '') + ' · ' + ((FLANGS.find(l => l[0] === t.k) || [])[1] || '') + '字体' : t.t === 'b' ? t.k : t.t === 'u' ? '面板字体' : t.t === 'c' ? ((CITEMS.find(c => c[0] === t.k) || [])[1] || '') : GNAME[t.k];
  function fiHTML(it, isCur) {
    const open = pvOpen.has(it.val);
    const isPend = !!(pendPick && pendPick.pk === pick && !S.live && pendPick.val === it.val);
    let eid = '';
    if (open && it.val.startsWith('p:')) { const b = BI.get(it.val.slice(2)); if (b) { eid = b.id; ensureMounted(b); } }
    else if (open && it.val.startsWith('f:')) { const f = S.fonts.find(x => x.id === it.val.slice(2)); if (f) { eid = f.id; if (lazyKind(f) && !loaded.has(f.id)) ensureMounted(f); } }
    return `<div class="fm-fi ${isCur || isPend ? 'sel' : ''} ${open ? 'open' : ''}"><div class="fm-fr" data-act="choose" data-val="${esc(it.val)}"><span class="nm">${esc(it.name)}</span>${isCur ? IC.check : ''}${(isPend || (open && !S.live && !isCur)) ? `<button data-act="pkok" data-val="${esc(it.val)}" style="margin-left:.4em;padding:.25em .8em;border:0;border-radius:999px;background:var(--acc);color:var(--on);font-size:.9em;flex-shrink:0">应用</button>` : ''}${eyeBtn('pvt', open, it.val)}</div>
      ${open ? `<div class="fm-pvt" data-pv="1" data-fv="${esc(it.val)}" style="font-family:${esc(it.css || 'inherit')}">${esc(sampleText())}</div>${errs.get(eid) ? `<div class="fm-li-st bad">${esc(errs.get(eid))}</div>` : ''}` : ''}</div>`;
  }
  function fontListHTML() {
    const cur = tgGet(pick), kw = q.trim().toLowerCase();
    const pres = presetItems(), mine = mineItems();
    const match = it => !kw || it.name.toLowerCase().includes(kw);
    let h = '';
    if (cur) {
      let it = [...pres, ...mine].find(x => x.val === cur);
      if (!it && cur.startsWith('p:') && PRE_MAP[cur.slice(2)]) { const p = PRE_MAP[cur.slice(2)]; it = { val: cur, name: p[1], css: preFam(p[0]) }; }
      if (it && match(it)) h += `<div class="fm-gh"><span>当前使用</span></div>` + fiHTML(it, true);
    }
    const sec = (key, title, arr) => {
      const list = arr.filter(it => it.val !== cur && match(it)); if (!list.length) return '';
      const folded = S.ui.fold[key] && !kw;
      return `<div class="fm-gh fold" data-act="fold" data-k="${key}"><span>${title} · ${list.length}</span>${folded ? IC.chevR : IC.chevD}</div>` + (folded ? '' : list.map(it => fiHTML(it, false)).join(''));
    };
    h += sec('builtin', '内置字体', pres);
    {
      const list = mine.filter(it => it.val !== cur && match(it));
      if (list.length) {
        const folded = S.ui.fold.mine && !kw;
        h += `<div class="fm-gh fold" data-act="fold" data-k="mine"><span>我的字体 · ${list.length}</span>${folded ? IC.chevR : IC.chevD}</div>`;
        if (!folded) {
          if (!S.cats.length) h += list.map(it => fiHTML(it, false)).join('');
          else {
            const groups = [...S.cats.map(c => ({ id: c.id, name: c.name })), { id: '', name: '未分类' }];
            for (const gp of groups) {
              const gl = list.filter(it => (it.cat || '') === gp.id); if (!gl.length) continue;
              const fk = 'pc:' + (gp.id || '_'), gf = S.ui.fold[fk] && !kw;
              h += `<div class="fm-gh fold" data-act="pcfold" data-k="${fk}" style="margin-left:.7em"><span>${esc(gp.name)} · ${gl.length}</span>${gf ? IC.chevR : IC.chevD}</div>` + (gf ? '' : gl.map(it => fiHTML(it, false)).join(''));
            }
          }
        }
      }
    }
    return h || '<div class="fm-empty">Not Found</div>';
  }
  function pickerView() {
    return `<div class="fm-pk"><button class="fm-ib" data-act="pkback">${IC.back}</button><span class="fm-pkt">选择字体 · ${esc(tgName(pick))}</span><button class="fm-ib" data-act="pkreset" title="恢复默认">${IC.reset}</button></div>
      <div class="fm-srow">${searchBox('fm-q', q, '搜索', 'q')}</div>
      <div id="fm-pvbar">${pvBar()}</div>
      <div id="fm-flist">${fontListHTML()}</div>`;
  }
  function render(resetScroll) {
    const st = body.scrollTop;
    body.innerHTML = pick ? pickerView() : ({ type: tabType, color: tabColor, fonts: tabFonts, look: tabLook }[S.tab] || tabType)();
    $$('.fm-tabs>span').forEach(s => s.classList.toggle('on', s.dataset.v === S.tab && !pick));
    body.scrollTop = resetScroll ? 0 : st;
  }
  function refreshAfterFont() {
    if (panel.style.display !== 'flex') return;
    const ae = SR.activeElement;
    if (pick) { $$('.fm-pvt[data-fv]').forEach(n => { n.style.fontFamily = resolveFamily(n.dataset.fv) || 'inherit'; }); }
    else if (S.tab === 'fonts') { const l = $('#fm-llist'); if (l && !(ae && l.contains(ae))) l.innerHTML = libList(); refreshB(); $$('.fm-pvt[data-fv]').forEach(n => { n.style.fontFamily = resolveFamily(n.dataset.fv) || 'inherit'; }); }
  }
  function updEnable() {
    $('.fm-sw').classList.toggle('on', S.enabled);
    btn.classList.toggle('on', S.enabled);
  }
  function updBall() {
    btn.innerHTML = `<svg class="bgs" viewBox="0 0 100 100" preserveAspectRatio="none"><g>${ballShapeEl(S.ui.ballShape)}</g></svg>` + ballIconSvg(S.ui.ballIcon, S.ui.ballIconSolid) + (S.ui.ballDotOn ? '<i></i>' : '');
    btn.classList.toggle('nb', S.ui.ballBorder === false);
    btn.classList.toggle('ndb', S.ui.ballDotBorder === false);
    btn.style.setProperty('--bs', uiVal('ballSize') + 'px');
    btn.style.setProperty('--bis', uiVal('ballIconSize') + '%');
    btn.style.setProperty('--bop', 1 - clamp(uiVal('ballTr'), 0, 90) / 100);
    btn.style.display = (S.ui.ball && !S.ui.ballHidden) ? 'flex' : 'none';
  }

  /* ========== 添加字体 ========== */
  const nameFromUrl = u => { try { const m = /[?&]family=([^:&;]+)/i.exec(u); if (m) return decodeURIComponent(m[1].replace(/\+/g, ' ')); return decodeURIComponent(u.split('#')[0].split('?')[0].split('/').pop()).replace(/\.[a-z0-9]+$/i, '') || '字体'; } catch (e) { return '字体'; } };
  const splitCss = text => {
    const re = /@import\s+(?:url\()?\s*["']?([^"')\s;]+)["']?\s*\)?[^;]*;/gi;
    const links = [...text.matchAll(re)].map(m => m[1]);
    const rest = text.replace(re, '').trim();
    return { links, styles: rest ? [rest] : [] };
  };
  const isCssUrl = u => /\.css(\?|#|$)/i.test(u) || /fonts\.googleapis\.com\/css|fonts\.zeoseven\.com/i.test(u);
  function setMsg(t, type) { impMsg = t; impType = type || ''; const m = $('.fm-msg'); if (m) { m.textContent = t; m.className = 'fm-msg ' + (type || ''); } }
  const mkE = (kind, extra) => Object.assign({ id: uid(), kind, name: '', def: '', auto: true }, extra);

  function cssEntries(links, styles, kind) {
    const out = [];
    const text = styles.join('\n');
    const blocks = [...text.matchAll(/@font-face\s*\{[^}]*\}/gi)].map(m => m[0]);
    if (links.length && blocks.length) {
      /* 同时有链接和 @font-face：合并为一份字体 */
      const fams = [...new Set(blocks.map(b => famsFromText(b)[0]).filter(Boolean))];
      const e = mkE(kind, { links: [...links], styles: [blocks.join('\n')], fams, famGuess: '' });
      e.def = fams[0] || nameFromUrl(links[0]); e.name = e.def; return [e];
    }
    for (const l of links) { const e = mkE(kind, { links: [l], styles: [], fams: [], famGuess: '' }); e.def = nameFromUrl(l); e.name = e.def; out.push(e); }
    if (blocks.length) {
      const grp = new Map();
      for (const b of blocks) { const f = famsFromText(b)[0] || '字体'; if (!grp.has(f)) grp.set(f, []); grp.get(f).push(b); }
      for (const [f, arr] of grp) { const e = mkE(kind, { links: [], styles: [arr.join('\n')], fams: [f], famGuess: '' }); e.def = f; e.name = f; out.push(e); }
    } else if (!links.length && text.trim()) {
      const e = mkE(kind, { links: [], styles: [text], fams: [], famGuess: '' }); e.def = '字体 ' + (S.fonts.length + 1); e.name = e.def; out.push(e);
    }
    return out;
  }
  function entriesFromString(t) {
    t = String(t || '').trim(); if (!t) return [];
    { const dm = /^data:text\/css(?:;charset=[^;,]+)?(;base64)?,([\s\S]*)$/i.exec(t);
      if (dm) { try { t = dm[1] ? decodeURIComponent(escape(atob(dm[2]))) : decodeURIComponent(dm[2]); } catch (x) {} } }
    if (/<(link|style)\b/i.test(t)) {
      const d = new P.DOMParser().parseFromString(t, 'text/html');
      const links = [...d.querySelectorAll('link[rel~="stylesheet"],link[as="style"]')].map(l => l.getAttribute('href')).filter(Boolean);
      const styles = [];
      d.querySelectorAll('style').forEach(s => { const r = splitCss(s.textContent); links.push(...r.links); styles.push(...r.styles); });
      return cssEntries([...new Set(links)], styles, 'html');
    }
    if (/@font-face|@import/i.test(t)) { const r = splitCss(t); return cssEntries(r.links, r.styles, 'css'); }
    const out = [];
    for (const u of t.split(/\s+/).filter(Boolean)) {
      if (isCssUrl(u)) out.push(...cssEntries([u], [], 'css'));
      else { const e = mkE('url', { url: u }); e.family = 'FM-' + e.id; e.def = nameFromUrl(u); e.name = e.def; out.push(e); }
    }
    return out;
  }
  const looksFont = s => /^(https?:)?\/\//i.test(s) || /^data:/i.test(s) || /@font-face|@import|<link|<style/i.test(s);
  function jsonToEntries(data) {
    const items = [];
    const pushStr = (s, name) => { if (typeof s === 'string' && s.trim() && looksFont(s.trim())) items.push({ name: name || '', val: s.trim() }); };
    const walk = (v, name, depth) => {
      if (v == null || depth > 6) return;
      if (typeof v === 'string') { pushStr(v, name); return; }
      if (Array.isArray(v)) { v.forEach(x => walk(x, name, depth + 1)); return; }
      if (typeof v !== 'object') return;
      const nm0 = v.name || v.title || v.label || v.fontName || v.family || v.fontFamily || v['font-family'] || '';
      const nm = typeof nm0 === 'string' ? nm0 : '';
      if (Array.isArray(v.links) || Array.isArray(v.styles)) {
        const links = (v.links || []).filter(x => typeof x === 'string'), styles = (v.styles || []).filter(x => typeof x === 'string');
        if (links.length || styles.length) { items.push({ name: nm || name || '', links, styles }); return; }
      }
      for (const k of ['url', 'src', 'link', 'href', 'cssUrl', 'css', 'style', 'html', 'code', 'content', 'value', 'file']) {
        if (typeof v[k] === 'string' && looksFont(v[k].trim())) { pushStr(v[k], nm || name); return; }
      }
      for (const [k, x] of Object.entries(v)) {
        if (typeof x === 'string') pushStr(x, /^(name|id|type|title|label)$/.test(k) ? '' : k);
        else walk(x, Array.isArray(x) ? '' : (nm || k), depth + 1);
      }
    };
    walk(data, '', 0);
    const out = [];
    for (const it of items) {
      const es = (it.links || it.styles) ? cssEntries(it.links || [], it.styles || [], 'css') : entriesFromString(it.val);
      if (it.name && es.length === 1) { es[0].name = it.name; es[0].auto = false; }
      out.push(...es);
    }
    return out;
  }
  const nkey = s => String(s || '').trim().toLowerCase();
  const fileSig = buf => { const u = new Uint8Array(buf); let h = 2166136261 >>> 0; for (let i = 0; i < u.length; i++) { h ^= u[i]; h = Math.imul(h, 16777619) >>> 0; } return 'f:' + u.length + ':' + h.toString(36); };
  const sigOf2 = e => e.kind === 'url' ? 'u:' + String(e.url || '').trim() : (e.kind === 'css' || e.kind === 'html') ? 'c:' + [...(e.links || [])].map(s => String(s).trim()).sort().join('|') + '#' + (e.styles || []).join('\n').replace(/\s+/g, '') : (e.sig || '');
  async function ensureSigs() {
    for (const f of S.fonts) if (f.kind === 'file' && !f.sig) {
      try { let v = mem.get(f.id); if (!v) v = await idbGet(f.id); if (v) f.sig = fileSig(v.arrayBuffer ? await v.arrayBuffer() : v); } catch (x) {}
    }
  }
  const dupSets = () => ({ sigs: new Set(S.fonts.map(sigOf2).filter(Boolean)), names: new Set(S.fonts.map(f => nkey(f.name))) });
  const dupWhy = (e, d) => { const sg = sigOf2(e); if (sg && d.sigs.has(sg)) return '该字体已存在'; if (e.name && d.names.has(nkey(e.name))) return '该名称已存在，请修改'; return ''; };
  const dupAdd = (e, d) => { const sg = sigOf2(e); if (sg) d.sigs.add(sg); d.names.add(nkey(e.name)); };
  async function commit(entries) {
    await ensureSigs();
    const ok = [], bad = [], dd = dupSets();
    for (const e of entries) {
      const why = dupWhy(e, dd);
      if (why) { bad.push(`${e.name || '字体'}：${why}`); continue; }
      if (e.kind === 'url' && !(await mountUrl(e))) { bad.push(`${e.name}：${(errs.get(e.id) || '失败').replace(/^加载失败：/, '')}`); errs.delete(e.id); continue; }
      dupAdd(e, dd); ok.push(e);
    }
    ok.forEach(e => S.fonts.push(e));
    const lz = ok.filter(lazyKind);
    if (lz.length <= 5) await Promise.all(lz.map(e => ensureMounted(e)));
    if (ok.length) { save(); apply(); ok.forEach(warm); }
    return { ok: ok.length, bad };
  }
  function report(n, bad) {
    /* 重复提示只保留一句话，不带名字前缀，相同的提示合并 */
    bad = [...new Set(bad.flatMap(x => String(x).split('；')).map(x => { const m = /(该字体已存在|该名称已存在，请修改)$/.exec(x); return m ? m[1] : x; }).filter(Boolean))];
    if (n && !bad.length) setMsg(`已添加 ${n} 个字体`, 'ok');
    else if (n) setMsg(`已添加 ${n} 个；未添加：${bad.join('；')}`, 'err');
    else setMsg(bad.join('；') || '没有识别到字体', 'err');
  }

  async function importFiles(list) {
    list = [...list]; if (!list.length) return;
    setMsg(`正在导入 ${list.length} 个文件…`);
    const bad = [], pend = []; let okFile = 0;
    await ensureSigs(); const dd = dupSets();
    for (const f of list) {
      try {
        const nm = f.name || '';
        if (/\.json$/i.test(nm) || f.type === 'application/json') {
          const txt = new P.TextDecoder().decode(await readBuf(f));
          const jj = JSON.parse(txt);
          if (jj && jj.fmType === 'pie-fonts') {
            const n = await addPacked(jj.fonts || [], false, true);
            const pb = packBad.slice();
            if (!n) throw new Error(pb.length ? pb.join('；') : '字体包是空的');
            okFile += n; pb.forEach(x => bad.push(x)); dd.sigs = dupSets().sigs; dd.names = dupSets().names; continue;
          }
          if (jj && jj.fmType === 'pie-fm') throw new Error('这是配置文件，请到设置页导入');
          const es = jsonToEntries(jj);
          if (!es.length) throw new Error('JSON 中没有识别到字体');
          pend.push(...es); continue;
        }
        if (/\.(css|txt)$/i.test(nm)) {
          const es = entriesFromString(new P.TextDecoder().decode(await readBuf(f)));
          if (!es.length) throw new Error('没有识别到字体');
          pend.push(...es); continue;
        }
        const buf = await readBuf(f);
        const fmt = sniff(buf);
        if (fmt === 'ttc') throw new Error('不支持 ttc 合集');
        if (!fmt) throw new Error('不是有效的字体文件');
        const e = { id: uid(), kind: 'file', family: '', name: '', def: '', auto: true, ext: fmt };
        e.family = 'FM-' + e.id; e.def = nm.replace(/\.[^.]+$/, '') || '字体'; e.name = e.def; e.sig = fileSig(buf);
        { const why = dupWhy(e, dd); if (why) throw new Error(why); }
        try { await idbPut(e.id, buf); } catch (x) { mem.set(e.id, buf); }
        if (!(await mountFace(e, buf))) { await idbDel(e.id).catch(() => {}); mem.delete(e.id); throw new Error(errs.get(e.id) || '无法解析'); }
        errs.delete(e.id); S.fonts.push(e); dupAdd(e, dd); okFile++;
      } catch (err) { bad.push(`${f.name}：${(err && err.message) || '失败'}`); }
    }
    const r = await commit(pend);
    bad.push(...r.bad);
    if (okFile) { save(); apply(); }
    report(okFile + r.ok, bad);
    if (S.tab === 'fonts' && !pick) render();
  }
  fileEl.addEventListener('change', async () => {
    const files = [...(fileEl.files || [])];
    try { await importFiles(files); } finally { try { fileEl.value = ''; } catch (x) {} }
  });

  async function addFont() {
    const names = ($('#fm-imp-name') ? $('#fm-imp-name').value : '').split('\n').map(x => x.trim());
    const addBtn = $('[data-act="add"]'); if (addBtn) addBtn.disabled = true;
    setMsg('处理中…');
    try {
      const el = $('#fm-imp-' + impKind);
      const t = ((el && el.value) || '').trim();
      if (!t) throw new Error(impKind === 'url' ? '请输入链接' : impKind === 'css' ? '请粘贴 CSS 或链接' : '请粘贴 HTML');
      if (impKind === 'html' && !/<(link|style)\b|@font-face|@import/i.test(t)) throw new Error('没有找到 <link> 或 <style>');
      const es = entriesFromString(t);
      if (!es.length) throw new Error('没有识别到字体');
      es.forEach((e, i) => { if (names[i]) { e.name = names[i]; e.auto = false; } });
      const r = await commit(es);
      if (r.ok && !r.bad.length) { dr[impKind] = ''; dr.name = ''; }
      report(r.ok, r.bad); render();
    } catch (err) { impMsg = (err && err.message) || '添加失败'; impType = 'err'; render(); }
  }

  /* ========== 重置 ========== */
  function centerPanel() { put(panel, pp, (P.innerWidth - panel.offsetWidth) / 2, (P.innerHeight - panel.offsetHeight) / 2); }
  function doResetStyle() {
    Object.assign(S.ui, { bg: 'gray', custom: '#f4f4f5', pw: null, ph: null, fs: null, fc: '', pf: '', panelTr: null });
    theme(); applySize(); keepInView(); save(); render(); toast('已重置面板样式');
  }
  function doResetFont() {
    for (const k of GROUPS) S.g[k] = newGroup();
    S.eye = false; S.colorFollow = false;
    for (const k of CKEYS) { S.colors[k] = ''; S.cx[k] = newCx(); } for (const k of STYLE_KEYS) S.fx[k] = newFx();
    S.th = newTh(); S.fmt = newFmt();
    apply(); save(); render(); toast('已重置字体和颜色样式');
  }
  function doResetAll() {
    S.fonts.forEach(e => { unmount(e); if (e.kind === 'file') idbDel(e.id).catch(() => {}); });
    S = DEF(); pick = null; q = ''; lq = ''; impMsg = ''; impType = ''; pvOpen.clear(); libOpen.clear(); ciOpen.clear(); nameEdit.clear(); catEdit.clear(); selIds.clear(); selMode = false; pvMenu = false;
    dr.url = dr.css = dr.html = dr.name = '';
    try { P.localStorage.removeItem(KEY); } catch (e) {}
    apply(); theme(); updEnable(); updBall(); applySize(); centerPanel(); placeBall(); save(); render(true); toast('已清空设置');
  }

  /* ========== 事件 ========== */
  SR.addEventListener('click', ev => {
    if (justDragged) { ev.stopPropagation(); ev.preventDefault(); return; }
    const t = ev.target.closest('[data-act]'); if (!t) return;
    const a = t.dataset.act;
    if (a === 'cno') { closeAsk(); return; }
    if (a === 'dlsave') { savePack(); return; }
    if (a === 'dlshare') { sharePack(); return; }
    if (a === 'cok') { const f = cfm; closeAsk(); if (f) f(); return; }
    if (a === 'tab') { S.tab = t.dataset.v; pick = null; save(); render(true); }
    else if (a === 'scope') { S.scope = t.dataset.v; save(); render(true); }
    else if (a === 'ucsub') { ucSub = t.dataset.v; render(true); }
    else if (a === 'pick') { pick = t.dataset.fmt ? { t: 'fm', k: t.dataset.fmt === '1' ? 'fm' : t.dataset.fmt } : t.dataset.th ? { t: 'th', k: 'th' } : t.dataset.sb ? { t: 'sb', k: t.dataset.g } : t.dataset.l ? { t: 'l', k: t.dataset.l, g: t.dataset.lg } : t.dataset.u ? { t: 'u', k: t.dataset.u } : t.dataset.c ? { t: 'c', k: t.dataset.c } : { t: 'g', k: t.dataset.g }; q = ''; pickRet = body.scrollTop; render(true); }
    else if (a === 'pkback') { pendPick = null; pick = null; render(); body.scrollTop = pickRet; }
    else if (a === 'pkreset') { pendPick = null; tgSet(pick, ''); apply(); if (pick.t === 'u') theme(); save(); render(); toast('已恢复默认'); }
    else if (a === 'choose') {
      const isU = pick.t === 'u', pk = pick, val = t.dataset.val;
      const go = () => { if (S.live) { tgSet(pk, val); apply(); if (isU) theme(); save(); render(); } else { pendPick = { pk, val }; render(); } };
      if (pk.t === 'b' && S.bind[pk.k] && S.bind[pk.k] !== 'font:' + val) ask('更换绑定', '是否确认更换绑定？', '确认', false, go); else go();
    }
    else if (a === 'pkok') { const dv = t.dataset.val; const p = (pendPick && (!dv || pendPick.val === dv)) ? pendPick : (dv && pick ? { pk: pick, val: dv } : null); if (!p) return; pendPick = null; tgSet(p.pk, p.val); apply(); if (p.pk.t === 'u') theme(); save(); render(); toast('已应用'); }
    else if (a === 'pvt') { const k = t.dataset.key; pvOpen.has(k) ? pvOpen.delete(k) : pvOpen.add(k); $('#fm-flist').innerHTML = fontListHTML(); }
    else if (a === 'bpv') { const k = t.dataset.val; pvOpen.has(k) ? pvOpen.delete(k) : pvOpen.add(k); refreshB(); }
    else if (a === 'bdel') {
      const k = (t.dataset.val || '').slice(2), p = PRE_MAP[k]; if (!p) return;
      ask('删除字体', `确定删除「${p[1]}」吗？\n删除后可通过「清空设置」恢复。`, '删除', true, () => { if (!S.bdel.includes(k)) S.bdel.push(k); pvOpen.delete('p:' + k); save(); render(); toast('已删除'); });
    }
    else if (a === 'pcfold') { const k = t.dataset.k; S.ui.fold[k] = !S.ui.fold[k]; save(); const l = $('#fm-flist'); if (l) l.innerHTML = fontListHTML(); }
    else if (a === 'pall') { S.pv.pAll = !S.pv.pAll; pvOpen.clear(); save(); render(); }
    else if (a === 'fold') { const k = t.dataset.k; S.ui.fold[k] = !S.ui.fold[k]; save(); render(); }

    /* 预览 */
    else if (a === 'pvfold') { S.ui.fold.pv = !S.ui.fold.pv; save(); refreshPvBar(); }
    else if (a === 'svfold') { S.ui.fold.pvSaved = !S.ui.fold.pvSaved; save(); refreshPvBar(); }
    else if (a === 'pvmenu') { pvMenu = !pvMenu; refreshPvBar(); }
    else if (a === 'lang') { S.pv.lang = t.dataset.v; save(); refreshPvBar(); }
    else if (a === 'pvsave') {
      const tx = (S.pv.custom || '').trim();
      if (!tx) { toast('请先输入预览文字'); return; }
      if (S.pv.saved.some(x => x.text === tx)) { toast('已经保存过了'); return; }
      S.pv.saved.push({ id: uid(), text: tx }); save(); refreshPvBar(); toast('已保存');
    }
    else if (a === 'pvclear') {
      S.pv.custom = ''; save(); const inp = $('#fm-sample'); if (inp) inp.value = '';
      const lm = $('#fm-lm'); if (lm) lm.innerHTML = lmHTML();
      syncPv(); refreshPvBar();
    }
    else if (a === 'svuse') {
      const s = S.pv.saved.find(x => x.id === t.dataset.id); if (!s) return;
      S.pv.custom = s.text; save();
      const inp = $('#fm-sample'); if (inp) inp.value = s.text;
      syncPv(); warmSoon();
    }
    else if (a === 'pvdel') {
      const id = t.dataset.id; S.pv.saved = S.pv.saved.filter(x => x.id !== id);
      save(); refreshPvBar();
    }
    else if (a === 'tr') {
      const tx = (S.pv.custom || '').trim(); if (!tx || trBusy) return;
      const sl = S.pv.src === 'auto' ? 'auto' : TCODE[S.pv.src], tl = TCODE[S.pv.tgt];
      const refLm = () => { const lm = $('#fm-lm'); if (lm) lm.innerHTML = lmHTML(); };
      trBusy = true; refLm();
      translate(tx, tl, sl).then(r => {
        S.pv.custom = r; save();
        const inp = $('#fm-sample'); if (inp) inp.value = r;
        trBusy = false; refLm();
        syncPv(); warmSoon(); toast('已翻译');
      }).catch(() => { trBusy = false; refLm(); toast('翻译失败，请检查网络'); });
    }

    /* 排版 / 颜色 */
    else if (a === 'sbscale') {
      const host = t.closest('[data-sbk],[data-g]'), g = host && S.g[host.dataset.sbk || host.dataset.g];
      if (g) { const v = t.dataset.v === '' ? null : +t.dataset.v; g.sbScale = (v == null || g.sbScale === v) ? null : v; if (g.sbScale != null) { g.sbSize = null; g.sbShrink = null; } apply(); save(); render(); }
    }
    else if (a === 'sbshrink') {
      const host = t.closest('[data-sbk],[data-g]'), g = host && S.g[host.dataset.sbk || host.dataset.g];
      if (g) { const v = t.dataset.v === '' ? null : +t.dataset.v; g.sbShrink = (v == null || g.sbShrink === v) ? null : v; if (g.sbShrink != null) { g.sbSize = null; g.sbScale = null; } apply(); save(); render(); }
    }
    else if (a === 'sbbold' || a === 'sbthin') {
      const g = S.g[S.scope === 'uc' ? ucSub : S.scope];
      if (a === 'sbbold') { g.sbBold = !g.sbBold; if (g.sbBold) g.sbThin = false; } else { g.sbThin = !g.sbThin; if (g.sbThin) g.sbBold = false; }
      apply(); save(); render();
    }
    else if (a === 'sbcrs') { const r = t.closest('[data-sbc]'); if (r) { S.g[r.dataset.sbc].sbColor = ''; apply(); save(); render(); } }
    else if (a === 'rs') { const r = t.closest('.fm-p'); objOf(r)[r.dataset.p] = null; r.querySelector('input').value = ''; apply(); save(); }
    else if (a === 'cgset') { const k = t.dataset.k, dir = t.dataset.v, g = gParse(S.colors[k]); S.colors[k] = dir ? gBuild(Object.assign({}, g, { dir, c1: g.dir ? g.c1 : GD1, c2: g.dir ? g.c2 : GD2 })) : (g.dir ? (g.c1 === GD1 ? '' : g.c1) : g.c1); apply(); save(); render(); }
    else if (a === 'gset') {
      const k = t.dataset.k, g = gParse(S.colors[k]); if (!g.dir) return;
      if (t.dataset.f === 'line') g.line = !!t.dataset.v;
      else { const three = t.dataset.v === '3'; if (three === !!g.cm) return; g.cm = three ? GD3 : ''; g.p1 = g.p2 = null; }
      S.colors[k] = gBuild(g); apply(); save(); render();
    }
    else if (a === 'thauto') { S.th.auto = !S.th.auto; apply(); save(); render(); }
    else if (a === 'thcrs') { S.th[t.dataset.k] = ''; apply(); save(); render(); }
    else if (a === 'fmmode') { S.fmt.mode = S.fmt.mode === t.dataset.v ? '' : t.dataset.v; apply(); save(); render(); }
    else if (a === 'fmit') { if (fmWho === 'all') S.fmt.italic = !S.fmt.italic; else S.fmt[fmWho].italic = !fmFor(fmWho).italic; apply(); save(); render(); }
    else if (a === 'fmcrs') { (fmWho === 'all' ? S.fmt : S.fmt[fmWho]).color = ''; apply(); save(); render(); }
    else if (a === 'fmwho') { fmWho = t.dataset.v; render(); }
    else if (a === 'fmonu' || a === 'fmonc') { const r = a === 'fmonu' ? 'user' : 'char'; S.fmt.on[r] = !S.fmt.on[r]; apply(); save(); render(); }
    else if (a === 'fmsame' && fmWho !== 'all') { S.fmt[fmWho] = {}; apply(); save(); render(); }
    else if (a === 'sbsys') { const g = S.g[S.scope === 'uc' ? ucSub : S.scope]; g.sbSys = !g.sbSys; apply(); save(); render(); }
    else if (a === 'thsys') { S.th.sys = !S.th.sys; apply(); save(); render(); }
    else if (a === 'ccrs') { const k = t.closest('[data-c]').dataset.c; S.colors[k] = ''; apply(); save(); render(); }
    else if (a === 'crs') {
      const r = t.closest('[data-c]'), k = r.dataset.c;
      const run = () => { S.colors[k] = ''; if (r.classList.contains('fm-ci') || r.closest('.fm-ci')) { S.cx[k] = newCx(); if (S.fx[k]) S.fx[k] = newFx(); } apply(); save(); render(); };
      if (S.ui.noRsAsk) run(); else askRs(k === 'text' ? '正文' : ((CITEMS.find(c => c[0] === k) || [])[1] || ''), run);
    }
    else if (a === 'rsnk') { rsNo = !rsNo; const ck = t.querySelector('.fm-ck'); ck.classList.toggle('on', rsNo); ck.innerHTML = rsNo ? IC.check : ''; }
    else if (a === 'cmore') { if (ev.target.closest && ev.target.closest('.fm-cc')) return; const k = t.closest('.fm-ci').dataset.c; ciOpen.has(k) ? ciOpen.delete(k) : ciOpen.add(k); render(); }

    /* 顶栏 */
    else if (a === 'toggle') { S.enabled = !S.enabled; apply(); save(); updEnable(); }
    else if (a === 'daynight') { S.ui.bg = isDark() ? 'gray' : 'dark'; theme(); save(); if (S.tab === 'look' && !pick) render(); }
    else if (a === 'close') closePanel();
    else if (a === 'eyesw') { S.eye = !S.eye; apply(); save(); render(); }
    else if (a === 'gbold' || a === 'gthin') {
      const g = S.g[S.scope === 'uc' ? ucSub : S.scope];
      if (a === 'gbold') { g.bold = !g.bold; if (g.bold) g.thin = false; } else { g.thin = !g.thin; if (g.thin) g.bold = false; }
      apply(); save(); render();
    }
    else if (a === 'greset') { S.g[S.scope === 'uc' ? ucSub : S.scope] = newGroup(); apply(); save(); render(); toast('已恢复默认'); }
    else if (a === 'gbars') { S.g.chat.bars = !S.g.chat.bars; apply(); save(); render(); }
    else if (a === 'gsys' || a === 'gsbar' || a === 'gnum') {
      const g = S.g[S.scope === 'uc' ? ucSub : S.scope];
      if (a === 'gsys') g.sys = !g.sys; else if (a === 'gnum') g.numSys = !g.numSys; else g.sbar = !g.sbar;
      apply(); save(); render();
    }
    else if (a === 'cfollow') { S.colorFollow = !S.colorFollow; apply(); save(); render(); toast(S.colorFollow ? '已跟随酒馆主题' : '已关闭跟随'); }
    else if (a === 'cbold' || a === 'cthin') {
      const x = S.cx[t.closest('.fm-ci').dataset.c];
      if (a === 'cbold') { x.bold = !x.bold; if (x.bold) x.thin = false; } else { x.thin = !x.thin; if (x.thin) x.bold = false; }
      apply(); save(); render();
    }
    else if (a === 'crsall') {
      ask('恢复默认', '将清除所有文字颜色和样式设置。', '恢复', false, () => {
        for (const k of CKEYS) { S.colors[k] = ''; S.cx[k] = newCx(); } for (const k of STYLE_KEYS) S.fx[k] = newFx();
        S.colorFollow = false; apply(); save(); render(); toast('已恢复默认');
      });
    }
    else if (a === 'sclear') {
      const k = t.dataset.t;
      const m = {
        q: ['#fm-q', () => { q = ''; const l = $('#fm-flist'); if (l) l.innerHTML = fontListHTML(); }],
        lq: ['#fm-lq', () => { lq = ''; refreshLib(); }],
        exq: ['#fm-exq', () => { exq = ''; const l = $('#fm-exl'); if (l) l.innerHTML = exListHTML(); }],
        tq: ['#fm-tq', () => { tq = ''; const l = $('#fm-tlist'); if (l) l.innerHTML = themeListHTML(); }],
      }[k];
      const i = $(m[0]); if (i) { i.value = ''; i.focus(); } m[1]();
    }
    else if (a === 'rspanel') { S.ui.panel = null; centerPanel(); save(); toast('面板已复位'); }
    else if (a === 'rsball') { S.ui.btn = null; placeBall(); save(); toast('悬浮球已复位'); }
    else if (a === 'ballborder') { S.ui.ballBorder = !S.ui.ballBorder; updBall(); save(); render(); }
    else if (a === 'ballbcrs') { S.ui.ballBorderColor = ''; theme(); save(); render(); }
    else if (a === 'balldcrs') { S.ui.ballDot = ''; theme(); save(); render(); }

    /* 设置 */
    else if (a === 'bg') { S.ui.bg = t.dataset.v; theme(); save(); render(); }
    else if (a === 'uirs') {
      S.ui[t.dataset.k] = null;
      theme(); updBall(); applySize(); keepInView(); keepBall(); save(); render();
    }
    else if (a === 'fcrs') { S.ui.fc = ''; theme(); save(); render(); }
    else if (a === 'livesw') { S.live = !S.live; if (S.live) { flushPend(); pendPick = null; } save(); render(); toast(S.live ? '实时渲染已开启' : '实时渲染已关闭'); }
    else if (a === 'ballsw') {
      if (S.ui.ball && S.ui.ballHidden) S.ui.ballHidden = false; else { S.ui.ball = !S.ui.ball; S.ui.ballHidden = false; }
      updBall(); keepBall(); save(); render();
      if (S.ui.ball) toast('双击屏幕任意处可隐藏 / 显示悬浮球', 3800);
    }
    else if (a === 'ballicon') { S.ui.ballIcon = t.dataset.v; updBall(); save(); render(); }
    else if (a === 'iconstyle') { S.ui.ballIconSolid = t.dataset.v === 'solid'; updBall(); save(); render(); }
    else if (a === 'balldotborder') { if (!S.ui.ballDotOn) return; S.ui.ballDotBorder = !S.ui.ballDotBorder; updBall(); save(); render(); }
    else if (a === 'balldbcrs') { S.ui.ballDotBorderColor = ''; theme(); save(); render(); }

    else if (a === 'ballfollow') { S.ui.ballFollow = !S.ui.ballFollow; if (S.ui.ballFollow) S.ui.ballColor = ''; theme(); save(); render(); }
    else if (a === 'ballshape') { S.ui.ballShape = t.dataset.v; updBall(); keepBall(); save(); render(); }
    else if (a === 'exscope') { exScope = t.dataset.v; render(); }
    else if (a === 'doexport') { ask('备份', exScope === 'all' ? '是否导出管理器的所有内容？' : '是否导出当前字体配方？', '导出', false, () => { exportScope(exScope).catch(() => toast('导出失败')); }); }
    else if (a === 'doimport') { try { fileEl2.click(); } catch (x) {} }
    else if (a === 'ballcrs') { S.ui.ballColor = ''; theme(); save(); render(); }
    else if (a === 'balldoton') { S.ui.ballDotOn = !S.ui.ballDotOn; updBall(); save(); render(); }
    else if (a === 'balldocrs') { S.ui.ballDotOff = ''; theme(); save(); render(); }
    else if (a === 'balliccrs') { S.ui.ballIconColor = ''; theme(); save(); render(); }

    else if (a === 'lopen') { const k = t.closest('.fm-ci').dataset.c; S.fx[k].open = !S.fx[k].open; apply(); save(); render(); }
    else if (a === 'mwrap') { const k = t.closest('.fm-ci').dataset.c; S.fx[k].mwrap = !S.fx[k].mwrap; apply(); save(); render(); }
    else if (a === 'fxset') { const k = t.closest('.fm-ci').dataset.c; S.fx[k][t.dataset.f] = t.dataset.v; apply(); save(); render(); }
    else if (a === 'fxrs') {
      const k = t.closest('.fm-ci').dataset.c, f = S.fx[k], n = newFx();
      const ks = t.dataset.w === 'line' ? ['line', 'lineColor', 'lpos', 'lth', 'loff', 'lbh', 'lpx', 'dsz', 'dpx', 'dgap', 'lround', 'lrad', 'open', 'lgrad', 'lineColor2', 'lineColor3', 'l3', 'lp1', 'lp2', 'lline'] : ['mark', 'markColor', 'grad', 'markColor2', 'markColor3', 'g3', 'gp1', 'gp2', 'gline', 'round', 'rad', 'mh', 'mpx', 'mwrap'];
      ks.forEach(x => f[x] = n[x]); apply(); save(); render();
    }
    else if (a === 'fxcrs') { const r = t.closest('[data-fxk]'); S.fx[r.dataset.fx][FXC[r.dataset.fxk]] = ''; apply(); save(); render(); }
    else if (a === 'fxnrs') { const r = t.closest('[data-fx]'); S.fx[r.dataset.fx][t.dataset.fxn] = null; apply(); save(); render(); }

    /* 字体库 */
    else if (a === 'kind') { impKind = t.dataset.v; impMsg = ''; impType = ''; render(); }
    else if (a === 'pickfile') { try { fileEl.click(); } catch (x) {} }
    else if (a === 'add') addFont();
    else if (a === 'flopen') {
      const id = t.closest('.fm-li').dataset.id;
      if (selMode) { selIds.has(id) ? selIds.delete(id) : selIds.add(id); refreshLib(); }
      else { libOpen.has(id) ? libOpen.delete(id) : libOpen.add(id); refreshLib(); }
    }
    else if (a === 'lexp') {
      const all = S.fonts.length > 0 && S.fonts.every(f => libOpen.has(f.id));
      if (all) libOpen.clear(); else S.fonts.forEach(f => libOpen.add(f.id));
      render();
    }
    else if (a === 'nedit') {
      const id = t.closest('.fm-li').dataset.id; nameEdit.add(id); $('#fm-llist').innerHTML = libList();
      later(() => { const i = SR.querySelector(`.fm-li[data-id="${id}"] .fm-nm`); if (i) { i.focus(); try { i.setSelectionRange(i.value.length, i.value.length); } catch (x) {} } }, 30);
    }
    else if (a === 'nclear') { const i = t.closest('.fm-li').querySelector('.fm-nm'); i.value = ''; i.focus(); }
    else if (a === 'nsave') {
      const li = t.closest('.fm-li'), inp = li.querySelector('.fm-nm'), e = S.fonts.find(f => f.id === li.dataset.id); if (!e) return;
      const v = inp.value.trim(), nn = v || e.def || '字体';
      if (S.fonts.some(f => f.id !== e.id && nkey(f.name) === nkey(nn))) { toast('该名称已存在，请修改'); return; }
      e.name = nn; e.auto = false;
      nameEdit.delete(e.id); save(); $('#fm-llist').innerHTML = libList(); toast(v ? '已保存' : '已恢复原名');
    }
    else if (a === 'del') {
      const id = t.closest('.fm-li').dataset.id, e = S.fonts.find(f => f.id === id); if (!e) return;
      ask('删除字体', `确定删除「${e.name}」吗？\n删除后无法恢复。`, '删除', true, () => { removeFont(e); apply(); save(); render(); toast('已删除'); });
    }
    else if (a === 'tbind') askBind(t.dataset.th);
    else if (a === 'brec') askBindRec(t.dataset.th);
    else if (a === 'bback') askBind(t.dataset.th);
    else if (a === 'bfont') { closeAsk(); pick = { t: 'b', k: t.dataset.th }; q = ''; pickRet = body.scrollTop; render(true); }
    else if (a === 'bnow' || a === 'bto' || a === 'bun') {
      const th = t.dataset.th, cur = S.bind[th], id = t.dataset.id;
      const run = () => {
        if (a === 'bun') { delete S.bind[th]; toast('已解除绑定'); }
        else if (a === 'bnow') { const r = { id: uid(), name: uniqName(th), data: snapNow() }; S.recipes.push(r); S.bind[th] = r.id; toast('已绑定当前配方'); }
        else { const r = S.recipes.find(x => x.id === id); if (!r) return; S.bind[th] = r.id; toast('已绑定「' + r.name + '」'); }
        closeAsk(); apply(); save(); render();
      };
      if (a !== 'bun' && cur && !(a === 'bto' && cur === id)) ask('更换绑定', '是否确认更换绑定？', '确认', false, run); else run();
    }
    else if (a === 'rsave') {
      const nm = (recName || '').trim() || uniqName('配方');
      if (S.recipes.some(r => r.name === nm)) { toast('该名称已存在，请修改'); return; }
      S.recipes.push({ id: uid(), name: nm, data: snapNow() }); recName = ''; const i = $('#fm-rname'); if (i) i.value = '';
      save(); refreshRec(); toast('已保存配方');
    }
    else if (a === 'ruse') { const r = S.recipes.find(x => x.id === t.closest('.fm-rec').dataset.id); if (!r) return; S.use = { id: r.id, theme: curTheme() }; apply(); save(); render(); toast('已使用「' + r.name + '」'); }
    else if (a === 'runuse') { S.use = null; apply(); save(); render(); toast('已取消使用'); }
    else if (a === 'rren') { const id = t.closest('.fm-rec').dataset.id; recEdit.add(id); refreshRec(); later(() => { const i = SR.querySelector(`.fm-rec[data-id="${id}"] .fm-rn`); if (i) { i.focus(); try { i.setSelectionRange(i.value.length, i.value.length); } catch (x) {} } }, 30); }
    else if (a === 'rnclear') { const i = t.closest('.fm-rec').querySelector('.fm-rn'); i.value = ''; i.focus(); }
    else if (a === 'rnsave') {
      const box = t.closest('.fm-rec'), r = S.recipes.find(x => x.id === box.dataset.id); if (!r) return;
      const v = box.querySelector('.fm-rn').value.trim(); if (!v) { toast('名称不能为空'); return; }
      if (S.recipes.some(x => x.id !== r.id && x.name === v)) { toast('该名称已存在，请修改'); return; }
      r.name = v; recEdit.delete(r.id); save(); refreshRec(); toast('已保存');
    }
    else if (a === 'rdel') {
      const r = S.recipes.find(x => x.id === t.closest('.fm-rec').dataset.id); if (!r) return;
      ask('删除配方', `确定删除「${r.name}」吗？\n绑定了它的主题会一并解除绑定。`, '删除', true, () => {
        S.recipes = S.recipes.filter(x => x.id !== r.id); recEdit.delete(r.id); if (S.use && S.use.id === r.id) S.use = null;
        for (const th of Object.keys(S.bind)) if (S.bind[th] === r.id) delete S.bind[th];
        apply(); save(); refreshRec(); toast('已删除');
      });
    }

    /* 导出 / 整理 / 分类 */
    else if (a === 'exopen') openExport();
    else if (a === 'exchk') {
      const id = t.dataset.id; exSel.has(id) ? exSel.delete(id) : exSel.add(id);
      const l = $('#fm-exl'); if (l) l.innerHTML = exListHTML(); const n = $('#fm-exn'); if (n) n.textContent = exCount();
    }
    else if (a === 'exall' || a === 'exnone') {
      const kw = exq.trim().toLowerCase();
      S.fonts.filter(f => !kw || f.name.toLowerCase().includes(kw)).forEach(f => a === 'exall' ? exSel.add(f.id) : exSel.delete(f.id));
      const l = $('#fm-exl'); if (l) l.innerHTML = exListHTML(); const n = $('#fm-exn'); if (n) n.textContent = exCount();
    }
    else if (a === 'exgo') exportFonts().catch(() => toast('导出失败'));
    else if (a === 'selmode') { selMode = !selMode; selIds.clear(); refreshLib(); }
    else if (a === 'mvopen') askMove();
    else if (a === 'selall') { const v = visFonts(), all = v.length && v.every(f => selIds.has(f.id)); v.forEach(f => all ? selIds.delete(f.id) : selIds.add(f.id)); refreshLib(); }
    else if (a === 'seldel') {
      if (!selIds.size) { toast('请先选择字体'); return; }
      const dl = S.fonts.filter(f => selIds.has(f.id));
      ask('删除字体', `确定删除选中的 ${dl.length} 个字体吗？\n删除后无法恢复。`, '删除', true, () => { dl.forEach(removeFont); selIds.clear(); apply(); save(); render(); toast(`已删除 ${dl.length} 个字体`); });
    }
    else if (a === 'mvto') moveSel(t.dataset.id);
    else if (a === 'mvnew') {
      const v = (($('#fm-newcat') || {}).value || '').trim() || '新分类';
      const c = { id: uid(), name: v }; S.cats.push(c); moveSel(c.id);
    }
    else if (a === 'catnew') {
      const c = { id: uid(), name: '新分类' }; S.cats.push(c); catEdit.add(c.id); save(); refreshLib();
      later(() => { const i = SR.querySelector(`.fm-cat[data-cid="${c.id}"] .fm-cn`); if (i) { i.focus(); i.select(); } }, 30);
    }
    else if (a === 'cfold') { const k = 'c:' + (t.closest('.fm-cat').dataset.cid || '_'); S.ui.fold[k] = !S.ui.fold[k]; save(); refreshLib(); }
    else if (a === 'cedit') {
      const id = t.closest('.fm-cat').dataset.cid; catEdit.add(id); refreshLib();
      later(() => { const i = SR.querySelector(`.fm-cat[data-cid="${id}"] .fm-cn`); if (i) i.focus(); }, 30);
    }
    else if (a === 'csave') {
      const box = t.closest('.fm-cat'), c = S.cats.find(x => x.id === box.dataset.cid); if (!c) return;
      c.name = box.querySelector('.fm-cn').value.trim() || '新分类'; catEdit.delete(c.id); save(); refreshLib(); toast('已保存');
    }
    else if (a === 'cclear') { const i = t.closest('.fm-cat').querySelector('.fm-cn'); i.value = ''; i.focus(); }
    else if (a === 'cdel') askCatDel(t.closest('.fm-cat').dataset.cid);
    else if (a === 'cdelonly') {
      const id = t.dataset.id, c = S.cats.find(x => x.id === id); if (!c) return;
      ask('确认删除', `确定只删除分类「${c.name}」吗？\n其中的字体会保留在未分类。`, '确定删除', true, () => {
        S.fonts.forEach(f => { if (f.cat === id) f.cat = ''; });
        S.cats = S.cats.filter(x => x.id !== id); catEdit.delete(id); save(); render(); toast('已删除分类');
      });
    }
    else if (a === 'cdelall') {
      const id = t.dataset.id, c = S.cats.find(x => x.id === id); if (!c) return;
      const n = S.fonts.filter(f => f.cat === id).length;
      ask('确认删除', `确定删除分类「${c.name}」和其中的 ${n} 个字体吗？\n删除后无法恢复。`, '确定删除', true, () => {
        S.fonts.filter(f => f.cat === id).forEach(removeFont);
        S.cats = S.cats.filter(x => x.id !== id); catEdit.delete(id); apply(); save(); render(); toast('已删除分类和字体');
      });
    }
    else if (a === 'rs-style') ask('重置面板样式', '将恢复面板颜色、大小、字号、字体、字体颜色为初始状态。\n不会影响悬浮球、排版、颜色和字体库。', '重置', false, doResetStyle);
    else if (a === 'rs-font') ask('重置字体和颜色样式', '将清除所有排版参数、字体选择和文字颜色设置。\n不会删除字体库中的字体。', '重置', false, doResetFont);
    else if (a === 'rs-all') ask('清空设置', `将清空管理器的全部设置，并删除字体库中的所有字体，此操作无法恢复。\n确定要继续吗？`, '全部清空', true, doResetAll);
  });
  mask.addEventListener('click', ev => { if (ev.target === mask) closeAsk(); });
  SR.addEventListener('keydown', ev => {
    if (ev.key === 'Enter' && ev.target.classList && ev.target.classList.contains('fm-rn')) { ev.preventDefault(); const b = ev.target.closest('.fm-rec').querySelector('[data-act="rnsave"]'); if (b) b.click(); }
    if (ev.key === 'Enter' && ev.target.classList && ev.target.classList.contains('fm-nm')) { ev.preventDefault(); const b = ev.target.closest('.fm-li').querySelector('[data-act="nsave"]'); if (b) b.click(); }
    if (ev.key === 'Enter' && ev.target.classList && ev.target.classList.contains('fm-cn')) { ev.preventDefault(); const b = ev.target.closest('.fm-cat').querySelector('[data-act="csave"]'); if (b) b.click(); }
  });

  SR.addEventListener('input', ev => {
    const el = ev.target;
    if (el.dataset && el.dataset.gpos) {   /* 渐变范围滑动条 */
      const box = el.closest('[data-gsl]'), k = box.dataset.k, kind = box.dataset.gsl;
      const g = kind === 'mark' ? markG(S.fx[k]) : kind === 'line' ? lineG(S.fx[k]) : gParse(S.colors[k]), rs = box.querySelectorAll('input[data-gpos]');
      let a = +rs[0].value, b = rs[1] ? +rs[1].value : null;
      if (b != null) { if (el.dataset.gpos === '1') a = Math.min(a, b - 10); else b = Math.max(b, a + 10); }
      [g.p1, g.p2] = [...gPos(!!g.cm, a, b), null];
      rs[0].value = g.p1; if (rs[1]) rs[1].value = g.p2;
      if (kind === 'mark') { S.fx[k].gp1 = g.p1; S.fx[k].gp2 = g.p2; } else if (kind === 'line') { S.fx[k].lp1 = g.p1; S.fx[k].lp2 = g.p2; } else S.colors[k] = gBuild(g);
      box.querySelector('.fm-gbar').style.background = gCss(Object.assign({}, g, { dir: 'h' }));
      box.querySelector('.fm-gtx').textContent = gShare(g);
      updPvColor(k); liveApply(el); saveSoon(); return;
    }
    if (el.dataset && el.dataset.fxn) { const r = el.closest('[data-fx]'); if (r) { const raw = el.value.trim().replace(/[－—–−﹣‐]/g, '-').replace(/[。，]/g, '.').replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 65248)), v = raw === '' ? null : parseFloat(raw); S.fx[r.dataset.fx][el.dataset.fxn] = Number.isFinite(v) ? v : null; updPvColor(r.dataset.fx); liveApply(el); saveSoon(); } return; }
    const row = el.closest('.fm-p');
    if (row && row.dataset.p && el.type === 'number') {
      const p = row.dataset.p, obj = objOf(row);
      if (el.value === '') obj[p] = null; else if (isFinite(+el.value)) obj[p] = +el.value; else return;
      if ((p === 'sbScale' || p === 'sbShrink') && obj[p] != null && !(obj[p] > 0 && obj[p] <= 10)) obj[p] = null;
      if ((p === 'sbSize' || p === 'sbScale' || p === 'sbShrink') && obj[p] != null) {
        for (const o2 of ['sbSize', 'sbScale', 'sbShrink']) {
          if (o2 === p || obj[o2] == null) continue;
          obj[o2] = null; const i2 = row.parentElement && row.parentElement.querySelector(`.fm-p[data-p="${o2}"] input`); if (i2) i2.value = '';
        }
      }
      if (p === 'sbScale' || p === 'sbSize' || p === 'sbShrink') SR.querySelectorAll('.fm-sbseg').forEach(sg => sg.querySelectorAll('span').forEach(x => x.classList.toggle('on', +x.dataset.v === (sg.dataset.sbt === 'shrink' ? obj.sbShrink : obj.sbScale))));
      liveApply(el); saveSoon(); return;
    }
    const cc = el.closest('.fm-cc');
    if (cc) {
      const cr = cc.closest('[data-fmc],[data-thc],[data-sbc],[data-fxk],[data-gc2],[data-gc3],[data-c],[data-fc],[data-ballc],[data-ballb],[data-balld],[data-balldo],[data-balldb],[data-ballic]'); if (!cr) return;
      const dot = cc.querySelector('.fm-dot'), sw = cc.querySelector('input[type=color]'), hx = cc.querySelector('input.hx'); let v;
      if (el === sw) { v = sw.value; hx.value = v; }
      else {
        v = hx.value.trim();
        if (v && !((cr.dataset.c || cr.dataset.fxk || cr.dataset.gc2 || cr.dataset.gc3 || cr.dataset.sbc || cr.dataset.thc || cr.dataset.fmc) ? P.CSS.supports('color', v) : parseC(v))) return;
        if (isHex6(v)) sw.value = v;
      }
      dot.classList.toggle('unset', !v); dot.style.background = v || '';
      if (cr.dataset.fmc) { (cr.dataset.fmc === '1' ? S.fmt : S.fmt[cr.dataset.fmc]).color = v; liveApply(el); }
      else if (cr.dataset.thc) { S.th[cr.dataset.thc] = v; liveApply(el); }
      else if (cr.dataset.sbc) { S.g[cr.dataset.sbc].sbColor = v; liveApply(el); }
      else if (cr.dataset.fxk) { S.fx[cr.dataset.fx][FXC[cr.dataset.fxk]] = v; updPvColor(cr.dataset.fx); liveApply(el); }
      else if (cr.dataset.gc2) { const k2 = cr.dataset.gc2, g2 = gParse(S.colors[k2]); if (!v) { dot.classList.remove('unset'); dot.style.background = GD2; } if (g2.dir) S.colors[k2] = gBuild(Object.assign(g2, { c2: v || GD2 })); updPvColor(k2); liveApply(el); }
      else if (cr.dataset.gc3) { const k3 = cr.dataset.gc3, g3 = gParse(S.colors[k3]); if (!v) { dot.classList.remove('unset'); dot.style.background = GD3; } if (g3.cm) S.colors[k3] = gBuild(Object.assign(g3, { cm: v || GD3 })); updPvColor(k3); liveApply(el); }
      else if (cr.dataset.c) { const k1 = cr.dataset.c, g1 = gParse(S.colors[k1]); if (g1.dir && !v) { dot.classList.remove('unset'); dot.style.background = GD1; } S.colors[k1] = g1.dir ? gBuild(Object.assign(g1, { c1: v || GD1 })) : v; updPvColor(k1); liveApply(el); }
      else if (cr.dataset.ballb) { S.ui.ballBorderColor = v; liveTheme(el); }
      else if (cr.dataset.balldb) { S.ui.ballDotBorderColor = v; liveTheme(el); }
      else if (cr.dataset.balld) { S.ui.ballDot = v; liveTheme(el); }
      else if (cr.dataset.balldo) { S.ui.ballDotOff = v; liveTheme(el); }
      else if (cr.dataset.ballic) { S.ui.ballIconColor = v; liveTheme(el); }
      else if (cr.dataset.ballc) { S.ui.ballColor = v; if (v && S.ui.ballFollow) { S.ui.ballFollow = false; const fsw = SR.querySelector('[data-act="ballfollow"]'); if (fsw) fsw.classList.remove('on'); } liveTheme(el); }
      else { S.ui.fc = v; liveTheme(el); }
      { const card = cr.closest('.fm-card'), box = card && card.querySelector('[data-gsl]');
        if (box) { const k = box.dataset.k, g = box.dataset.gsl === 'mark' ? markG(S.fx[k]) : box.dataset.gsl === 'line' ? lineG(S.fx[k]) : gParse(S.colors[k]); if (g.c1) box.querySelector('.fm-gbar').style.background = gCss(Object.assign({}, g, { dir: 'h' })); } }
      saveSoon(); return;
    }
    if (el.id === 'fm-bgc') {
      S.ui.custom = el.value; S.ui.bg = 'custom'; liveTheme(el); saveSoon();
      const d = el.closest('.fm-dot'); if (d) d.style.background = el.value;
      $$('.fm-bgo').forEach(b => { b.classList.toggle('on', b.dataset.v === 'custom'); if (b.dataset.v === 'custom') b.querySelector('.sq').style.background = el.value; });
    }
    else if (el.id === 'fm-rname') recName = el.value;
    else if (el.id === 'fm-rp') { S.resetProps = el.value.trim(); liveApply(el); saveSoon(); }
    else if (el.id === 'fm-sbsel') { S.sbarSel = el.value.trim(); liveApply(el); saveSoon(); }
    else if (el.id === 'fm-thsel') { S.th.sel = el.value.trim(); liveApply(el); saveSoon(); }
    else if (el.id === 'fm-tq') { tq = el.value; const l = $('#fm-tlist'); if (l) l.innerHTML = themeListHTML(); }
    else if (el.id === 'fm-exq') { exq = el.value; const l = $('#fm-exl'); if (l) l.innerHTML = exListHTML(); }
    else if (el.id === 'fm-q') { q = el.value; $('#fm-flist').innerHTML = fontListHTML(); }
    else if (el.id === 'fm-lq') { lq = el.value; refreshB(); const l = $('#fm-llist'); if (l) l.innerHTML = libList(); }
    else if (el.id === 'fm-sample') { S.pv.custom = el.value; saveSoon(); syncPv(); warmSoon(); }
    else if (el.id === 'fm-imp-url') dr.url = el.value;
    else if (el.id === 'fm-imp-css') dr.css = el.value;
    else if (el.id === 'fm-imp-html') dr.html = el.value;
    else if (el.id === 'fm-imp-name') dr.name = el.value;
  });

  SR.addEventListener('focusin', ev => { const el = ev.target; if (el.dataset && el.dataset.phg) { el.dataset.ph = el.placeholder; el.placeholder = ''; } });
  SR.addEventListener('focusout', ev => { const el = ev.target; if (el.dataset && el.dataset.phg && el.dataset.ph != null) el.placeholder = el.dataset.ph; if (el.type !== 'color') flushPend(); });
  doc.addEventListener('pointerdown', onPendDown, true);
  SR.addEventListener('change', ev => {
    const el = ev.target;
    flushPend();
    if (el.dataset && el.dataset.gpos) { apply(); save(); return; }
    if (el.id === 'fm-src') { S.pv.src = el.value; save(); return; }
    if (el.id === 'fm-tgt') { S.pv.tgt = el.value; save(); return; }
    /* 面板大小 / 悬浮球：输入完成后再生效，留空即默认 */
    const ur = el.closest('[data-ui]');
    if (ur && el.type === 'number') {
      const k = ur.dataset.ui; let v = parseFloat(el.value);
      if (!isFinite(v) || ((k === 'ballTr' || k === 'panelTr') && v <= 0)) { S.ui[k] = null; el.value = ''; }
      else { v = clamp(Math.round(v), RNG[k][0], RNG[k][1]); S.ui[k] = v; el.value = v; }
      theme(); updBall(); applySize(); keepInView(); keepBall(); save(); return;
    }
    const li = el.closest('.fm-li');
    if (!li || !el.classList.contains('fm-guess')) return;
    const e = S.fonts.find(f => f.id === li.dataset.id); if (!e) return;
    e.famGuess = el.value.trim(); save(); apply(); warm(e); UPDATE_UI();
  });

  /* ========== 位置 / 拖动（静止时用 left/top，避免文字发糊；拖动时用 transform） ========== */
  const pp = { x: 0, y: 0 }, bp = { x: 0, y: 0 };
  function put(el, o, x, y) {
    const w = el.offsetWidth || (el === btn ? uiVal('ballSize') : 0), h = el.offsetHeight || (el === btn ? uiVal('ballSize') : 0);
    o.x = Math.round(clamp(x, 4, Math.max(4, P.innerWidth - w - 4)));
    o.y = Math.round(clamp(y, 4, Math.max(4, P.innerHeight - h - 4)));
    el.style.left = o.x + 'px'; el.style.top = o.y + 'px'; el.style.transform = '';
  }
  function applySize() {
    panel.style.setProperty('--fs', uiVal('fs') + 'px');
    panel.style.width = Math.min(uiVal('pw'), P.innerWidth - 8) + 'px';
    panel.style.height = Math.min(uiVal('ph'), P.innerHeight - 8) + 'px';
    panel.style.opacity = String(1 - clamp(uiVal('panelTr'), 0, 70) / 100);
  }
  const keepInView = () => { if (panel.style.display === 'flex') put(panel, pp, pp.x, pp.y); };

  /* 悬浮球：自由拖动，不再自动贴边 */
  function placeBall() {
    const p = S.ui.btn || {};
    const sz = uiVal('ballSize');
    const x = p.x != null ? p.x : (p.side === 'l' ? 6 : P.innerWidth - sz - 6);
    const y = p.y != null ? p.y : P.innerHeight - 160;
    put(btn, bp, x, y);
  }
  const keepBall = () => put(btn, bp, bp.x, bp.y);

  /* zone: 0 不可拖；1 立即拖；2 长按后拖 */
  function makeDrag(el, o, zone, onSave, onTap) {
    const mg = 4;
    let down = false, drag = false, lp = false, timer = 0, sx = 0, sy = 0, ox = 0, oy = 0, w = 0, h = 0, vw = 0, vh = 0, nx = 0, ny = 0, raf = 0, pid = 0;
    const begin = () => { drag = true; el.classList.add('fm-dragging'); try { el.setPointerCapture(pid); } catch (x) {} };
    el.addEventListener('pointerdown', e => {
      if (e.button > 0 || down) return;
      const z = zone((e.composedPath && e.composedPath()[0]) || e.target); if (!z) return;
      down = true; drag = false; lp = z === 2; pid = e.pointerId; sx = e.clientX; sy = e.clientY; ox = o.x; oy = o.y;
      if (z === 1) { try { el.setPointerCapture(pid); } catch (x) {} }
      w = el.offsetWidth; h = el.offsetHeight; vw = P.innerWidth; vh = P.innerHeight; nx = ox; ny = oy;
      if (lp) timer = P.setTimeout(() => { timer = 0; if (down && !drag) { begin(); try { P.navigator.vibrate && P.navigator.vibrate(8); } catch (x) {} } }, 380);
    });
    el.addEventListener('pointermove', e => {
      if (!down || e.pointerId !== pid) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!drag) {
        if (dx * dx + dy * dy < (lp ? 100 : 36)) return;
        if (lp) { clearTimeout(timer); timer = 0; down = false; return; }
        begin();
      }
      nx = Math.round(clamp(ox + dx, mg, Math.max(mg, vw - w - mg))); ny = Math.round(clamp(oy + dy, mg, Math.max(mg, vh - h - mg)));
      if (!raf) raf = P.requestAnimationFrame(() => { raf = 0; el.style.transform = `translate(${nx - ox}px,${ny - oy}px)`; });
    });
    const finish = ok => {
      if (!down) return; down = false; clearTimeout(timer); timer = 0;
      if (raf) { P.cancelAnimationFrame(raf); raf = 0; }
      el.classList.remove('fm-dragging');
      try { el.releasePointerCapture(pid); } catch (x) {}
      if (drag) {
        drag = false;
        el.style.left = nx + 'px'; el.style.top = ny + 'px'; el.style.transform = '';
        const r = { x: nx, y: ny };
        o.x = nx; o.y = ny;
        onSave(r); justDragged = true; later(() => { justDragged = false; }, 80);
      } else if (ok && onTap) onTap();
    };
    el.addEventListener('pointerup', () => finish(true));
    el.addEventListener('pointercancel', () => finish(false));
    el.addEventListener('touchmove', e => { if (drag && e.cancelable) e.preventDefault(); }, { passive: false });
    el.addEventListener('contextmenu', e => { if (down || drag) e.preventDefault(); });
  }

  /* 面板右下角：直接拖动即可拉伸 */
  (function setupResize() {
    let down = false, pid = 0, sx = 0, sy = 0, w0 = 0, h0 = 0, nw = 0, nh = 0, raf = 0;
    rzEl.addEventListener('pointerdown', e => {
      if (e.button > 0 || down) return;
      e.stopPropagation(); e.preventDefault();
      down = true; pid = e.pointerId; sx = e.clientX; sy = e.clientY; w0 = panel.offsetWidth; h0 = panel.offsetHeight; nw = w0; nh = h0;
      try { rzEl.setPointerCapture(pid); } catch (x) {}
      panel.classList.add('fm-resizing');
    });
    rzEl.addEventListener('pointermove', e => {
      if (!down || e.pointerId !== pid) return;
      nw = Math.round(clamp(w0 + e.clientX - sx, 240, Math.max(240, P.innerWidth - pp.x - 4)));
      nh = Math.round(clamp(h0 + e.clientY - sy, 280, Math.max(280, P.innerHeight - pp.y - 4)));
      if (!raf) raf = P.requestAnimationFrame(() => { raf = 0; panel.style.width = nw + 'px'; panel.style.height = nh + 'px'; });
    });
    const end = () => {
      if (!down) return; down = false;
      if (raf) { P.cancelAnimationFrame(raf); raf = 0; }
      try { rzEl.releasePointerCapture(pid); } catch (x) {}
      panel.classList.remove('fm-resizing');
      panel.style.width = nw + 'px'; panel.style.height = nh + 'px';
      if (nw !== w0 || nh !== h0) {
        S.ui.pw = nw; S.ui.ph = nh; save(); justDragged = true; later(() => { justDragged = false; }, 80);
        if (S.tab === 'look' && !pick) render();
      }
    };
    rzEl.addEventListener('pointerup', end); rzEl.addEventListener('pointercancel', end);
    rzEl.addEventListener('touchmove', e => { if (down && e.cancelable) e.preventDefault(); }, { passive: false });
  })();

  function openPanel() {
    panel.style.display = 'flex'; applySize(); theme();
    const p = S.ui.panel || { x: (P.innerWidth - panel.offsetWidth) / 2, y: (P.innerHeight - panel.offsetHeight) / 2 };
    put(panel, pp, p.x, p.y); render();
  }
  function closePanel() {
    flushPend(); pendPick = null;
    panel.style.display = 'none';
    try { const ae = SR.activeElement; if (ae && ae.blur) ae.blur(); } catch (e) {}
  }
  const togglePanel = () => panel.style.display === 'flex' ? closePanel() : openPanel();
  /* 单击悬浮球开关面板；双击悬浮球隐藏 */
  let ballTapT = 0, ballTapAt = 0, hideAt = 0;
  const refreshLookTab = () => { if (panel.style.display === 'flex' && S.tab === 'look' && !pick) render(); };
  const hideBall = () => { S.ui.ballHidden = true; hideAt = Date.now(); save(); updBall(); refreshLookTab(); };
  const ballTap = () => {
    const now = Date.now();
    if (ballTapT && now - ballTapAt < 340) { clearTimeout(ballTapT); ballTapT = 0; hideBall(); return; }
    ballTapAt = now; ballTapT = later(() => { ballTapT = 0; togglePanel(); }, 340);
  };
  makeDrag(btn, bp, () => 1, r => { S.ui.btn = { x: r.x, y: r.y }; save(); }, ballTap);
  makeDrag(panel, pp, t => {
    if (t.closest && t.closest('[data-nodrag],input,textarea,select,.fm-mask')) return 0;
    return t.closest && t.closest('.fm-top') ? 1 : 2;
  }, p => { S.ui.panel = { x: p.x, y: p.y }; save(); });

  /* 点击面板以外的区域关闭面板（用 pointerdown，避免与魔法棒菜单的点击冲突） */
  /* 点击面板以外的区域关闭面板：必须是一次完整、短促、没有滑动的点按（抬起时才判定）。
     从手机底部上滑退出后台、滑动页面、系统手势取消等都不会关闭面板 */
  let wandEl = null, od = null;
  const isIn = t => !t || !t.nodeType || panel.contains(t) || btn.contains(t) || (wandEl && wandEl.contains(t));
  const onOutDown = e => {
    od = null;
    if (panel.style.display !== 'flex' || isIn(e.target)) return;
    if (e.clientY >= P.innerHeight - 20) return;
    od = { id: e.pointerId, x: e.clientX, y: e.clientY, t: Date.now() };
  };
  const onOutUp = e => {
    const d = od; od = null;
    if (!d || d.id !== e.pointerId || panel.style.display !== 'flex' || isIn(e.target)) return;
    if (Math.abs(e.clientX - d.x) > 12 || Math.abs(e.clientY - d.y) > 12 || Date.now() - d.t > 700) return;
    closePanel();
  };
  const onOutCancel = () => { od = null; };
  doc.addEventListener('pointerdown', onOutDown, true);
  doc.addEventListener('pointerup', onOutUp, true);
  doc.addEventListener('pointercancel', onOutCancel, true);

  /* 双击屏幕任意处：隐藏 / 显示悬浮球（仅在已开启悬浮球时有效） */
  const toggleBallVis = () => {
    if (!S.ui.ball || Date.now() - hideAt < 700) return;
    hideAt = Date.now(); S.ui.ballHidden = !S.ui.ballHidden; save(); updBall();
    if (!S.ui.ballHidden) placeBall();
    refreshLookTab();
  };
  const skipTarget = t => !t || !t.nodeType || panel.contains(t) || btn.contains(t) || (wandEl && wandEl.contains(t));
  const wake = e => { if (e && skipTarget(e.target)) return; toggleBallVis(); };
  let lastTap = { t: 0, x: 0, y: 0 };
  const onTap2 = e => {
    if (!S.ui.ball || skipTarget(e.target)) return;
    const now = Date.now();
    if (now - lastTap.t < 380 && Math.abs(e.clientX - lastTap.x) < 40 && Math.abs(e.clientY - lastTap.y) < 40) { lastTap.t = 0; toggleBallVis(); }
    else lastTap = { t: now, x: e.clientX, y: e.clientY };
  };
  doc.addEventListener('pointerup', onTap2, true);
  doc.addEventListener('dblclick', wake, true);

  const onResize = () => {
    keepBall(); if (S.eye) applySoon();
    if (panel.style.display === 'flex') { applySize(); put(panel, pp, pp.x, pp.y); }
  };
  P.addEventListener('resize', onResize);

  /* ========== 酒馆魔法棒菜单 ========== */
  function addWand() {
    const menu = doc.getElementById('extensionsMenu'); if (!menu) return false;
    const old = doc.getElementById('fm-wand'); if (old) old.remove();
    const w = doc.createElement('div');
    /* 结构和类名直接照搬菜单里已有的条目，图标位置和名称左右对齐就与其他条目完全一致 */
    const sib = [...menu.querySelectorAll('.extension_container')].find(x => x.id !== 'fm-wand');
    const sItem = sib && sib.querySelector('.list-group-item'), sIcon = sItem && sItem.querySelector('.extensionsMenuExtensionButton,[class*="fa-"]'), sTxt = sItem && sItem.querySelector('span');
    const keepCls = el => el ? [...el.classList].filter(c => !/^(fa|fas|far|fab)$/.test(c) && (!/^fa-/.test(c) || c === 'fa-fw')).join(' ') : '';
    w.id = 'fm-wand'; w.className = (sib && sib.className) || 'extension_container interactable'; w.tabIndex = 0;
    const svg = IC.apple.replace('viewBox="0 0 24 24"', 'viewBox="-2 -2 28 28"').replace('<svg ', '<svg style="display:inline-block;width:1.15em;height:1.15em;vertical-align:-.2em;overflow:visible" ');
    w.innerHTML = `<div class="${esc(keepCls(sItem) || 'list-group-item flex-container flexGap5 interactable')}" tabindex="0" role="listitem"><div class="${esc(keepCls(sIcon) || 'fa-fw extensionsMenuExtensionButton')}" style="text-align:center;line-height:1;display:inline-block">${svg}</div><span${sTxt && sTxt.className ? ` class="${esc(sTxt.className)}"` : ''}>${NAME}</span></div>`;
    const go = () => { if (panel.style.display !== 'flex') openPanel(); };
    w.addEventListener('click', go);
    w.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    menu.appendChild(w); wandEl = w; return true;
  }
  let wandTry = 0, wandT = 0;
  const tryWand = () => { if (addWand() || ++wandTry > 30) return; wandT = later(tryWand, 1000); };

  /* ========== 启动 ========== */
  theme(); updEnable(); updBall(); apply(); applySize(); placeBall();
  {
    /* 启动时只立刻加载「正在使用」的字体；其余的排队、一次一个、等浏览器空闲再加载（大字体一次性全解码会卡死整个页面） */
    const used = usedIds(), first = [], rest = [];
    S.fonts.forEach(e => { if (lazyKind(e)) return; (used.has(e.id) ? first : rest).push(e); });
    const go = e => mount(e).then(() => { if (dead) return; apply(); warm(e); UPDATE_UI(); }).catch(() => {});
    first.forEach(go);
    let qi = 0;
    const next = () => { if (dead || qi >= rest.length) return; go(rest[qi++]).then(() => idle(next)); };
    later(() => idle(next), 3000);
  }
  /* ===== 扩展页面入口（设置抽屉：打开面板 / 悬浮球 / 检查更新 / 版本号） ===== */
  const REPO = 'huixiangdanta/Pie-FontManager', EXT_DIR = 'Pie-FontManager', VER_FALLBACK = '1.0.0';
  let extT = 0, extMsgT = 0, extTry = 0, localVer = '', remoteVer = '', extBusy = false, extName = EXT_DIR, extGlobal = null, gitNew = false;
  const verNum = v => String(v || '').replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
  const verGt = (a, b) => { const x = verNum(a), y = verNum(b); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0; } return false; };
  const getLocalVer = async () => {
    try {
      const r = await P.fetch(`/scripts/extensions/third-party/${EXT_DIR}/manifest.json?t=${Date.now()}`, { cache: 'no-store' });
      if (r.ok) { const j = await r.json(); if (j && j.version) return String(j.version); }
    } catch (e) {}
    return '';
  };
  const getRemoteVer = async () => {
    try {
      const r = await P.fetch(`https://api.github.com/repos/${REPO}/contents/manifest.json?ref=main&t=${Date.now()}`, { cache: 'no-store' });
      if (r.ok) { const j = await r.json(); if (j && j.content) { const m = JSON.parse(decodeURIComponent(escape(atob(String(j.content).replace(/\s/g, ''))))); if (m && m.version) return String(m.version); } }
    } catch (e) {}
    const urls = [`https://raw.githubusercontent.com/${REPO}/main/manifest.json`, `https://cdn.jsdelivr.net/gh/${REPO}@main/manifest.json`];
    for (const u of urls) {
      try {
        const r = await P.fetch(`${u}?t=${Date.now()}`, { cache: 'no-store' });
        if (r.ok) { const j = JSON.parse(await r.text()); if (j && j.version) return String(j.version); }
      } catch (e) {}
    }
    return '';
  };
  const reqHeaders = async () => {
    try { const c = P.SillyTavern && P.SillyTavern.getContext && P.SillyTavern.getContext(); if (c && c.getRequestHeaders) return c.getRequestHeaders(); } catch (e) {}
    const h = { 'Content-Type': 'application/json' };
    try { const r = await P.fetch('/csrf-token'); const j = await r.json(); h['X-CSRF-Token'] = j.token; } catch (e) {}
    return h;
  };
  /* 找到本扩展实际的安装目录名，再用酒馆自带的版本接口判断仓库有没有新提交（和扩展管理页的更新提示同源） */
  const findExt = async () => {
    try {
      const r = await P.fetch('/api/extensions/discover', { headers: await reqHeaders() });
      if (r.ok) { const a = await r.json(); const it = (Array.isArray(a) ? a : []).find(x => x && /font.?manager/i.test(String(x.name))); if (it) { extName = String(it.name).replace(/^third-party\//, ''); extGlobal = it.type === 'global'; } }
    } catch (e) {}
  };
  const gitCheck = async () => {
    const headers = await reqHeaders();
    for (const global of (extGlobal === null ? [false, true] : [extGlobal])) {
      try {
        const r = await P.fetch('/api/extensions/version', { method: 'POST', headers, body: JSON.stringify({ extensionName: extName, global }) });
        if (r.ok) { const j = await r.json(); if (j && typeof j.isUpToDate === 'boolean') return !j.isUpToDate; }
      } catch (e) {}
    }
    return null;
  };
  const doUpdate = async () => {
    const headers = await reqHeaders();
    for (const global of [false, true]) {
      try {
        const r = await P.fetch('/api/extensions/update', { method: 'POST', headers, body: JSON.stringify({ extensionName: extName, global }) });
        if (r.ok) return true;
      } catch (e) {}
    }
    return false;
  };
  const ballVisible = () => !!(S.ui.ball && !S.ui.ballHidden);
  const refreshExt = () => {
    const box = doc.getElementById('fm-ext-settings'); if (!box) return;
    box.querySelector('#fm-ext-vt').textContent = '当前版本 v' + String(localVer || VER_FALLBACK).replace(/^v/i, '');
    box.querySelector('#fm-ext-sw').textContent = S.enabled ? '关闭字体管理' : '开启字体管理';
    box.querySelector('#fm-ext-ball').textContent = ballVisible() ? '关闭悬浮球' : '打开悬浮球';
    const up = box.querySelector('#fm-ext-upd');
    const verNew = !!(remoteVer && verGt(remoteVer, localVer || VER_FALLBACK)), hasNew = verNew || gitNew;
    up.textContent = verNew ? '更新到 v' + remoteVer.replace(/^v/i, '') : gitNew ? '更新' : '检查更新';
    const nw = box.querySelector('#fm-ext-new'); if (nw) nw.style.display = hasNew ? '' : 'none';
  };
  const extMsg = t => { const n = doc.getElementById('fm-ext-msg'); if (!n) return; n.textContent = t ? ' • ' + t : ''; clearTimeout(extMsgT); if (t && !/…$/.test(t)) extMsgT = later(() => { n.textContent = ''; }, 4000); };
  const addExtEntry = () => {
    if (doc.getElementById('fm-ext-settings')) return true;
    const host = doc.getElementById('extensions_settings2') || doc.getElementById('extensions_settings');
    if (!host) return false;
    const box = doc.createElement('div');
    box.id = 'fm-ext-settings';
    box.className = 'extension_container';
    box.innerHTML = '<div class="inline-drawer"><div class="inline-drawer-toggle inline-drawer-header"><span style="display:flex;align-items:center;gap:14px;background:none!important;background-color:transparent!important;border:0!important;outline:0!important;box-shadow:none!important;text-shadow:none!important;border-radius:0!important;padding:0!important;margin:0!important;color:inherit!important;-webkit-text-fill-color:currentColor!important;"><b style="background:none!important;background-color:transparent!important;border:0!important;outline:0!important;box-shadow:none!important;text-shadow:none!important;border-radius:0!important;padding:0!important;margin:0!important;color:inherit!important;-webkit-text-fill-color:currentColor!important;">' + esc(NAME) + '</b><span id="fm-ext-new" style="display:none;flex:none;white-space:nowrap;font-size:.8em;font-weight:700;line-height:1;opacity:.7!important;background:none!important;background-color:transparent!important;outline:0!important;box-shadow:none!important;text-shadow:none!important;margin:0!important;color:inherit!important;color:color-mix(in srgb,currentColor 65%,transparent)!important;-webkit-text-fill-color:currentColor!important;border:1px solid currentColor!important;border-radius:999px!important;padding:2px 8px!important;">New</span></span><div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div></div>'
      + '<div class="inline-drawer-content"><div style="display:flex;flex-direction:column;gap:8px;padding:2px 0 12px">'
      + '<div style="display:flex;gap:8px">'
      + '<div id="fm-ext-sw" class="menu_button" style="margin:0;flex:1 1 0;justify-content:center;text-align:center"></div>'
      + '<div id="fm-ext-ball" class="menu_button" style="margin:0;flex:1 1 0;justify-content:center;text-align:center"></div>'
      + '</div>'
      + '<div style="display:flex;align-items:stretch;gap:8px">'
      + '<div id="fm-ext-ver" class="menu_button" style="margin:0;flex:1 1 auto;justify-content:flex-start;text-align:left;flex-wrap:wrap;cursor:default;pointer-events:none;background:transparent!important;box-shadow:none!important;border:1px solid var(--SmartThemeBorderColor, rgba(128,128,128,.4))!important"><span id="fm-ext-vt"></span><span id="fm-ext-msg" style="opacity:.75;white-space:pre-wrap"></span></div>'
      + '<div id="fm-ext-upd" class="menu_button" style="margin:0;flex:0 0 auto;white-space:nowrap">检查更新</div>'
      + '</div>'
      + '</div></div></div>';
    if (!doc.getElementById('fm-ext-style')) { const st = doc.createElement('style'); st.id = 'fm-ext-style'; st.textContent = '#fm-ext-settings .inline-drawer-header span:not(#fm-ext-new),#fm-ext-settings .inline-drawer-header b{background:none!important;border:0!important;box-shadow:none!important;color:inherit!important}#fm-ext-settings .inline-drawer-header span::before,#fm-ext-settings .inline-drawer-header span::after,#fm-ext-settings .inline-drawer-header b::before,#fm-ext-settings .inline-drawer-header b::after{content:none!important;display:none!important}'; doc.head.appendChild(st); }
    host.appendChild(box);
    box.querySelector('.inline-drawer-toggle').addEventListener('click', () => later(refreshExt, 50));
    box.querySelector('#fm-ext-sw').addEventListener('click', e => {
      e.stopPropagation();
      S.enabled = !S.enabled; apply(); save(); updEnable();
      refreshExt();
      extMsg(S.enabled ? '字体管理已开启' : '字体管理已关闭');
    });
    box.querySelector('#fm-ext-ball').addEventListener('click', e => {
      e.stopPropagation();
      if (ballVisible()) S.ui.ball = false; else { S.ui.ball = true; S.ui.ballHidden = false; }
      updBall(); keepBall(); save();
      if (panel.style.display === 'flex') render();
      refreshExt();
      extMsg(ballVisible() ? '悬浮球已打开，双击屏幕任意处可隐藏 / 显示' : '悬浮球已关闭');
    });
    box.querySelector('#fm-ext-upd').addEventListener('click', async e => {
      e.stopPropagation();
      if (extBusy) return; extBusy = true;
      try {
        const cur = localVer || VER_FALLBACK;
        if ((remoteVer && verGt(remoteVer, cur)) || gitNew) {
          extMsg('更新中…');
          if (await doUpdate()) { extMsg('更新完成，即将刷新页面'); later(() => P.location.reload(), 1200); }
          else extMsg('更新失败，请检查网络，或到扩展管理页手动更新');
        } else {
          extMsg('检查中…');
          const rv = await getRemoteVer(), g = await gitCheck();
          if (g === true) gitNew = true;
          if (!rv && g === null) extMsg('检查失败，请检查网络');
          else if ((rv && verGt(rv, cur)) || g === true) { if (rv && verGt(rv, cur)) remoteVer = rv; extMsg('发现新版本' + (remoteVer ? ' v' + remoteVer.replace(/^v/i, '') : '') + '，再点一次即可更新'); }
          else { remoteVer = ''; gitNew = false; extMsg('已是最新版本'); }
        }
      } finally { extBusy = false; refreshExt(); }
    });
    getLocalVer().then(async v => { localVer = v; refreshExt(); const rv = await getRemoteVer(); if (rv && verGt(rv, localVer || VER_FALLBACK)) { remoteVer = rv; refreshExt(); } });
    findExt().then(gitCheck).then(g => { if (g !== null) { gitNew = g; refreshExt(); } });
    box.querySelector('.inline-drawer-toggle').addEventListener('click', () => { findExt().then(gitCheck).then(g => { if (g !== null) { gitNew = g; refreshExt(); } }); });
    refreshExt();
    return true;
  };
  const tryExt = () => { if (addExtEntry() || ++extTry > 30) return; extT = later(tryExt, 1000); };
  tryExt();
  tryWand(); watchChat();
  /* 「跟随酒馆」的颜色：手机系统日夜间切换时美化会跟着变，这里立刻重新取色，不必再打开面板 */
  const syncFollow = () => {
    if (dead) return;
    try {
      let ch = false;
      if (S.ui.ballFollow) { const c = ballCols(); if (btn.style.getPropertyValue('--bbg') !== c.bg || btn.style.getPropertyValue('--bfg') !== c.fg) ch = true; }
      if (!ch && S.ui.bg === 'follow') { const v = themeVars(); if (panel.style.getPropertyValue('--bg') !== v.bg) ch = true; }
      if (ch) theme();
    } catch (x) {}
  };
  const followKick = () => { [0, 200, 600, 1200, 2500].forEach(ms => later(syncFollow, ms)); };
  let schemeMq = null;
  try { schemeMq = P.matchMedia('(prefers-color-scheme: dark)'); } catch (x) {}
  if (schemeMq) { if (schemeMq.addEventListener) schemeMq.addEventListener('change', followKick); else if (schemeMq.addListener) schemeMq.addListener(followKick); }
  const onVisFollow = () => { if (!doc.hidden) followKick(); };
  doc.addEventListener('visibilitychange', onVisFollow);
  P.addEventListener('pageshow', followKick);
  P.addEventListener('focus', followKick);
  let lastTheme = curTheme();
  const themeT = P.setInterval(() => { try {
    if (doc.hidden) return;
    syncFollow();
    const c = curTheme(); let rec = false;
    if (c && c !== S.lastTheme) { S.lastTheme = c; if (S.use && S.use.theme !== c) S.use = null; rec = true; save(); }
    if (c === lastTheme && !rec) return;
    lastTheme = c; apply(); theme();
    if (panel.style.display === 'flex' && !pick && (rec || S.tab === 'fonts' || S.tab === 'look' || (S.tab === 'color' && S.colorFollow))) render();
  } catch (x) {} }, 1500);

  const cleanup = () => {
    dead = true;
    clearTimeout(applyT); clearTimeout(updT); clearTimeout(saveT); clearTimeout(toastT); clearTimeout(warmT); clearTimeout(wandT); clearTimeout(extT); clearInterval(themeT); clearInterval(ifrT); clearTimeout(inT); clearTimeout(ballTapT); try { mo && mo.disconnect(); } catch (x) {}
    P.removeEventListener('resize', onResize);
    try { if (schemeMq) { if (schemeMq.removeEventListener) schemeMq.removeEventListener('change', followKick); else if (schemeMq.removeListener) schemeMq.removeListener(followKick); } doc.removeEventListener('visibilitychange', onVisFollow); P.removeEventListener('pageshow', followKick); P.removeEventListener('focus', followKick); } catch (x) {}
    doc.removeEventListener('pointerdown', onOutDown, true); doc.removeEventListener('pointerup', onOutUp, true); doc.removeEventListener('pointercancel', onOutCancel, true);
    doc.removeEventListener('pointerup', onTap2, true);
    doc.removeEventListener('pointerdown', onPendDown, true);
    doc.removeEventListener('dblclick', wake, true);
    ['fm-style', 'fm-style-top', 'fm-ui-style', 'fm-btn', 'fm-panel', 'fm-wand', 'fm-ext-settings', 'fm-ext-style'].forEach(id => { const n = doc.getElementById(id); if (n) n.remove(); });
    doc.querySelectorAll('[data-fm-font]').forEach(n => n.remove());
    try { doc.querySelectorAll('[data-fm-sc]').forEach(scRestore); } catch (x) {}
    try { clearTimeout(tpT); tpClear(); } catch (x) {}
    try { dcClr(); } catch (x) {}
    try { gwClr(); } catch (x) {}
    try { extUnpin(); doc.querySelectorAll('[data-fm-ext]').forEach(e => e.removeAttribute('data-fm-ext')); ['data-fm-bar', 'data-fm-barb', 'data-fm-bara'].forEach(k => doc.querySelectorAll(`[${k}]`).forEach(e => e.removeAttribute(k))); doc.querySelectorAll('[data-fm-sbm]').forEach(e => e.removeAttribute('data-fm-sbm')); doc.querySelectorAll('[data-fm-th]').forEach(e => e.removeAttribute('data-fm-th')); doc.querySelectorAll('[data-fm-thb]').forEach(e => e.removeAttribute('data-fm-thb')); thClr(doc); doc.querySelectorAll('#chat iframe').forEach(f => { try { const d = f.contentDocument, st = d.getElementById('fm-ifr-style'); if (st) st.remove(); thClr(d); d.querySelectorAll('[data-fm-ith]').forEach(e => e.removeAttribute('data-fm-ith')); } catch (x) {} }); } catch (x) {}
    faces.forEach(f => { try { doc.fonts.delete(f); } catch (x) {} });
    doc.documentElement.removeAttribute('data-fm');
    delete P.__fm_cleanup;
  };
  P.__fm_cleanup = cleanup;
  window.addEventListener('pagehide', cleanup);
})();
