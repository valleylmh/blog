(() => {
  const {films, events} = window.XIANNI_FILMS;
  const byKey = new Map(films.map(f => [f.key, f]));
  const groups = {all:'全部', main:'总集篇', qing:'情篇', yi:'义篇', qin:'亲篇', xiu:'修篇', mi:'谜篇', short:'竖屏短片'};
  const clock = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2,'0');
  const poster = film => 'assets/video/' + film.key + '.webp';
  const chapters = {};
  for (const film of films) chapters[film.key] = film.chapters.map(c => c[1]);

  function link(key, start, label) {
    const film = byKey.get(key);
    if (!film) return '';
    const tag = start == null ? '' : ' data-start="' + start + '"';
    return '<button type="button" class="watch-link" data-watch="' + key + '"' + tag + '>▶ ' +
      (label || film.title) + (start ? ' · ' + clock(start) : '') + '</button>';
  }
  function chapter(key, index) {
    return link(key, chapters[key][index]);
  }
  const people = {
    王林:'full', 李慕婉:'wan', 李倩梅:'liqianmei', 东梅:'liqianmei', 宋致:'wan',
    柳眉:'mu', 木冰眉:'mu', 司徒南:'situ', 遁天:'yifan', 清水:'yishou', 玄罗:'shifu',
    天运子:'mier', 王平:'qinyi', 周茹:'qinyi', 计都:'qinyi', 十三:'dizi', 谢青:'dizi',
    西子凤:'dizi', 藤化元:'yueji', 水道子:'yueji', 掌尊:'jiuming', 拓森:'fenshen'
  };
  const topics = {
    e01:'qiner', e03:'jiuming', e04:'wan', e06:'fenshen', n06:'fenshen', e09:'huafan', n10:'huafan',
    n11:'fenshen', e10:'zhou', e11:'wan', e12:'wan', e13:'yifan', n17:'yifan', e14:'mu', n18:'mier',
    n19:'dizi', e16:'qinyi', n24:'qinyi', n30:'dizi', n33:'canye', n35:'yueji', n38:'shifu',
    e20:'liqianmei', n43:'liuyue', n44:'liqianmei', n50:'yishou', e23:'huafan', e24:'qing',
    e25:'dizi', n54:'mier', e26:'shifu', n59:'yiwen', n66:'zhou', n75:'mier', n76:'shifu', n78:'liqianmei',
    n79:'miyi', n80:'dizi', e31:'mu', e32:'miyi', dc04:'misan'
  };
  const battles = ['teng-catastrophe','ancient-god-land','red-butterfly','thunder-realm',
    'qinglin-palace','colorful-realm','water-kill','heaven-bull'];
  const ranks = [1,2,3,4,5,6,7,1,2,3,3,4,4,5,1,2,3,4,5,6,2,3,5,6];
  const fights = {e03:0,n05:1,n14:2,e17:3,n42:5,e21:6,n64:7};
  const personChapters = {十三:['dizi',1],谢青:['dizi',2],西子凤:['dizi',3],玄罗:['shifu',4],
    红蝶:['yueji',2],藤化元:['yueji',0],水道子:['yueji',6],王平:['qinyi',1],周茹:['qinyi',3],计都:['qinyi',4]};
  window.cinema = {
    event(id) {
      const time = events[id];
      return link(topics[id]) + (id in fights ? chapter('yueji',fights[id]) : '') + (time == null ? '' : link('full', time, '总集篇'));
    },
    person(name) {
      if (/父母|爹娘/.test(name)) return link('qiner');
      if (name==='十三与谢青') return link('dizi');
      if (name.includes('与')) return name.split('与').map(n=>this.person(n)).join('');
      if (personChapters[name]) return chapter(...personChapters[name]);
      if (/周佚|青霜/.test(name)) return link('zhou');
      if (/柳眉|木冰眉/.test(name)) return link('mu');
      return link(people[name]);
    },
    rank(i) {
      const key = i < 7 ? 'xiuyi' : i < 14 ? 'xiuer' : i < 20 ? 'xiusan' : 'xiusi';
      return chapter(key, ranks[i]) + (i === 4 ? link('huafan') : '');
    },
    realm(i) {
      return [link('xiuyi')+link('huafan'),link('xiuer'),chapter('xiuer',3),link('xiusan')+link('fenshen'),link('xiusi')+link('miyi')][i];
    },
    battle(id) {
      const i = battles.indexOf(id);
      return i < 0 ? link('yueji') : chapter('yueji',i);
    }
  };
  const dialog = document.createElement('dialog');
  dialog.className = 'cinema';
  dialog.setAttribute('aria-labelledby','cinema-heading');
  dialog.innerHTML = `
    <header><h2 id="cinema-heading">视频解说</h2><button type="button" data-close aria-label="关闭视频">×</button></header>
    <div class="film-body">
      <div class="film-stage">
        <div class="screen"></div>
        <div class="film-actions">
          <button data-prev>上一集</button>
          <select aria-label="播放速度">${[0.75,1,1.25,1.5,1.75,2].map(rate=>'<option value="'+rate+'" '+(rate===1?'selected':'')+'>'+rate+'×</option>').join('')}</select>
          <button data-next>下一集</button>
          <button data-story>回到故事 ↗</button>
        </div>
        <div class="film-chapters" aria-label="章节定位"></div>
        <p role="status"></p>
      </div>
      <div class="film-library">
        <div class="film-filters" role="group" aria-label="筛选视频"></div>
        <div class="film-list"></div>
      </div>
    </div>`;
  document.body.append(dialog);
  const find = selector => dialog.querySelector(selector);
  const list = find('.film-list');
  const screen = find('.screen');
  const speed = find('select');
  const status = find('[role=status]');
  const parts = find('.film-chapters');
  const stories = {
    full:'e01',liqianmei:'e20',wan:'e04',mu:'e14',qing:'e24',zhou:'e10',jiuming:'e03',
    shifu:'e13',dizi:'n19',situ:'e01',yiwen:'n59',yifan:'n17',yishou:'n50',qinyi:'e16',qiner:'e01',
    xiuyi:'e01',xiuer:'e17',xiusan:'e23',xiusi:'e30',huafan:'e09',yueji:'e03',fenshen:'n06',
    canye:'n33',liuyue:'n43',miyi:'e32',mier:'n18',misan:'dc04'
  };
  let origin, active, player, filter = 'all', queue = films;
  function read(key) {
    try { return localStorage.getItem('xianni.' + key); } catch { return null; }
  }
  function write(key, value) {
    try { localStorage.setItem('xianni.' + key, value); } catch {}
  }
  function resume(film) {
    const seconds = Number(read(film.key));
    return seconds >= 4 && seconds < film.duration - 3 ? seconds : 0;
  }
  function save() {
    if (!player || !player.currentTime || player.seeking) return;
    write(active.key, player.ended ? 0 : Math.floor(player.currentTime));
  }
  function renderList(reveal = false) {
    queue = films.filter(f => filter==='all' || f.group===filter || (filter==='short' && f.vertical));
    find('.film-filters').innerHTML = Object.entries(groups).map(([id,name]) =>
      `<button data-filter="${id}" aria-pressed="${filter===id}">${name}</button>`).join('');
    list.innerHTML = queue.map(f => {
      const pos = resume(f);
      return `<button class="film-item" data-key="${f.key}" aria-current="${active===f}">
        <img alt="" loading="lazy" src="${poster(f)}" class="${f.vertical?'portrait':''}">
        <span><b>${f.title}</b><small>${groups[f.group]} · ${f.vertical?'竖屏 · ':''}${clock(f.duration)}${pos?' · 已看 '+clock(pos):''}</small></span></button>`;
    }).join('');
    const index = queue.indexOf(active);
    find('[data-prev]').disabled = index <= 0;
    find('[data-next]').disabled = index === queue.length-1;
    if (reveal && list.scrollHeight > list.clientHeight) {
      const row = list.querySelector('[aria-current=true]');
      if(row) list.scrollTop += row.getBoundingClientRect().top-list.getBoundingClientRect().top;
    } else if (reveal) dialog.scrollTop = 0;
    else list.scrollTop = 0;
  }
  function release() {
    save();
    if (player) {
      const previous = player;
      player = null;
      previous.pause();
      previous.removeAttribute('src');
      previous.load();
    }
    screen.replaceChildren();
  }
  function select(film, offset, play) {
    release();
    active = film;
    const start = offset ?? resume(film);
    find('h2').textContent = groups[film.group] + ' · ' + film.title;
    status.textContent = '';
    parts.innerHTML = film.chapters.map(([name,sec]) =>
      `<button data-seek="${sec}">${clock(sec)}　${name}</button>`).join('');
    const v = document.createElement('video');
    player = v;
    v.controls = true;
    if (film.vertical) v.dataset.vertical = '';
    v.playsInline = true;
    v.preload = 'none';
    v.poster = poster(film);
    v.setAttribute('aria-label',film.title);
    v.src = '/videos/xianni/' + film.group + '/' + film.key + '.mp4';
    v.defaultPlaybackRate = Number(speed.value);
    v.addEventListener('loadedmetadata', () => {
      if (player !== v) return;
      v.currentTime = Math.min(start, v.duration - 0.1);
      v.playbackRate = Number(speed.value);
    }, {once:true});
    v.onplaying = () => {
      if (player === v) { status.textContent=''; write('last',film.key); }
    };
    v.ontimeupdate = () => {
      if (player !== v) return;
      save();
      const i = film.chapters.findLastIndex(c => c[1]<=v.currentTime);
      [...parts.children].forEach((btn,j)=>btn.setAttribute('aria-current',String(j===i)));
    };
    v.onended = () => { if(player===v){ save(); renderList(true); } };
    v.onerror = () => {
      if (player!==v) return;
      status.innerHTML='视频暂时无法加载，请检查网络后重试。 <button data-retry>重试</button>';
    };
    screen.append(v);
    renderList(true);
    if (play) v.play().catch(()=>{if (player===v && !v.error) status.textContent='点击播放继续观看';});
    else {
      const button = document.createElement('button');
      button.className='start-film';
      button.textContent = start ? '▶  继续观看 '+clock(start) : '▶  播放总集篇';
      button.onclick=()=>select(film,start,true);
      screen.append(button);
      v.controls=false;
    }
  }
  document.addEventListener('click',e=>{
    const target=e.target.closest('[data-cinema],[data-watch]');
    if (!target) return;
    e.preventDefault();
    filter='all';
    const key=target.dataset.watch;
    const last=byKey.get(read('last'));
    const film=byKey.get(key) || (last && resume(last) ? last : films[0]);
    origin = {id:target.closest('.event')?.id,film};
    dialog.showModal();
    select(film,target.hasAttribute('data-start')?Number(target.dataset.start):undefined,Boolean(key));
  });
  dialog.addEventListener('click',e=>{
    const btn=e.target.closest('button');
    if (!btn) return;
    const d=btn.dataset;
    if ('close' in d) dialog.close();
    if (d.filter) { filter=d.filter; renderList(); find('[data-filter="'+filter+'"]').focus(); }
    if (d.key) select(byKey.get(d.key),undefined,true);
    if ('retry' in d) select(active,player.currentTime || resume(active),true);
    if ('prev' in d || 'next' in d) select(queue[queue.indexOf(active)+('prev' in d?-1:1)],undefined,true);
    if ('seek' in d) {
      if (!player.readyState) select(active,Number(d.seek),true);
      else {player.currentTime=Number(d.seek);player.play().catch(()=>{});}
    }
    if ('story' in d) {
      dialog.close();
      openEvent((origin.film===active && origin.id) || stories[active.key]);
    }
  });
  speed.onchange=()=>{player.playbackRate=Number(speed.value);};
  dialog.addEventListener('close',()=>{if(!dialog.open) release();});
  window.addEventListener('pagehide',save);
  if (location.hash==='#videos') document.querySelector('[data-cinema]').click();
})();
