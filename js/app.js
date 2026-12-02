/* 美甲花园 —— 6 关闭环：封面 → 命名 → 地图 → 娃娃铺 → 美甲4步 → 结算 → 礼物盒 → 试衣间
   外加：幸运转盘、排行榜。原生 JS，无依赖。 */
(function(){
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => Array.prototype.slice.call(document.querySelectorAll(s));

  /* ---------------- 状态 ---------------- */
  function defaultState(){
    return {
      name:'', chosen:null, level:1,
      cleared:{}, stars:{}, coins:0,
      records:[], earring:{}, necklace:{},
      inv:{ dress:0, sapphire:0, diamond:0, candy:0, hairpin:0, shirt:0, pack:0, crown:0 },
      avatar:1,
      giftDone:false, elapsed:0, starsThis:0, levelThis:1, newOutfit:0, outfits:[], wearing:0,
      fitItem:'', muted:false, trophy:false
    };
  }
  const BOT_TIMES = [
    [['小樱',38],['朵朵',52],['桃桃',66]],
    [['朵朵',58],['星星',73],['小铃',88]],
    [['桃桃',70],['蓝蓝',85],['小樱',99]],
    [['星星',80],['小樱',95],['小铃',110]],
    [['小铃',60],['桃桃',72],['朵朵',84]],
    [['蓝蓝',96],['星星',110],['桃桃',126]]
  ];
  function seedRecords(){
    const arr = [];
    BOT_TIMES.forEach(function(list, i){
      list.forEach(function(p, j){
        arr.push({ name:p[0], level:i+1, sec:p[1], stars:3, bot:true, ts:0, avatar:(i+j)%5 + 1 });
      });
    });
    return arr;
  }

  let S = defaultState();
  try{
    const raw = JSON.parse(localStorage.getItem(KEY));
    if(raw && typeof raw === 'object') S = Object.assign(defaultState(), raw);
  }catch(e){}
  if(!Array.isArray(S.records) || !S.records.length) S.records = seedRecords();
  if(!S.inv || typeof S.inv !== 'object') S.inv = { dress:0, sapphire:0, diamond:0, candy:0, hairpin:0, shirt:0, pack:0 };
  if(typeof S.inv.diamond !== 'number') S.inv.diamond = 0;
  if(!S.avatar) S.avatar = 1;
  /* 老存档补发衣服：已通关的关卡，衣服直接进衣橱 */
  S.outfits = Array.isArray(S.outfits) ? S.outfits : [];
  Object.keys(S.cleared || {}).forEach(function(k){
    const n = parseInt(k, 10);
    if(n >= 1 && n <= 5 && S.outfits.indexOf(n) < 0) S.outfits.push(n);
  });
  if(!S.wearing && S.outfits.length){
    S.wearing = Math.max.apply(null, S.outfits);
  }
  function save(){
    try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){}
  }

  /* ---------------- 舞台缩放 ---------------- */
  function fitStage(){
    const s = Math.min(window.innerWidth/1280, window.innerHeight/720);
    $('#stage').style.transform = 'translate(-50%,-50%) scale(' + s + ')';
  }
  window.addEventListener('resize', fitStage);
  window.addEventListener('orientationchange', function(){ setTimeout(fitStage, 120); });

  /* ---------------- 音效 ---------------- */
  let ac = null;
  function ding(freq){
    if(S.muted) return;
    try{
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if(ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = freq || 720;
      g.gain.setValueAtTime(0.0001, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.2, ac.currentTime + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.22);
      o.connect(g); g.connect(ac.destination);
      o.start(); o.stop(ac.currentTime + 0.24);
    }catch(e){}
  }

  /* ---------------- 图标 ---------------- */
  const ICON = {
    star:function(fill){
      return '<svg viewBox="0 0 24 24"><path d="M12 2.4l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.3l6.6-.9z" fill="' + (fill || '#ffe81c') + '" stroke="#1a1a1a" stroke-width="1.8" stroke-linejoin="round"/></svg>';
    },
    clock:function(){ return '<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8.4" fill="#fffdf3" stroke="#1a1a1a" stroke-width="1.8"/><path d="M12 8v5l3 2" fill="none" stroke="#1a1a1a" stroke-width="1.8" stroke-linecap="round"/><path d="M9 3h6" stroke="#1a1a1a" stroke-width="2" stroke-linecap="round"/></svg>'; },
    coin:function(){ return '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.6" fill="#ffe81c" stroke="#1a1a1a" stroke-width="1.8"/><circle cx="12" cy="12" r="5" fill="none" stroke="#1a1a1a" stroke-width="1.4"/></svg>'; },
    gift:function(){ return '<svg viewBox="0 0 24 24"><rect x="3.5" y="9" width="17" height="11" rx="2" fill="#e5262c" stroke="#1a1a1a" stroke-width="1.8"/><rect x="2.5" y="6" width="19" height="4.6" rx="1.6" fill="#ff2e9c" stroke="#1a1a1a" stroke-width="1.8"/><path d="M12 6v14" stroke="#1a1a1a" stroke-width="1.8"/><path d="M12 6C9 6 7 4 8.5 2.8 10 1.6 12 3.5 12 6zM12 6c3 0 5-2 3.5-3.2C14 1.6 12 3.5 12 6z" fill="#ffe81c" stroke="#1a1a1a" stroke-width="1.4"/></svg>'; },
    earring:function(){ return '<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="3.2" fill="none" stroke="#1a1a1a" stroke-width="1.8"/><circle cx="12" cy="15" r="5" fill="#ffe81c" stroke="#1a1a1a" stroke-width="1.8"/><path d="M20 3l1 2 2 1-2 1-1 2-1-2-2-1 2-1z" fill="#ffe81c" stroke="#1a1a1a" stroke-width="1"/></svg>'; },
    necklace:function(){ return '<svg viewBox="0 0 24 24"><path d="M5 4 Q12 14 19 4" fill="none" stroke="#1a1a1a" stroke-width="1.8"/><circle cx="5" cy="4" r="1.5" fill="#6fc3ff" stroke="#1a1a1a" stroke-width="1.2"/><circle cx="8.5" cy="8" r="1.5" fill="#6fc3ff" stroke="#1a1a1a" stroke-width="1.2"/><circle cx="12" cy="10" r="1.7" fill="#6fc3ff" stroke="#1a1a1a" stroke-width="1.2"/><circle cx="15.5" cy="8" r="1.5" fill="#6fc3ff" stroke="#1a1a1a" stroke-width="1.2"/><circle cx="19" cy="4" r="1.5" fill="#6fc3ff" stroke="#1a1a1a" stroke-width="1.2"/><path d="M12 11 L10 15 L12 20 L14 15 Z" fill="#ff2e9c" stroke="#1a1a1a" stroke-width="1.4"/></svg>'; }
  };

  /* ---------------- 公共小工具 ---------------- */
  function dollOf(id){
    return DOLLS.filter(function(d){ return d.id === id; })[0] || DOLLS[0];
  }
  function levelCfg(n){ return LEVELS[Math.min(6, Math.max(1, n)) - 1]; }
  function starsOf(n){ return (S.stars && S.stars[n]) || 0; }
  function isUnlocked(n){
    if(n <= 1) return true;
    return starsOf(n-1) >= 1;
  }
  function currentPlayable(){
    for(let n = 1; n <= 6; n++){
      if(isUnlocked(n) && !(S.cleared || {})[n]) return n;
    }
    return 0;
  }
  function fmtTime(s){
    s = Math.max(0, Math.round(s || 0));
    if(s < 60) return s + ' 秒';
    return Math.floor(s / 60) + ' 分 ' + String(s % 60).padStart(2, '0') + ' 秒';
  }
  function skull(src, cls){
    return '<img class="' + (cls || 'deco') + '" src="' + src + '" alt=""/>';
  }

  /* ---------------- 路由 ---------------- */
  const routes = {
    cover: renderCover, name: renderName, map: renderMap, shop: renderShop,
    nail: initNail, result: renderResult, gift: renderGift,
    fitting: renderFitting, rank: renderRank, wheel: renderWheel
  };
  function go(name){
    stopTimer();
    $$('.screen').forEach(function(el){
      el.classList.toggle('active', el.dataset.screen === name);
    });
    if(routes[name]) routes[name]();
  }

  /* ---------------- 0 封面 ---------------- */
  function renderCover(){
    const clearedCount = Object.keys(S.cleared || {}).length;
    $('#coverNote').textContent = S.name ? (S.name + '，欢迎回来 · 已通关 ' + clearedCount + ' 关') : '6 个小关卡，给娃娃做美甲';
  }
  $('#coverStart').addEventListener('click', function(){
    ding(660);
    go('name');
  });
  $('#restartBtn').addEventListener('click', function(){
    if(!window.confirm('重新开始？名字、关卡进度和收集的衣服都会清空哦')) return;
    try{ localStorage.removeItem(KEY); }catch(e){}
    location.reload();
  });

  /* ---------------- 1 命名 ---------------- */
  function avatarImg(n){
    return AVATARS[Math.min(AVATARS.length, Math.max(1, n || 1)) - 1];
  }
  function renderName(){
    const inp = $('#nameInput');
    inp.value = S.name || '';
    if(!S.avatar) S.avatar = 1;
    const pick = $('#avatarPick');
    pick.innerHTML = AVATARS.map(function(src, i){
      return '<button class="avatarOpt' + (S.avatar === i+1 ? ' sel' : '') + '" data-a="' + (i+1) + '"><img src="' + src + '" alt=""/></button>';
    }).join('');
    pick.querySelectorAll('.avatarOpt').forEach(function(b){
      b.addEventListener('click', function(){
        S.avatar = parseInt(b.dataset.a, 10);
        save();
        pick.querySelectorAll('.avatarOpt').forEach(function(x){ x.classList.toggle('sel', x === b); });
        ding(720);
      });
    });
    setTimeout(function(){ try{ inp.focus(); }catch(e){} }, 80);
  }
  function startGame(){
    const v = ($('#nameInput').value || '').trim();
    S.name = v ? v.slice(0, 6) : '小美';
    save(); ding(640); go('map');
  }
  $('#startBtn').addEventListener('click', startGame);
  $('#nameInput').addEventListener('keydown', function(e){
    if(e.key === 'Enter') startGame();
  });

  /* ---------------- 2 地图 ---------------- */
  const MAP_DEFS = '<defs><filter id="crayon" x="-30%" y="-30%" width="160%" height="160%">'
    + '<feTurbulence type="fractalNoise" baseFrequency="0.06 0.08" numOctaves="2" seed="7" result="n"/>'
    + '<feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" xChannelSelector="R" yChannelSelector="G"/>'
    + '</filter></defs>';
  const STAR_D = 'M0 -10 L2.9 -3 L10 -2 L4.8 2.6 L6 9.6 L0 6 L-6 9.6 L-4.8 2.6 L-10 -2 L-2.9 -3 Z';
  /* 6 个关卡点，贴在她画的小路上（舞台 1280×720，来自小路像素中心线） */
  const NODES = [
    { n:1, x:505, y:688 }, { n:2, x:645, y:620 }, { n:3, x:762, y:548 },
    { n:4, x:852, y:474 }, { n:5, x:904, y:398 }, { n:6, x:958, y:332 }
  ];
  /* 她手绘的三态小花：当前关=带皇冠的向日葵，已通关=盛开粉花，未解锁=花苞 */
  const NODE_ART = {
    cur:  { src:'assets/ui/ico_flower_cur.png',  w:96, h:108, numY:-0.545 },
    done: { src:'assets/ui/ico_flower_done.png', w:88, h:98,  numY:-0.520 },
    lock: { src:'assets/ui/ico_flower_lock.png', w:74, h:88,  numY:-0.380 }
  };

  function buildMapInner(){
    const cur = currentPlayable();
    let svg = MAP_DEFS;
    NODES.forEach(function(nd, idx){
      const done = !!(S.cleared || {})[nd.n];
      const unlocked = isUnlocked(nd.n);
      const isCur = nd.n === cur;
      const kind = done ? 'done' : (isCur ? 'cur' : (unlocked ? 'open' : 'lock'));
      const art = done ? NODE_ART.done : (unlocked ? NODE_ART.cur : NODE_ART.lock);
      svg += '<g class="node ' + kind + '" data-n="' + nd.n + '" transform="translate(' + nd.x + ',' + nd.y + ')">';
      svg += '<circle cx="0" cy="-34" r="54" fill="transparent"/>';
      if(isCur){
        svg += '<g class="pulse"><ellipse cx="0" cy="0" rx="44" ry="13" fill="#ffe81c" opacity=".45"/>'
          + '<ellipse cx="0" cy="0" rx="38" ry="10" fill="none" stroke="#ffe81c" stroke-width="4" stroke-dasharray="7 6" class="ringSpin"/></g>';
      }
      svg += '<image href="' + art.src + '" x="' + (-art.w/2) + '" y="' + (10 - art.h) + '" width="' + art.w + '" height="' + art.h + '" preserveAspectRatio="xMidYMid meet"/>';
      if(done){
        const st = starsOf(nd.n) || 1;
        for(let i = 0; i < st; i++){
          svg += '<path d="' + STAR_D + '" transform="translate(' + ((i - (st-1)/2) * 19) + ',20) scale(.55)" fill="#ffe81c" stroke="#1a1a1a" stroke-width="3.2" stroke-linejoin="round"/>';
        }
      }
      if(kind === 'lock'){
        svg += '<g class="lockBadge" transform="translate(0,-24)"><circle r="17" fill="#fffdf3" stroke="#1a1a1a" stroke-width="3"/>'
          + '<text y="7" text-anchor="middle" font-size="22" font-weight="700" fill="#b03a6e" font-family="YouYuan,KaiTi,sans-serif">' + nd.n + '</text></g>';
      }else{
        const numY = art.h * art.numY + 10;
        const numFill = done ? '#1a1a1a' : '#ffffff';
        svg += '<text x="0" y="' + numY.toFixed(1) + '" text-anchor="middle" font-size="26" font-weight="700" fill="' + numFill + '" stroke="#1a1a1a" stroke-width="5.5" stroke-linejoin="round" paint-order="stroke" font-family="YouYuan,KaiTi,sans-serif">' + nd.n + '</text>';
      }
      svg += '</g>';
    });

    if(cur){
      const cn = NODES[cur-1];
      const px = Math.min(1150, Math.max(110, cn.x - 90));
      const py = Math.max(120, cn.y - 170);
      svg += '<g class="startPill" data-n="' + cur + '" transform="translate(' + px + ',' + py + ') rotate(-2)">'
        + '<g class="pillBody">'
        + '<path d="M-96 -26 C-95 -36 -88 -42 -78 -41.5 L78 -42 C88 -42.2 95 -34 94.5 -25 C94 -15 87 -8 78 -8.5 L-78 -8 C-88 -8.2 -96 -17 -96 -26 Z" fill="#ffe81c" stroke="#1a1a1a" stroke-width="4" stroke-linejoin="round"/>'
        + '<text x="0" y="-17" text-anchor="middle" font-size="22" font-weight="700" fill="#1a1a1a" font-family="YouYuan,KaiTi,sans-serif">第 ' + cur + ' 关 · 开始</text>'
        + '<path d="M-9 -9 L9 -9 L0 10 Z" fill="#ffe81c" stroke="#1a1a1a" stroke-width="3.4" stroke-linejoin="round"/>'
        + '</g></g>';
    }
    return svg;
  }

  function renderMap(){
    $('#mapName').textContent = S.name || '小美';
    $('#mapAvatar').innerHTML = '<img src="' + avatarImg(S.avatar) + '" alt=""/>';
    $('#mapProgress').textContent = Object.keys(S.cleared || {}).length + ' / 6';
    $('#mapCoins').textContent = S.coins || 0;
    $('#coinIcon').innerHTML = ICON.coin();
    $('#mapSound').textContent = S.muted ? '✕' : '♪';
    $('#mapTrophy').style.display = S.trophy ? 'flex' : 'none';
    $('#toShopBtn').querySelector('.mbIcon').innerHTML = '<img src="assets/ui/ico_dolls_set.png" alt=""/>';
    $('#toFitBtn').querySelector('.mbIcon').innerHTML = '<img src="assets/ui/ico_clothes.png" alt=""/>';
    $('#toWheelBtn').querySelector('.mbIcon').innerHTML = '<img src="assets/ui/ico_candy.png" alt=""/>';
    $('#toRankBtn').querySelector('.mbIcon').innerHTML = '<img src="assets/ui/ico_trophy.png" alt=""/>';
    const svg = $('#mapSvg');
    svg.innerHTML = buildMapInner();
    svg.querySelectorAll('.node').forEach(function(el){
      el.addEventListener('click', function(){ onNode(parseInt(el.dataset.n, 10)); });
    });
    const pill = svg.querySelector('.startPill');
    if(pill) pill.addEventListener('click', function(){ onNode(parseInt(pill.dataset.n, 10)); });
    paintTree();
  }

  /* 花园里的礼物树：过关后挂出礼物，摘走变空树 */
  function giftPending(){
    return !S.giftDone && Object.keys(S.cleared || {}).length > 0;
  }
  function paintTree(){
    const wrap = $('#giftTree');
    if(!wrap) return;
    const pending = giftPending();
    $('#treeArt').src = pending ? 'assets/ai/tree_gift.png' : 'assets/ai/tree_empty.png';
    $('#treeGift').hidden = !pending;
    $('#treeTip').hidden = !pending;
    $('#treeGift').classList.remove('falling');
  }
  $('#giftTree').addEventListener('click', function(){
    if(!giftPending()){ ding(420); toast('果树空啦，再过一关就会长出礼物'); return; }
    const g = $('#treeGift');
    if(g.classList.contains('falling')) return;
    g.classList.add('falling'); ding(880);
    setTimeout(function(){ go('gift'); }, 720);
  });

  function onNode(n){
    if(!isUnlocked(n)){
      toast('先把第 ' + (n-1) + ' 关做好哦');
      ding(420);
      return;
    }
    S.level = n; save(); ding(700);
    go('shop');
  }
  let toastTimer = 0;
  function toast(msg){
    const t = $('#mapToast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ t.classList.remove('show'); }, 1600);
  }

  $('#mapSound').addEventListener('click', function(){
    S.muted = !S.muted; save();
    $('#mapSound').textContent = S.muted ? '✕' : '♪';
    ding(520);
  });
  $('#mapHome').addEventListener('click', function(){ ding(560); go('cover'); });
  $('#toShopBtn').addEventListener('click', function(){ ding(640); go('shop'); });
  $('#toFitBtn').addEventListener('click', function(){ ding(680); go('fitting'); });
  $('#toWheelBtn').addEventListener('click', function(){ ding(700); go('wheel'); });
  $('#toRankBtn').addEventListener('click', function(){ ding(660); go('rank'); });

  /* ---------------- 3 娃娃铺 ---------------- */
  function renderShop(){
    if(!S.chosen) S.chosen = DOLLS[0].id;
    const shelf = $('#shelf');
    shelf.innerHTML = DOLLS.map(function(d, i){
      const p = SLOT_POS[i];
      const sel = S.chosen === d.id;
      return '<button class="dollSlot' + (sel ? ' sel' : '') + '" data-id="' + d.id + '" style="left:' + p[0] + '%;top:' + p[1] + '%">'
        + '<span class="dollArt"><img src="' + (d.body || d.img) + '" alt=""/></span>'
        + '<span class="check">✓</span>'
        + '<span class="dname">' + d.name + '</span>'
        + '</button>';
    }).join('');
    shelf.querySelectorAll('.dollSlot').forEach(function(btn){
      btn.addEventListener('click', function(){
        S.chosen = btn.dataset.id; save(); ding(680);
        renderShop();
      });
    });
    const d = dollOf(S.chosen);
    const cfg = levelCfg(S.level);
    $('#shopTitle').textContent = '第 ' + S.level + ' 关：' + cfg.name;
    $('#shopHint').textContent = cfg.tip;
    $('#chosenName').textContent = d ? ('今天服务 ' + d.name) : '还没有选哦';
    $('#startNailBtn').disabled = !S.chosen;
    const nEar = Object.keys(S.earring || {}).length;
    const nNeck = Object.keys(S.necklace || {}).length;
    const items = [
      { ico: '<img src="assets/ui/jewel_earring_pair.png"/>', n: nEar },
      { ico: '<img src="assets/ui/jewel_necklace2.png"/>', n: nNeck },
      { ico: '<img src="assets/ui/ico_dress.png"/>', n: (S.outfits || []).length },
      { ico: '<img src="assets/ui/ico_diamond.png"/>', n: S.inv.diamond || 0 },
      { ico: '<img src="assets/ui/ico_hairpin.png"/>', n: S.inv.hairpin || 0 },
      { ico: '<img src="assets/ui/ico_candy.png"/>', n: S.inv.candy || 0 },
      { ico: '<img src="assets/ui/ico_pack.png"/>', n: S.inv.pack || 0 },
      { ico: '<img src="assets/ui/ico_crown.png"/>', n: S.inv.crown || 0 }
    ];
    $('#shopCollect').innerHTML = items.map(function(it){
      return '<span class="collectItem"><span class="ci">' + it.ico + '</span><b>' + it.n + '</b></span>';
    }).join('');
  }
  $('#startNailBtn').addEventListener('click', function(){
    if(!S.chosen) return;
    S.levelThis = S.level;
    save();
    ding(720); go('nail');
  });
  $('#shopBack').addEventListener('click', function(){ ding(560); go('map'); });

  /* ---------------- 4 美甲 ---------------- */
  let nail = null, tStart = 0, tInt = 0;
  function startTimer(){
    stopTimer();
    tStart = Date.now();
    tInt = setInterval(function(){
      const sec = Math.floor((Date.now() - tStart) / 1000);
      $('#timerVal').textContent = sec;
      const cfg = levelCfg(S.levelThis);
      if(cfg.limit){
        $('#timerLimit').textContent = ' / ' + cfg.limit;
        const left = cfg.limit - sec;
        $('#timerLimit').style.color = left <= 10 ? '#e5262c' : '';
        $('#timerLimit').textContent = left > 0 ? (' / 还剩 ' + left) : ' / 超时啦';
      }
    }, 200);
  }
  function stopTimer(){
    if(tInt){ clearInterval(tInt); tInt = 0; }
  }

  function initNail(){
    const cfg = levelCfg(S.levelThis);
    const d = dollOf(S.chosen);
    $('#nailLevel').textContent = cfg.n;
    $('#nailDoll').textContent = d.name;
    $('#timerVal').textContent = '0';
    $('#timerLimit').textContent = cfg.limit ? (' / ' + cfg.limit) : '';
    nail = {
      cuff:null, color:cfg.polish[0], sticker:null, ring:null,
      painted:[null,null,null,null,null], stickers:[null,null,null,null,null]
    };
    renderNail();
    startTimer();
  }

  function cuffGroup(color){
    return '<g class="cuffGroup">'
      + '<path d="M402 620 Q428 596 454 620 Q480 596 506 620 Q532 596 558 620 Q584 596 610 620 Q636 596 662 620 Q688 596 714 620 Q740 596 766 620 L768 620 L768 706 L402 706 Z" fill="' + color + '" stroke="#1a1a1a" stroke-width="5" stroke-linejoin="round"/>'
      + '<circle cx="430" cy="628" r="6" fill="#fff" opacity=".78"/><circle cx="480" cy="632" r="6" fill="#fff" opacity=".78"/>'
      + '<circle cx="530" cy="626" r="6" fill="#fff" opacity=".78"/><circle cx="580" cy="632" r="6" fill="#fff" opacity=".78"/>'
      + '<circle cx="630" cy="626" r="6" fill="#fff" opacity=".78"/><circle cx="680" cy="632" r="6" fill="#fff" opacity=".78"/>'
      + '<circle cx="730" cy="628" r="6" fill="#fff" opacity=".78"/>'
      + '</g>';
  }

  function nailPath(cx, cy, w, h, pad){
    pad = pad || 0;
    const ww = w + pad*2, hh = h + pad*2;
    const x = cx - ww/2, y = cy - hh/2, r = Math.min(ww, hh) * 0.36;
    const x2 = x + ww, y2 = y + hh;
    return 'M' + (x+r).toFixed(1) + ' ' + y.toFixed(1)
      + ' L' + (x2-r).toFixed(1) + ' ' + y.toFixed(1)
      + ' Q' + x2.toFixed(1) + ' ' + y.toFixed(1) + ' ' + x2.toFixed(1) + ' ' + (y+r).toFixed(1)
      + ' L' + x2.toFixed(1) + ' ' + (y2-r).toFixed(1)
      + ' Q' + x2.toFixed(1) + ' ' + y2.toFixed(1) + ' ' + (x2-r).toFixed(1) + ' ' + y2.toFixed(1)
      + ' L' + (x+r).toFixed(1) + ' ' + y2.toFixed(1)
      + ' Q' + x.toFixed(1) + ' ' + y2.toFixed(1) + ' ' + x.toFixed(1) + ' ' + (y2-r).toFixed(1)
      + ' L' + x.toFixed(1) + ' ' + (y+r).toFixed(1)
      + ' Q' + x.toFixed(1) + ' ' + y.toFixed(1) + ' ' + (x+r).toFixed(1) + ' ' + y.toFixed(1) + ' Z';
  }

  function renderNail(){
    const cuff = CUFFS.filter(function(c){ return c.id === nail.cuff; })[0];
    let parts = '';
    if(cuff) parts += cuffGroup(cuff.color);
    NAILS.forEach(function(p, i){
      const col = nail.painted[i];
      const rot = 'rotate(' + p.rot + ' ' + p.cx + ' ' + p.cy + ')';
      if(col){
        const st = nail.stickers[i];
        const sSize = Math.min(p.w, p.h) * 0.95;
        parts += '<g class="nailHit" data-i="' + i + '" style="cursor:pointer" transform="' + rot + '">'
          + '<path d="' + nailPath(p.cx, p.cy, p.w, p.h, 4) + '" fill="none" stroke="#1a1a1a" stroke-width="4.5" stroke-linejoin="round"/>'
          + '<path d="' + nailPath(p.cx, p.cy, p.w, p.h, 0) + '" fill="' + col + '"/>'
          + '<ellipse cx="' + (p.cx - p.w*0.16) + '" cy="' + (p.cy - p.h*0.24) + '" rx="' + (p.w*0.15) + '" ry="' + (p.h*0.13) + '" fill="#fff" opacity=".5"/>'
          + (st ? '<image href="' + st + '" x="' + (p.cx - sSize/2) + '" y="' + (p.cy - sSize/2) + '" width="' + sSize + '" height="' + sSize + '" preserveAspectRatio="xMidYMid meet"/>' : '')
          + '<path d="' + nailPath(p.cx, p.cy, p.w, p.h, 14) + '" fill="transparent"/>'
          + '</g>';
      }else{
        parts += '<g class="nailHit" data-i="' + i + '" style="cursor:pointer" transform="' + rot + '">'
          + '<path d="' + nailPath(p.cx, p.cy, p.w, p.h, 7) + '" fill="none" stroke="#ffffff" stroke-width="4" stroke-dasharray="8 7" opacity=".95"/>'
          + '<path d="' + nailPath(p.cx, p.cy, p.w, p.h, 14) + '" fill="transparent"/>'
          + '</g>';
      }
    });
    if(nail.ring){
      parts += '<g class="ringWear"><image href="' + nail.ring + '" x="' + (RING_SPOT.cx - RING_SPOT.w/2) + '" y="' + (RING_SPOT.cy - RING_SPOT.h/2) + '" width="' + RING_SPOT.w + '" height="' + RING_SPOT.h + '" preserveAspectRatio="xMidYMid meet"/></g>';
    }
    $('#nailSvg').innerHTML = parts;
    $('#nailSvg').querySelectorAll('.nailHit').forEach(function(g){
      g.addEventListener('click', function(){ nailTap(parseInt(g.dataset.i, 10)); });
    });
    renderBar();
    renderPips();
  }

  function currentColor(){
    const p = POLISH.filter(function(x){ return x.id === nail.color; })[0] || POLISH[0];
    return p.color;
  }

  function nailTap(i){
    if(!nail.painted[i]){
      nail.painted[i] = currentColor();
      ding(880 + i * 30);
      renderNail();
      sparkleAt(NAILS[i].cx, NAILS[i].cy);
      return;
    }
    if(nail.sticker){
      nail.stickers[i] = (nail.stickers[i] === nail.sticker) ? null : nail.sticker;
      ding(940);
      renderNail();
      return;
    }
    nail.painted[i] = currentColor();
    ding(860);
    renderNail();
    sparkleAt(NAILS[i].cx, NAILS[i].cy);
  }

  function sparkleAt(x, y){
    const ns = 'http://www.w3.org/2000/svg';
    const g = document.createElementNS(ns, 'g');
    g.setAttribute('transform', 'translate(' + x + ',' + y + ')');
    g.innerHTML = '<path class="sparklePop" d="M0 -20 L4.5 -4.5 L20 0 L4.5 4.5 L0 20 L-4.5 4.5 L-20 0 L-4.5 -4.5 Z" fill="#ffe81c" stroke="#1a1a1a" stroke-width="2.4" stroke-linejoin="round"/>';
    $('#nailSvg').appendChild(g);
    setTimeout(function(){ if(g.parentNode) g.parentNode.removeChild(g); }, 650);
  }

  function renderBar(){
    const cfg = levelCfg(S.levelThis);
    const cuffs = CUFFS.filter(function(c){ return cfg.cuff.indexOf(c.id) >= 0; });
    const pols = POLISH.filter(function(p){ return cfg.polish.indexOf(p.id) >= 0; });
    const sticks = STICKERS.filter(function(k){ return cfg.sticker.indexOf(k.id) >= 0; });
    const rings = RINGS.filter(function(r){ return cfg.ring.indexOf(r.id) >= 0; });

    $('#cuffRow').innerHTML = cuffs.map(function(c){
      return '<button class="swatch' + (nail.cuff === c.id ? ' sel' : '') + '" data-c="' + c.id + '" style="background:' + c.color + '"></button>';
    }).join('');
    $('#cuffRow').querySelectorAll('.swatch').forEach(function(b){
      b.addEventListener('click', function(){ nail.cuff = b.dataset.c; ding(540); renderNail(); });
    });

    $('#polishRow').innerHTML = pols.map(function(p){
      return '<button class="bottle' + (nail.color === p.id ? ' sel' : '') + '" data-p="' + p.id + '" title="' + p.name + '"><img src="' + p.img + '" alt=""/></button>';
    }).join('');
    $('#polishRow').querySelectorAll('.bottle').forEach(function(b){
      b.addEventListener('click', function(){ nail.color = b.dataset.p; ding(780); renderNail(); });
    });

    $('#stickerRow').innerHTML = sticks.map(function(k){
      return '<button class="stickerBtn' + (nail.sticker === k.img ? ' sel' : '') + '" data-img="' + k.img + '" title="' + k.name + '"><img src="' + k.img + '" alt=""/></button>';
    }).join('');
    $('#stickerRow').querySelectorAll('.stickerBtn').forEach(function(b){
      b.addEventListener('click', function(){
        nail.sticker = (nail.sticker === b.dataset.img) ? null : b.dataset.img;
        ding(620); renderNail();
      });
    });

    $('#ringRow').innerHTML = rings.map(function(r){
      return '<button class="ringBtn' + (nail.ring === r.img ? ' sel' : '') + '" data-img="' + r.img + '" title="' + r.name + '"><img src="' + r.img + '" alt=""/></button>';
    }).join('');
    $('#ringRow').querySelectorAll('.ringBtn').forEach(function(b){
      b.addEventListener('click', function(){
        nail.ring = (nail.ring === b.dataset.img) ? null : b.dataset.img;
        ding(700); renderNail();
      });
    });

    const painted = nail.painted.filter(Boolean).length;
    const stuck = nail.stickers.filter(Boolean).length;
    $('#paintCount').textContent = painted + ' / 5';

    const okPaint = painted >= cfg.goal.paint;
    const okStick = stuck >= (cfg.goal.sticker || 0);
    const okRing = !cfg.goal.ring || !!nail.ring;
    $('#doneBtn').disabled = !(okPaint && okStick && okRing);

    const goal = [];
    goal.push('<span class="' + (okPaint ? 'ok' : '') + '">涂色 ' + painted + '/' + cfg.goal.paint + '</span>');
    if(cfg.goal.sticker) goal.push('<span class="' + (okStick ? 'ok' : '') + '">贴纸 ' + stuck + '/' + cfg.goal.sticker + '</span>');
    if(cfg.goal.ring) goal.push('<span class="' + (okRing ? 'ok' : '') + '">' + (nail.ring ? '戒指 ✓' : '要戴戒指') + '</span>');
    $('#goalChip').innerHTML = '<b>本关目标</b>' + goal.join('<i>·</i>');
  }

  function renderPips(){
    const cfg = levelCfg(S.levelThis);
    const painted = nail.painted.filter(Boolean).length;
    const stuck = nail.stickers.filter(Boolean).length;
    const allOk = painted >= cfg.goal.paint
      && stuck >= (cfg.goal.sticker || 0)
      && (!cfg.goal.ring || !!nail.ring);
    const done = [
      !!nail.cuff,
      painted > 0,
      stuck > 0,
      !!nail.ring,
      allOk
    ];
    $('#stepPips').innerHTML = STEP_PIPS.map(function(y, i){
      const d = done[i];
      /* 第 5 格不是步骤，是"本关目标全达成"的灯 */
      const label = d ? '✓' : (i === 4 ? '★' : String(i + 1));
      return '<div class="pip' + (d ? ' done' : '') + (i === 4 ? ' goalPip' : '')
        + '" style="top:' + y + '%"><div class="pdot">' + label + '</div></div>';
    }).join('');
  }

  $('#nailBack').addEventListener('click', function(){ stopTimer(); ding(500); go('map'); });

  function calcStars(cfg, sec){
    let s = 3;
    if(sec > cfg.ref * 4) s = 1;
    else if(sec > cfg.ref * 2.5) s = 2;
    if(cfg.limit && sec > cfg.limit) s = 1;
    return s;
  }

  $('#doneBtn').addEventListener('click', function(){
    const cfg = levelCfg(S.levelThis);
    const painted = nail.painted.filter(Boolean).length;
    const stuck = nail.stickers.filter(Boolean).length;
    if(painted < cfg.goal.paint) return;
    if(stuck < (cfg.goal.sticker || 0)) return;
    if(cfg.goal.ring && !nail.ring) return;

    const sec = Math.max(1, Math.round((Date.now() - tStart) / 1000));
    stopTimer();
    const stars = calcStars(cfg, sec);

    S.elapsed = sec;
    S.starsThis = stars;
    S.cleared = S.cleared || {};
    const firstClear = !S.cleared[cfg.n];
    S.cleared[cfg.n] = true;
    S.outfits = Array.isArray(S.outfits) ? S.outfits : [];
    S.newOutfit = 0;
    if(firstClear && cfg.n <= 5){
      if(S.outfits.indexOf(cfg.n) < 0) S.outfits.push(cfg.n);
      S.newOutfit = cfg.n;
      S.wearing = cfg.n;
    }
    S.stars = S.stars || {}; S.stars[cfg.n] = Math.max(starsOf(cfg.n), stars);
    S.coins = (S.coins || 0) + cfg.coins;
    S.records.push({ name: S.name || '小美', level: cfg.n, sec: sec, stars: stars, ts: Date.now(), avatar: S.avatar || 1 });
    if(S.records.length > 40) S.records = S.records.slice(-40);
    S.giftDone = false;
    if(cfg.n === 6) S.trophy = true;
    save();
    ding(980);
    go('result');
  });

  /* ---------------- 5 结算 ---------------- */
  function renderResult(){
    const cfg = levelCfg(S.levelThis);
    const d = dollOf(S.chosen);
    $('#resultTitle').textContent = '第 ' + cfg.n + ' 关 完成！';
    let st = '';
    for(let i = 0; i < 3; i++){
      st += i < S.starsThis ? ICON.star('#ffe81c') : '<span class="emptyStar">' + ICON.star('#fff') + '</span>';
    }
    $('#resultStars').innerHTML = st;
    $('#resultRows').innerHTML =
      '<div class="row"><img class="rowIco" src="assets/ui/ico_hourglass.png" alt=""/><span>用时 <b>' + fmtTime(S.elapsed) + '</b></span></div>'
      + '<div class="row">' + ICON.star('#ffe81c') + '<span>得到 <b>' + S.starsThis + ' 颗星星</b></span></div>'
      + '<div class="row">' + ICON.coin() + '<span>金币 <b>+' + cfg.coins + '</b></span></div>'
      + '<div class="row">' + ICON.gift() + '<span>神秘礼物盒 ×1</span></div>'
      + (S.newOutfit ? '<div class="row"><img class="rowArt" src="' + outfitOf(S.newOutfit).img + '" alt=""/><span>通关奖励 <b>' + outfitOf(S.newOutfit).name + ' ×1</b></span></div>' : '');
    $('#resultDoll').innerHTML = '<div class="fitFigure"><img class="fitBody" src="' + ((S.wearing && d.nude) ? d.nude : (d.body || d.img)) + '" alt=""/>'
      + (S.wearing ? outfitHTML(d, outfitOf(S.wearing)) : '')
      + '</div>';
  }
  $('#toGiftBtn').addEventListener('click', function(){
    ding(840); go('map');
    setTimeout(function(){ toast('礼物挂在果树上了，点树摘下来'); }, 360);
  });

  /* ---------------- 6 礼物盒 ---------------- */
  let giftPick = null;
  function renderGift(){
    const scr = document.querySelector('[data-screen="gift"]');
    scr.classList.remove('opened');
    giftPick = null;
    const cfg = levelCfg(S.levelThis);
    $('#giftTitle').textContent = '第 ' + cfg.n + ' 关的礼物盒';
    const act = $('#giftActionBtn');
    act.disabled = true;
    act.textContent = '给她戴上';
    const icons = {
      earring: '<img src="assets/ui/jewel_earring_pair.png" alt=""/>',
      necklace: '<img src="assets/ui/jewel_necklace2.png" alt=""/>',
      coins: '<img src="assets/ui/coin_art.png" alt=""/>'
    };
    document.querySelectorAll('#giftChoices .choice, #giftPanel .choice').forEach(function(btn){
      btn.disabled = false;
      btn.classList.remove('picked');
      const qty = (btn.dataset.gift === 'coins') ? '×20' : '×1';
      btn.querySelector('.ci').innerHTML = (icons[btn.dataset.gift] || '') + '<b class="qty">' + qty + '</b>';
      btn.onclick = function(){ pickGift(btn.dataset.gift); };
    });
  }
  function pickGift(kind){
    giftPick = kind;
    document.querySelectorAll('#giftPanel .choice').forEach(function(b){
      b.classList.toggle('picked', b.dataset.gift === kind);
    });
    const act = $('#giftActionBtn');
    act.disabled = false;
    act.textContent = (kind === 'coins') ? '收进小金库' : '给她戴上';
    ding(760);
  }
  function openGift(){
    const scr = document.querySelector('[data-screen="gift"]');
    if(scr.classList.contains('opened')) return;
    scr.classList.add('opened');
    ding(980);
  }
  $('#giftBoxWrap').addEventListener('click', openGift);
  $('#giftOpenBtn').addEventListener('click', openGift);
  $('#giftActionBtn').addEventListener('click', function(){
    if(!giftPick) return;
    if(giftPick === 'coins'){
      if(!S.giftDone){ S.coins = (S.coins || 0) + 20; S.giftDone = true; save(); }
      ding(900);
      go('map');
      setTimeout(function(){ toast('金币存进小金库啦'); }, 320);
      return;
    }
    if(!S.giftDone){
      if(giftPick === 'earring'){
        S.earring = S.earring || {};
        if(S.chosen) S.earring[S.chosen] = true;
      }else{
        S.necklace = S.necklace || {};
        if(S.chosen) S.necklace[S.chosen] = true;
      }
      S.giftDone = true;
      save();
    }
    S.fitItem = giftPick;
    ding(840);
    go('fitting');
  });

  /* ---------------- 7 试衣间 ---------------- */
  /* 换装贴图：用身体轮廓遮罩（assets/mask/dX.png）——
     手臂/身体以上的部分裁到身体轮廓内（不再露到背景上），裙摆区全放开 */
  function outfitHTML(d, o){
    const fb = (d.fitBy || {})[o.n];
    const f = fb ? { neckX:fb.x, wearTop:fb.t, wearW:fb.w }
                 : (d.fit || { neckX:50, wearTop:49, wearW:56 });
    const m = 'assets/mask/' + d.id + '.png';
    return '<span class="wearOutfit" style="-webkit-mask-image:url(' + m + ');mask-image:url(' + m + ')">'
      + '<img style="left:' + (f.neckX || 50) + '%;top:' + (f.wearTop || 49) + '%;width:' + (f.wearW || 56) + '%" src="' + o.img + '" alt=""/></span>';
  }
  function renderFitting(){
    const d = dollOf(S.chosen);
    const ear = !!(S.earring || {})[d.id];
    const neck = !!(S.necklace || {})[d.id];
    const item = S.fitItem || 'earring';
    let over = '';
    if((S.inv.crown || 0) > 0 && !d.noCrown) over += '<span class="wear wearCrown"><img src="assets/ui/wear_crown.png" alt=""/></span>';
    if((S.inv.hairpin || 0) > 0) over += '<span class="wear wearPin"><img src="assets/ui/wear_hairpin.png" alt=""/></span>';
    const f = d.fit || { earY:45, earL:22, earR:78, neckTop:48, neckX:50, wearTop:49, wearW:56 };
    const worn = S.wearing ? outfitOf(S.wearing) : null;
    let base = '';
    if(worn){
      base += outfitHTML(d, worn);
    }
    if(item === 'earring' && ear){
      over += '<span class="wear wearEar" style="left:' + f.earL + '%;top:' + f.earY + '%;"><img src="assets/ui/jewel_earring.png" alt=""/></span>'
        + '<span class="wear wearEar" style="left:' + f.earR + '%;top:' + f.earY + '%;transform:translate(-50%,-50%) rotate(8deg) scaleX(-1);"><img src="assets/ui/jewel_earring.png" alt=""/></span>';
    }
    if(item === 'necklace' && neck){
      over += '<span class="wear wearNeck" style="left:' + (f.neckX || 50) + '%;top:' + f.neckTop + '%;"><img src="assets/ui/jewel_necklace2.png" alt=""/></span>';
    }
    $('#fitDoll').innerHTML = '<div class="fitFigure"><img class="fitBody" src="' + (d.nude || d.body || d.img) + '" alt=""/>' + base + over + (window.__fitGrid ? '<div class="fitGrid"></div>' : '') + '</div>';
    $('#fitToast').textContent = (item === 'necklace') ? (d.name + ' 的项链戴好啦') : (d.name + ' 的耳钉戴好啦');

    $('#wardrobe').innerHTML = '<div class="wdTitle">我的衣橱 · 点衣服换装</div>'
      + OUTFITS.map(function(o){
          const own = (S.outfits || []).indexOf(o.n) >= 0;
          return '<button class="wdOutfit' + (own ? '' : ' off') + (S.wearing === o.n ? ' sel' : '') + '" data-o="' + o.n + '" title="' + o.name + '">'
            + '<img src="' + o.img + '" alt="' + o.name + '"/>' + (own ? '' : '<i>未获得</i>') + '</button>';
        }).join('');
    $$('#wardrobe .wdOutfit').forEach(function(b){
      b.addEventListener('click', function(){
        const n = parseInt(b.dataset.o, 10);
        if((S.outfits || []).indexOf(n) < 0){ ding(420); return; }
        S.wearing = n; save(); ding(760); renderFitting();
      });
    });

    /* 左侧礼物区：转盘礼物全在这（0 个灰显）；小衣服在右边衣橱 */
    const GIFTS = [
      { k:'diamond', name:'钻石',   icon:'assets/ui/ico_diamond.png' },
      { k:'crown',   name:'皇冠',   icon:'assets/ui/ico_crown.png' },
      { k:'candy',   name:'棒棒糖', icon:'assets/ui/ico_candy.png' },
      { k:'hairpin', name:'小发卡', icon:'assets/ui/ico_hairpin.png' },
      { k:'pack',    name:'小书包', icon:'assets/ui/ico_pack.png' },
      { k:'coins',   name:'金币',   icon:'assets/ui/ico_coin.png' }
    ];
    $('#giftShelf').innerHTML = '<div class="gsTitle">我的礼物 · 转盘抽到的都在这</div>'
      + '<div class="gsGrid">' + GIFTS.map(function(g){
          const n = (g.k === 'coins') ? (S.coins || 0) : (S.inv[g.k] || 0);
          return '<span class="gsItem' + (n > 0 ? '' : ' empty') + '">'
            + '<img src="' + g.icon + '" alt="' + g.name + '"/>'
            + '<b>×' + n + '</b><i>' + g.name + '</i></span>';
        }).join('') + '</div>';
  }
  $('#backMapBtn').addEventListener('click', function(){ ding(660); go('map'); });
  $('#fitRankBtn').addEventListener('click', function(){ ding(660); go('rank'); });

  /* ---------------- 8 排行榜 ---------------- */
  let rankLevel = 1;
  function boardOf(n){
    return (S.records || []).filter(function(r){ return r.level === n; })
      .sort(function(a, b){ return a.sec - b.sec; });
  }
  function renderRank(){
    if(S.levelThis) rankLevel = S.levelThis;
    const list = boardOf(rankLevel);
    $('#rankLevel').textContent = rankLevel;
    const tops = [151, 300, 456];
    let html = '';
    for(let i = 0; i < 3; i++){
      const r = list[i];
      if(!r){
        html += '<div class="rankRow" style="top:' + tops[i] + 'px"><span class="rrNo">' + (i+1) + '</span>'
          + '<span class="rrName empty">还没有人，快来当第一名！</span></div>';
      }else{
        const mine = !r.bot && r.name === S.name;
        html += '<div class="rankRow' + (mine ? ' mine' : '') + '" style="top:' + tops[i] + 'px">'
          + '<span class="rrNo">' + (i+1) + '</span>'
          + '<span class="rrAvatar"><img src="' + avatarImg(r.avatar || 1) + '" alt=""/></span>'
          + '<span class="rrName">' + r.name + '</span>'
          + '<span class="rrTime">' + r.sec + ' 秒</span></div>';
      }
    }
    $('#rankRows').innerHTML = html;

    const mineList = (S.records || []).filter(function(r){ return !r.bot && r.level === rankLevel && r.name === S.name; })
      .sort(function(a, b){ return a.sec - b.sec; });
    if(mineList.length){
      const best = mineList[0];
      const rank = list.indexOf(best) + 1;
      $('#rankMine').textContent = '你的最好成绩：' + best.sec + ' 秒（第 ' + (rank > 0 ? rank : list.length + 1) + ' 名）';
    }else{
      $('#rankMine').textContent = '你的最好成绩：还没有，去闯这一关吧！';
    }

    $('#rankTabs').innerHTML = LEVELS.map(function(L){
      const locked = !isUnlocked(L.n);
      return '<button class="rankTab' + (L.n === rankLevel ? ' sel' : '') + (locked ? ' locked' : '') + '" data-n="' + L.n + '">' + (locked ? '🔒' : L.n) + '</button>';
    }).join('');
    $('#rankTabs').querySelectorAll('.rankTab').forEach(function(b){
      b.addEventListener('click', function(){
        const n = parseInt(b.dataset.n, 10);
        if(!isUnlocked(n)){ ding(420); return; }
        rankLevel = n; ding(640); renderRank();
      });
    });
  }
  $('#rankBack').addEventListener('click', function(){ ding(560); go('map'); });

  /* ---------------- 9 幸运转盘 ---------------- */
  const WC = { cx:640, cy:362, r:246 };
  let wheelBuilt = false, spinning = false, wheelRot = 0, wheelG = null;

  function pickPrize(){
    const total = PRIZES.reduce(function(a, p){ return a + p.weight; }, 0);
    let r = Math.random() * total;
    for(let i = 0; i < PRIZES.length; i++){
      r -= PRIZES[i].weight;
      if(r <= 0) return i;
    }
    return 0;
  }

  function buildWheel(){
    let s = '';
    PRIZES.forEach(function(p, i){
      const a0 = (-120 + i*60) * Math.PI / 180;
      const a1 = (-60 + i*60) * Math.PI / 180;
      const x0 = WC.cx + WC.r * Math.cos(a0), y0 = WC.cy + WC.r * Math.sin(a0);
      const x1 = WC.cx + WC.r * Math.cos(a1), y1 = WC.cy + WC.r * Math.sin(a1);
      s += '<path d="M' + WC.cx + ' ' + WC.cy + ' L' + x0.toFixed(1) + ' ' + y0.toFixed(1)
        + ' A' + WC.r + ' ' + WC.r + ' 0 0 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1)
        + ' Z" fill="' + p.color + '" stroke="#1a1a1a" stroke-width="4"/>';
      const am = (-90 + i*60) * Math.PI / 180;
      const ix = WC.cx + Math.cos(am) * WC.r * 0.65;
      const iy = WC.cy + Math.sin(am) * WC.r * 0.65;
      s += '<g transform="translate(' + ix.toFixed(1) + ',' + iy.toFixed(1) + ') rotate(' + (i*60) + ')">'
        + '<image href="' + p.icon + '" x="-40" y="-40" width="80" height="80" preserveAspectRatio="xMidYMid meet"/></g>';
    });
    s += '<circle cx="' + WC.cx + '" cy="' + WC.cy + '" r="' + WC.r + '" fill="none" stroke="#1a1a1a" stroke-width="6"/>';
    $('#wheelSvg').innerHTML =
      '<g id="wheelSpinG">' + s + '</g>'
      + '<circle cx="' + WC.cx + '" cy="' + WC.cy + '" r="32" fill="#fffdf3" stroke="#1a1a1a" stroke-width="6"/>'
      + '<path d="M640 140 L612 72 L668 72 Z" fill="#e5262c" stroke="#1a1a1a" stroke-width="6" stroke-linejoin="round"/>';
    wheelG = document.getElementById('wheelSpinG');
    wheelG.style.transformOrigin = '50% 50%';
    wheelBuilt = true;
  }

  function updateWheelCoins(){
    $('#wheelCoins').textContent = S.coins || 0;
  }

  function renderWheel(){
    if(!wheelBuilt) buildWheel();
    updateWheelCoins();
    $('#wheelCoinIcon').innerHTML = ICON.coin();
    $('#wheelSpinBtn').disabled = false;
    $('#wheelResult').classList.remove('show');
    $('#wheelHint').textContent = '攒金币，抽钻石、小书包';
  }

  function prizeHTML(p){
    return '<img class="prizeIco" src="' + p.icon + '" alt=""/><div class="prizeLabel">' + p.label + '</div>';
  }

  function spinWheel(){
    if(spinning) return;
    if((S.coins || 0) < 10){
      $('#wheelHint').textContent = '金币不够，去闯关攒金币吧';
      ding(420);
      return;
    }
    S.coins -= 10; save(); updateWheelCoins();
    spinning = true;
    $('#wheelSpinBtn').disabled = true;
    $('#wheelResult').classList.remove('show');

    const idx = pickPrize();
    const targetMod = (360 - (idx * 60) + 360) % 360;
    const cur = ((wheelRot % 360) + 360) % 360;
    const delta = ((targetMod - cur) + 360) % 360;
    wheelRot += 360 * 5 + delta;
    wheelG.style.transition = 'transform 3.4s cubic-bezier(.16,.72,.15,1)';
    wheelG.style.transform = 'rotate(' + wheelRot + 'deg)';

    setTimeout(function(){
      const p = PRIZES[idx];
      if(p.kind === 'coins'){
        S.coins += p.amount;
      }else{
        S.inv[p.kind] = (S.inv[p.kind] || 0) + 1;
      }
      save();
      updateWheelCoins();
      spinning = false;
      $('#wheelSpinBtn').disabled = false;
      ding(980);
      const card = $('#wheelResult');
      card.innerHTML = '<div class="wrCard">' + prizeHTML(p)
        + '<button class="btn yellow wrBtn" id="wrOk">收下啦</button></div>';
      card.classList.add('show');
      document.getElementById('wrOk').addEventListener('click', function(){
        card.classList.remove('show');
        ding(660);
      });
    }, 3550);
  }
  $('#wheelSpinBtn').addEventListener('click', spinWheel);
  $('#wheelBack').addEventListener('click', function(){ ding(560); go('map'); });

  /* ---------------- 启动 ---------------- */
  fitStage();

  const q = new URLSearchParams(location.search);
  window.__fitGrid = !!q.get('grid');
  if(q.get('reset')){ S = defaultState(); S.records = seedRecords(); save(); }
  if(q.get('name')) S.name = q.get('name').slice(0, 6);
  if(q.get('level')){ S.level = Math.min(6, Math.max(1, parseInt(q.get('level'), 10) || 1)); S.levelThis = S.level; }

  const sc = q.get('screen');
  if(sc && routes[sc]){
    if(!S.chosen) S.chosen = DOLLS[0].id;
    if(sc === 'result' || sc === 'gift' || sc === 'fitting'){
      S.elapsed = 22; S.starsThis = 3; S.levelThis = S.level;
      S.cleared = S.cleared || {}; S.cleared[S.level] = true;
      S.stars = S.stars || {}; S.stars[S.level] = 3;
      S.coins = Math.max(S.coins || 0, 20);
      S.giftDone = false;
    }
    if(sc === 'gift') S.levelThis = S.level;
    if(!S.name) S.name = '小美';
    if(sc === 'rank') rankLevel = S.level;
    go(sc);
    if(sc === 'gift' && q.get('open')) setTimeout(openGift, 200);
    if(sc === 'nail' && q.get('ring')){
      setTimeout(function(){
        const b = document.querySelector('#ringRow .ringBtn');
        if(b) b.click();
        setTimeout(function(){ const c = document.querySelector('#cuffRow .swatch'); if(c) c.click(); }, 80);
      }, 120);
    }
  }else{
    go('cover');
  }
})();
