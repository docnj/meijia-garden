/* 数据与色板 —— 全部取自孩子的六色：蓝黄粉红绿奶油 */
const PALETTE = {
  blue:'#1b2ae8', yellow:'#ffe81c', pink:'#ff2e9c', red:'#e5262c',
  cream:'#fffdf3', green:'#26c96f', ink:'#1a1a1a', path:'#ffd21f'
};

/* 6 个娃娃（她用彩笔画的头像，已抠成透明底；body 是同一个娃娃的全身立绘） */
const DOLLS = [
  { id:'d1', name:'小樱', img:'assets/dolls/d1.png', body:'assets/dolls/body2.png', nude:'assets/dolls/suti1.png', fit:{ earY:38.4, earL:22.8, earR:74.9, neckTop:49.4, neckX:48.9, wearTop:48.5, wearW:62 },
    fitBy:{1:{w:63.5,t:48.09,x:50.5}, 2:{w:60.5,t:48.34,x:49.0}, 3:{w:63.5,t:48.09,x:50.0}, 4:{w:110.0,t:48.09,x:55.5}, 5:{w:81.5,t:48.09,x:50.0}} },
  { id:'d2', name:'朵朵', img:'assets/dolls/d2.png', body:'assets/dolls/body3.png', nude:'assets/dolls/suti2.png', fit:{ earY:44.4, earL:22.1, earR:78.4, neckTop:53.1, neckX:50.3, wearTop:53.2, wearW:52 },
    fitBy:{1:{w:83.5,t:50.47,x:54.7}, 2:{w:53.0,t:52.22,x:52.2}, 3:{w:58.5,t:49.72,x:51.2}, 4:{w:110.0,t:50.22,x:56.2}, 5:{w:74.5,t:51.47,x:52.7}} },
  { id:'d3', name:'桃桃', img:'assets/dolls/d3.png', body:'assets/dolls/body4.png', nude:'assets/dolls/suti3.png', fit:{ earY:44.5, earL:17.2, earR:81.3, neckTop:54.5, neckX:49.3, wearTop:53.5, wearW:66 },
    fitBy:{1:{w:95.0,t:49.41,x:56.4}, 2:{w:72.5,t:50.41,x:50.9}, 3:{w:72.0,t:48.91,x:50.9}, 4:{w:110.0,t:49.91,x:54.4}, 5:{w:98.5,t:49.66,x:51.9}} },
  { id:'d4', name:'小铃', img:'assets/dolls/d4.png', body:'assets/dolls/body5.png', nude:'assets/dolls/suti4.png', fit:{ earY:42.1, earL:24.4, earR:71.2, neckTop:52.8, neckX:47.8, wearTop:52.2, wearW:52 },
    fitBy:{1:{w:69.0,t:48.38,x:48.9}, 2:{w:51.0,t:49.38,x:49.9}, 3:{w:67.5,t:45.88,x:50.4}, 4:{w:110.0,t:47.13,x:53.4}, 5:{w:69.5,t:48.38,x:49.4}} },
  { id:'d5', name:'星星', img:'assets/dolls/d5.png', body:'assets/dolls/body6.png', nude:'assets/dolls/suti5.png', noCrown:true, fit:{ earY:42.5, earL:24.4, earR:73.9, neckTop:50.6, neckX:49.1, wearTop:50.8, wearW:58 },
    fitBy:{1:{w:62.0,t:48.78,x:51.2}, 2:{w:57.0,t:48.78,x:48.7}, 3:{w:56.5,t:48.28,x:49.7}, 4:{w:110.0,t:47.78,x:53.7}, 5:{w:75.0,t:48.53,x:49.7}} },
  { id:'d6', name:'蓝蓝', img:'assets/dolls/d6.png', body:'assets/dolls/body1.png', nude:'assets/dolls/suti6.png', fit:{ earY:40.1, earL:22.9, earR:74.9, neckTop:49.8, neckX:48.9, wearTop:49.5, wearW:54 },
    fitBy:{1:{w:74.5,t:46.47,x:53.6}, 2:{w:47.0,t:48.72,x:50.1}, 3:{w:52.5,t:45.97,x:51.1}, 4:{w:105.5,t:45.72,x:53.6}, 5:{w:65.0,t:47.72,x:50.6}} }
];

/* 五件衣服：第 1~5 关首通各送一件，第 6 关送皇冠 */
const OUTFITS = [
  { n:1, name:'白T+粉裙', img:'assets/ui/outfit_1.png' },
  { n:2, name:'蓝T+短裤', img:'assets/ui/outfit_3.png' },
  { n:3, name:'黄背带裙', img:'assets/ui/outfit_4.png' },
  { n:4, name:'粉公主裙', img:'assets/ui/outfit_2.png' },
  { n:5, name:'彩虹裙',   img:'assets/ui/outfit_5.png' }
];
function outfitOf(n){ return OUTFITS[Math.min(5, Math.max(1, n || 1)) - 1]; }

/* 玩家可选头像：6 个娃娃头像 */
const AVATARS = [
  'assets/dolls/d1.png','assets/dolls/d2.png','assets/dolls/d3.png',
  'assets/dolls/d4.png','assets/dolls/d5.png','assets/dolls/d6.png'
];

/* 娃娃铺货架 6 个格心（占舞台百分比，对齐 s8 木架 2×3 格） */
const SLOT_POS = [
  [19.3,39.6],[36.3,39.6],
  [19.3,56.9],[36.3,56.9],
  [19.3,71.8],[36.3,71.8]
];

/* 甲油色（6 瓶，取自她的甲油图） */
const POLISH = [
  { id:'p1', color:'#f1478e', img:'assets/ui/polish_1.png', name:'樱花粉' },
  { id:'p2', color:'#194cb0', img:'assets/ui/polish_2.png', name:'天空蓝' },
  { id:'p3', color:'#fbdc33', img:'assets/ui/polish_3.png', name:'柠檬黄' },
  { id:'p4', color:'#5a3083', img:'assets/ui/polish_4.png', name:'葡萄紫' },
  { id:'p5', color:'#d11d2a', img:'assets/ui/polish_5.png', name:'苹果红' },
  { id:'p6', color:'#c9c8d6', img:'assets/ui/polish_6.png', name:'亮晶晶' }
];

/* 袖口色（4 块，取自她的袖口图） */
const CUFFS = [
  { id:'c1', color:'#f45299', name:'粉袖口' },
  { id:'c2', color:'#0e5eb8', name:'蓝袖口' },
  { id:'c3', color:'#fcd62f', name:'黄袖口' },
  { id:'c4', color:'#f5f4f3', name:'白袖口' }
];

/* 指甲贴纸（6 张，取自她的贴纸图） */
const STICKERS = [
  { id:'k1', img:'assets/ui/sticker_1.png', name:'爱心' },
  { id:'k2', img:'assets/ui/sticker_2.png', name:'星星' },
  { id:'k3', img:'assets/ui/sticker_3.png', name:'小花' },
  { id:'k4', img:'assets/ui/sticker_4.png', name:'蝴蝶' },
  { id:'k5', img:'assets/ui/sticker_5.png', name:'彩虹' },
  { id:'k6', img:'assets/ui/sticker_6.png', name:'笑脸' }
];

/* 宝石戒指（4 枚） */
const RINGS = [
  { id:'r1', img:'assets/ui/ring_1.png', name:'粉方糖' },
  { id:'r2', img:'assets/ui/ring_2.png', name:'蓝圆圆' },
  { id:'r3', img:'assets/ui/ring_3.png', name:'黄钻钻' },
  { id:'r4', img:'assets/ui/ring_4.png', name:'红心心' }
];

/* 美甲图里 5 个指甲的位置（1280×720 舞台像素，来自像素检测） */
const NAILS = [
  { cx:324.7, cy:398.4, w:68, h:78, rot:-22 }, // 拇指
  { cx:468.5, cy:180.3, w:48, h:60, rot:-4 },  // 食指
  { cx:610.3, cy:142.8, w:51, h:62, rot:0 },   // 中指
  { cx:723.7, cy:189.1, w:50, h:61, rot:7 },   // 无名指
  { cx:828.4, cy:321.8, w:45, h:51, rot:22 }   // 小指
];

/* 戒指戴在中指上（指甲下方一点的指节位置） */
const RING_SPOT = { cx:604, cy:250, w:116, h:130 };

/* 右侧步骤勾：用 5 个空格（舞台百分比 y），前 4 个=四步，第 5 个=本关目标达成 */
const STEP_PIPS = [18, 31, 44, 57, 71];

/* 6 关：素材逐步解锁，目标逐步加码 */
const LEVELS = [
  {
    n:1, name:'新手美甲体验', coins:5, ref:60,
    cuff:['c1','c4'], polish:['p1','p2'], sticker:['k1','k2'], ring:['r1'],
    goal:{ paint:3, sticker:2, ring:false },
    tip:'选 3 个指甲涂色，贴 2 张贴纸，慢慢来'
  },
  {
    n:2, name:'多彩甲油挑战', coins:8, ref:75,
    cuff:['c1','c2','c3','c4'], polish:['p1','p2','p3','p4','p5'], sticker:['k1','k2','k3'], ring:['r1','r2'],
    goal:{ paint:5, sticker:1, ring:false },
    tip:'5 个指甲都要涂色，至少贴 1 张贴纸'
  },
  {
    n:3, name:'贴纸装饰达人', coins:8, ref:90,
    cuff:['c1','c2','c3','c4'], polish:['p1','p2','p3','p4','p5','p6'], sticker:['k1','k2','k3','k4','k5','k6'], ring:['r1','r2','r3','r4'],
    goal:{ paint:5, sticker:3, ring:false },
    tip:'5 个指甲涂色，至少贴 3 张贴纸'
  },
  {
    n:4, name:'精致全套美甲', coins:10, ref:100,
    cuff:['c1','c2','c3','c4'], polish:['p1','p2','p3','p4','p5','p6'], sticker:['k1','k2','k3','k4','k5','k6'], ring:['r1','r2','r3','r4'],
    goal:{ paint:5, sticker:2, ring:true },
    tip:'全套美甲：涂 5 个、贴 2 张、戴上戒指'
  },
  {
    n:5, name:'快速美甲竞速赛', coins:12, ref:75, limit:90,
    cuff:['c1','c2','c3','c4'], polish:['p1','p2','p3','p4','p5','p6'], sticker:['k1','k2','k3','k4','k5','k6'], ring:['r1','r2','r3','r4'],
    goal:{ paint:5, sticker:1, ring:false },
    tip:'90 秒内做完，超时就只有 1 颗星啦'
  },
  {
    n:6, name:'最美造型大师', coins:15, ref:120,
    cuff:['c1','c2','c3','c4'], polish:['p1','p2','p3','p4','p5','p6'], sticker:['k1','k2','k3','k4','k5','k6'], ring:['r1','r2','r3','r4'],
    goal:{ paint:5, sticker:0, ring:true },
    tip:'自由搭配，做最美的一套美甲'
  }
];

/* 转盘 6 格奖品（顺序即盘面顺序，从正上方顺时针）
   钻石 = 原设计的"转盘大奖"（最稀有），其余为补位奖品 */
const PRIZES = [
  { kind:'pack',             label:'小书包',   icon:'assets/ui/ico_pack.png',     color:'#ffe81c', weight:22 },
  { kind:'crown',            label:'皇冠',     icon:'assets/ui/ico_crown.png',    color:'#ff9dd0', weight:14 },
  { kind:'diamond',          label:'钻石',     icon:'assets/ui/ico_diamond.png',  color:'#8fc2ff', weight:8  },
  { kind:'candy',            label:'棒棒糖',   icon:'assets/ui/ico_candy.png',    color:'#fffdf3', weight:22 },
  { kind:'hairpin',          label:'小发卡',   icon:'assets/ui/ico_hairpin.png',  color:'#9be8bc', weight:16 },
  { kind:'coins', amount:10, label:'金币 +10', icon:'assets/ui/ico_coin.png',     color:'#ff8f8a', weight:10 }
];

/* 转盘格子上的小图标（与 PRIZES 对应） */
const KEY = 'meijia-garden-p0';
