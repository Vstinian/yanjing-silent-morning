class Day3Session {
  constructor(controls) {
    this.controls = controls;
    this.dialog = document.querySelector('#day3');
    this.panel = this.dialog.querySelector('article');
    this.volume = 0.55;
    this.sounds = new Map();
    this.restart();
  }
  restart() {
    this.seen = new Set();
    this.progress = '';
    this.zone = -1;
    this.idle = this.level = this.stepClock = this.highlight = 0;
    this.observation = {wind:0, ring:0};
    this.endSeen = false;
    for (const sound of this.sounds.values()) { sound.pause(); sound.currentTime = 0; }
    this.open('title');
  }
  sound(id) {
    let audio = this.sounds.get(id);
    if (!audio) {
      audio = new Audio(window.DAY3_MEDIA?.[id + '.wav'] || 'unity/Assets/Resources/Day3/' + id + '.wav');
      audio.loop = id === 'air';
      this.sounds.set(id, audio);
    }
    audio.volume = this.volume;
    if (!audio.loop) audio.currentTime = 0;
    audio.play().catch(() => {});
  }
  open(page) {
    this.page = page;
    this.controls.release();
    this.dialog.hidden = !page;
    for (const sound of this.sounds.values()) {
      if (page && page !== 'ending') sound.pause();
      else if (sound.currentTime > 0 && !sound.ended) sound.play().catch(() => {});
    }
    document.querySelector('header').inert = Boolean(page);
    if (!page) { document.querySelector('#view').focus(); this.sound('air'); return; }
    this.dialog.setAttribute('aria-label', {title:'标题',pause:'暂停',journal:'符号手札',confirm:'确认重开',ending:'游玩完成'}[page]);
    const headlines = {title:'神笔绘燕京 · 无声之晨', journal:'符号手札', pause:'暂停', confirm:'重新开始这段旅程？', ending:'你补上的，是燕京的第一声清晨。'};
    this.panel.replaceChildren();
    const add = (tag, text) => {
      const element = document.createElement(tag);
      element.textContent = text;
      this.panel.append(element);
      return element;
    };
    add('h2', headlines[page]);
    const button = (label, action) => { add('button', label).onclick = action; };
    if (page === 'journal') {
      for (const id of ['wind','ring','stop']) {
        if (this.seen.has(id)) {
          const img = add('img','');
          img.src = window.DAY3_MEDIA?.[id + '.png'] || 'unity/Assets/Resources/Day3/' + id + '.png';
          img.alt = {wind:'风轮观察卡',ring:'铜钟观察卡',stop:'停兽观察卡'}[id];
        } else add('span','尚未观察');
      }
    }
    if (page === 'title') add('p','燕京失去了清晨。你拾起一支笔，远处的钟楼还没有醒。');
    if (['title','journal','pause'].includes(page)) {
      add('p','WASD 移动 · P 落笔或收笔 · 左键拖画 · Tab 手札 · H 提示 · R 局部重置 · Esc 返回');
      const volume = add('label','音量 ');
      const slider = document.createElement('input');
      Object.assign(slider,{type:'range',min:0,max:1,step:0.05,value:this.volume});
      slider.oninput = () => { this.volume = +slider.value; for (const s of this.sounds.values()) s.volume = this.volume; };
      volume.append(slider);
    }
    if (page === 'confirm') {
      button('重新开始',()=>this.controls.reset());
      button('取消',()=>this.open('pause'));
    } else if (page === 'ending') {
      add('p','游玩完成');
      button('重新开始',()=>{this.controls.reset();this.open(null);});
      button('返回标题',()=>this.controls.reset());
    } else {
      button(page === 'title'?'开始': '继续',()=>this.open(null));
      if (page === 'pause') button('重新开始',()=>this.open('confirm'));
    }
  }
  hint() {
    const hints = [
      ['看看断桥两侧的墨点。','两端的墨点属于同一处缺口。','按 P，用左键从一枚墨点拖到另一枚，收笔后过桥。'],
      ['留意院门前的机关。','门上的两处图案对应院内的两个物件。','分别围住风轮和小钟画圈，再观察小石兽停在哪里。'],
      ['看看钟楼门上的图。','石狮要去的地方，与你在小院观察过的符号有关。','给与小铜钟相同符号的支路补桥，再画圈唤醒石狮。']
    ];
    if (this.level === 0) this.highlight = 4;
    this.controls.message(hints[Math.max(0,this.zone)][Math.min(this.level++,2)]);
    this.idle = 0;
  }
  tick(dt, state) {
    const zone = state.z < 14 ? 0 : state.z < 32 ? 1 : 2;
    if (this.zone !== zone) { this.zone = zone; this.level = 0; this.idle = 0; }
    const progress = [zone,state.bridge,state.wind,state.bell,state.stop,state.route,state.lion,state.done].join('|');
    if (progress !== this.progress) { this.progress = progress; this.idle = 0; }
    this.idle += dt;
    this.highlight = Math.max(0,this.highlight-dt);
    this.observation.wind = state.wind ? this.observation.wind + dt : 0;
    this.observation.ring = state.bell ? this.observation.ring + dt : 0;
    if (this.idle >= 60 && this.idle-dt < 60) this.controls.message('需要提示？按 H。');
    for (const [id,observed] of [['wind',this.observation.wind>=1],['ring',this.observation.ring>=2],['stop',state.stop]]) {
      if (observed && !this.seen.has(id)) {
        this.seen.add(id);
        this.controls.message('手札收录了新的观察，按 Tab 查看。');
      }
    }
    if (state.lion === 'walk' || state.lion === 'return') {
      this.stepClock -= dt;
      if (this.stepClock <= 0) { this.sound('step'); this.stepClock = .5; }
    }
    if (state.done && state.z >= 50 && !this.endSeen) {
      this.endSeen = true;
      this.controls.overlook();
      this.open('ending');
    }
  }
}

