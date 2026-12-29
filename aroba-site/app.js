// app.js, Àrọba UI Manager
'use strict';

// ── Category topic images (Wikimedia Commons, freely licensed) ──────────────
// One befitting image per category, replacing the old emoji card art.
const CATEGORY_IMAGES = {
  'itan-oba': 'https://upload.wikimedia.org/wikipedia/commons/a/a1/WLA_brooklynmuseum_Yoruba_Beaded_Crown_Ade_2.jpg',                                   // Ìtàn Ọba, Yoruba beaded crown (ade)
  ologun: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/MARKK_C2328_Warrior_Chief_DSC-1248.jpg/1280px-MARKK_C2328_Warrior_Chief_DSC-1248.jpg', // Ológun, warrior chief figure
  'itan-eru':   'https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Badagry_slave_history.jpg/1280px-Badagry_slave_history.jpg',                    // Ìtàn Ẹrú, Badagry slave-history memorial
  iwe:    'https://upload.wikimedia.org/wikipedia/commons/4/4f/Timbuktu-manuscripts-astronomy-mathematics.jpg',                                    // Ìwé, Timbuktu manuscript
  orisa:   'https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/Osun_Osogbo_Scared_Grove_04.jpg/1280px-Osun_Osogbo_Scared_Grove_04.jpg',        // Òrìṣà, Osun-Osogbo grove sculpture
  obinrin:   'https://upload.wikimedia.org/wikipedia/commons/thumb/5/58/Moremi_Statue_I.jpg/1280px-Moremi_Statue_I.jpg'                                  // Obìnrin, Moremi statue, Ile-Ife
};

// Category colour marks (identity without emoji or counters)
const CATEGORY_MARKS = {
  all:'#c9973f','itan-oba':'#d96f4e',aare:'#b84a2b',ologun:'#8e3b46',
  'itan-eru':'#5b5f7a',orisa:'#24356e',iwe:'#1d5c50',obinrin:'#2e6f8e',
  diaspora:'#7a5c2e',legends:'#3f7a4e',naija:'#4a6b8a'
};

// Proverbs of the day, rotate daily. Wording for the owner's native review.
const PROVERBS = [
  {yo:'Bí ọmọ kò bá bá ìtàn, yóò bá Àrọba. Àrọba sì ni baba gbogbo ìtàn.',
   en:'If a child does not find a story, he will find Àrọba. Àrọba is the father of all stories.'},
  {yo:'Ìwà l’ẹ̀wà.', en:'Character is beauty.'},
  {yo:'Àgbà kì í wà l’ọ́jà, k’órí ọmọ tuntun wọ́.',
   en:'An elder is not in the market while a newborn’s head goes crooked.'},
  {yo:'Ọwọ́ ọmọdé kò tó pẹpẹ, ti àgbà kò wọ akèrègbè.',
   en:'A child’s hand cannot reach the shelf; an elder’s cannot enter the gourd.'}
];

// Collections for tonight, the rail re-orders every evening so a
// different collection leads. Each maps to real categories in the library.
const COLLECTIONS = [
  {key:'courage', en:'For courage', yo:'Fún ìgboyà', cats:['ologun','aare']},
  {key:'bedtime', en:'Bedtime àlọ́', yo:'Àlọ́ alẹ́', cats:['iwe']},
  {key:'women', en:'Great women', yo:'Àwọn obìnrin ńlá', cats:['obinrin']},
  {key:'kings', en:'Kings & histories', yo:'Ìtàn ọba', cats:['itan-oba']},
  {key:'kids', en:'Kids & family', yo:'Àwọn ọmọdé', cats:['iwe','legends']},
  {key:'decision', en:'Before a big decision', yo:'Kí a tó pinnu', cats:['orisa','iwe']},
  {key:'diaspora', en:'Across the water', yo:'Lókè òkun', cats:['diaspora']}
];

const THEME_ICONS = {
  moon:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a7 7 0 0 0 9.5 9.5z"/></svg>',
  sun:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.5 4.5l1.5 1.5M18 18l1.5 1.5M19.5 4.5L18 6M6 18l-1.5 1.5"/></svg>'
};

class ArobaApp {
constructor() {
this.engine = new ArobaEngine();
// Default to English: real bilingual Yoruba content is being rolled out
// story by story. Stories without a full Yoruba translation yet fall back
// to English with a visible "translation in progress" note (never silently).
this.lang = localStorage.getItem('aroba_lang') || 'en';
this.engine.lang = this.lang;
// Light (white) is the default; a saved choice wins.
this.theme = localStorage.getItem('aroba_theme') || 'light';
this.collection = null;   // active collection key, if any
this.calabashOnly = false;
try { this.calabash = new Set(JSON.parse(localStorage.getItem('aroba_calabash') || '[]')); }
catch (e) { this.calabash = new Set(); }
this.filter = 'all';
this.collection = null;
this.calabashOnly = false;
this._syncNav();
this.search = '';
this._searchIndex = new Map();
this.currentStory = null;
this.chatHistory = [];
this.apiKey = localStorage.getItem('aroba_api_key') || '';
this.isListening = false;
this.recognition = null;
this._wordsMap = []; // [{start, end, el}] per segment
// Category label lookup, built from the generated nav payload
this._catLabels = {};
(window.STORY_NAV || []).forEach(n => { this._catLabels[n.key] = n; });
}

// Pick Yoruba text when a real translation exists, else fall back to English.
_txt(obj) {
if (this.lang === 'yo' && obj && obj.yo && obj.yo.trim()) return obj.yo;
return (obj && obj.en) || '';
}
_segTxt(seg) {
if (this.lang === 'yo' && seg && seg.yo && seg.yo.trim()) return seg.yo;
return (seg && seg.en) || '';
}
_catLabel(key) {
const n = this._catLabels[key];
if (!n) return key;
return this.lang === 'yo' ? n.yo : n.en;
}
_catImage(cat) {
return CATEGORY_IMAGES[cat] || '';
}
_isPending(story) {
// Yoruba selected but this story has no full Yoruba translation yet
return this.lang === 'yo' && !story.yo_full;
}

// ── Boot ──────────────────────────────────────────────────────────────────
init() {
this._applyTheme();
this._buildDOM();
this._bindEngine();
this._bindUI();
this._registerSW();
document.querySelectorAll('[data-lang]').forEach(el => {
el.classList.toggle('on', el.dataset.lang === this.lang);
});
// Preload voices
window.speechSynthesis.getVoices();
window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
}

// ── Service Worker ────────────────────────────────────────────────────────
_registerSW() {
if ('serviceWorker' in navigator) {
navigator.serviceWorker.register('./sw.js').catch(() => {});
}
}

// ── DOM Builder ───────────────────────────────────────────────────────────
_buildDOM() {
this._buildNav();
this._renderHomeSections();
this._renderGrid();
}

// Day number drives tonight's story, proverb and collection order.
_daySeed() {
const now = new Date();
return Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
}

_tonightStory() {
const list = window.STORIES || [];
if (!list.length) return null;
return list[this._daySeed() % list.length];
}

_renderHomeSections() {
const yo = this.lang === 'yo';
const seed = this._daySeed();
// Proverb of the day
const prov = PROVERBS[seed % PROVERBS.length];
const owe = document.getElementById('owe-card');
if (owe) owe.innerHTML = `
<div class="owe-kick">${yo ? 'Òwe òní' : 'Òwe òní · Proverb of the day'}</div>
<p class="owe-text">“${prov.yo}”</p>
<small>${prov.en}</small>`;
// Tonight's story
const s = this._tonightStory();
const hero = document.getElementById('tonight-hero');
if (hero && s) {
const img = this._catImage(s.category);
const saved = this.calabash.has(s.id);
hero.innerHTML = `
<div class="tonight-card" ${img ? `style="background-image:linear-gradient(to top,rgba(8,10,20,.94),rgba(8,10,20,.55) 55%,rgba(8,10,20,.45)),url('${img}')"` : `style="background:${s.grad}"`}>
<div class="tonight-txt">
<div class="tonight-meta">${this._catLabel(s.category)}${s.yo_full ? ' · Yorùbá ready' : ''}</div>
<h2>${this._txt(s.title)}</h2>
<p>${this._txt(s.desc) || (s.desc && s.desc.en) || ''}</p>
<div class="tonight-row">
<button class="tonight-play" type="button" onclick="app.openStory('${s.id}')" aria-label="Play tonight's story">▶</button>
<button class="tonight-save${saved ? ' saved' : ''}" type="button" onclick="app._toggleCalabash('${s.id}',event)">${saved ? 'In your calabash' : 'Save to calabash'}</button>
</div></div></div>`;
}
// Collections rail: rotate so tonight's collection leads
const rail = document.getElementById('collections-rail');
if (rail) {
const ordered = COLLECTIONS.map((c, i) => COLLECTIONS[(seed + i) % COLLECTIONS.length]);
rail.innerHTML = ordered.map((c, i) => `
<button class="collection-chip${this.collection === c.key ? ' on' : ''}" type="button"
onclick="app._openCollection('${c.key}')">${yo ? c.yo : c.en}${i === 0 ? ' · tonight' : ''}</button>`).join('');
}
// Section labels
const set = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
set('tonight-label', yo ? 'Ìtàn alẹ́ yìí' : "Tonight's story");
set('collections-label', yo ? 'Àkójọ fún alẹ́ yìí' : 'Collections for tonight');
set('categories-label', yo ? 'Ẹ̀ka ìtàn' : 'Categories');
}

_openCollection(key) {
this.collection = this.collection === key ? null : key;
this.calabashOnly = false;
this._syncNav();
this._renderHomeSections();
this._renderGrid();
this._scrollToStories();
}

_toggleCalabash(id, ev) {
if (ev) ev.stopPropagation();
if (this.calabash.has(id)) this.calabash.delete(id); else this.calabash.add(id);
try { localStorage.setItem('aroba_calabash', JSON.stringify([...this.calabash])); } catch (e) {}
this._renderHomeSections();
this._renderGrid();
}

_scrollToStories() {
const el = document.getElementById('stories-label');
if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

_syncNav() {
const home = document.getElementById('nav-home');
const cal = document.getElementById('nav-calabash');
if (home) home.classList.toggle('on', !this.calabashOnly);
if (cal) cal.classList.toggle('on', this.calabashOnly);
const hb = document.getElementById('home-back');
if (hb) hb.classList.toggle('show', !!(this.calabashOnly || this.collection || (this.filter && this.filter !== 'all')));
}

_buildNav() {
const nav = window.STORY_NAV || [{ key: 'all', yo: 'Gbogbo', en: 'All' }];
document.getElementById('filter-tabs').innerHTML = nav.map(n => {
const on = (n.key === this.filter && !this.search.trim() && !this.collection && !this.calabashOnly) ? ' on' : '';
const primary = this.lang === 'yo' ? n.yo : n.en;
const secondary = this.lang === 'yo' ? n.en : n.yo;
return `<button class="cat-tile${on}" data-cat="${n.key}">
<i style="background:${CATEGORY_MARKS[n.key] || '#c9973f'}"></i>
<b>${primary}</b><small>${secondary}</small></button>`;
}).join('');
}

_renderGrid() {
const q = (this.search || '').trim().toLowerCase();
let list = window.STORIES || [];
if (this.calabashOnly) {
list = list.filter(s => this.calabash.has(s.id));
} else if (this.collection) {
const col = COLLECTIONS.find(c => c.key === this.collection);
if (col) list = list.filter(s => col.cats.includes(s.category));
} else if (q) {
// App-wide search: match across every category.
list = list.filter(s => this._matchStory(s, q));
} else if (this.filter !== 'all') {
list = list.filter(s => s.category === this.filter);
}
const heading = document.getElementById('stories-label');
if (heading) {
const yo = this.lang === 'yo';
if (this.calabashOnly) heading.textContent = yo ? 'Kálàbàṣì mi' : 'My calabash';
else if (this.collection) {
const col = COLLECTIONS.find(c => c.key === this.collection);
heading.textContent = col ? (yo ? col.yo : col.en) : 'Stories';
} else if (q) heading.textContent = yo ? 'Àbájáde ìwá' : 'Search results';
else if (this.filter !== 'all') heading.textContent = this._catLabel(this.filter);
else heading.textContent = yo ? 'Gbogbo ìtàn' : 'All stories';
}
const grid = document.getElementById('story-grid');
if (!list.length) {
const msg = this.calabashOnly
? (this.lang === 'yo' ? 'Kálàbàṣì rẹ ṣófo. Fi ìtàn pamọ́ láti Home.' : 'Your calabash is empty. Save a story from Home.')
: q
? (this.lang === 'yo' ? 'Kò sí ìtàn tó bá ' : 'No stories match ') + '“' + this._esc(q) + '”.'
: (this.lang === 'yo' ? 'Kò sí ìtàn síbẹ̀.' : 'No stories yet.');
grid.innerHTML = `<div class="no-results">${msg}</div>`;
return;
}
grid.innerHTML = list.map(s => this._storyCardHTML(s)).join('');
}

// Build (and cache) a lowercase haystack of every searchable field per story.
_matchStory(s, q) {
let hay = this._searchIndex.get(s.id);
if (hay === undefined) {
const parts = [];
const push = o => { if (o) { if (o.en) parts.push(o.en); if (o.yo) parts.push(o.yo); } };
push(s.title); push(s.desc);
parts.push(this._catLabel(s.category) || '', s.category || '');
if (Array.isArray(s.segments)) s.segments.forEach(seg => push(seg));
hay = parts.join(' ').toLowerCase();
this._searchIndex.set(s.id, hay);
}
return hay.includes(q);
}

_storyCardHTML(s) {
const title = this._txt(s.title);
const desc = this._txt(s.desc) || (s.desc && s.desc.en) || '';
const pending = this._isPending(s)
? `<span class="yo-pending" title="Yoruba translation in progress">YO ìtumọ̀ ń bọ̀</span>`
: (s.yo_full ? `<span class="yo-ready">Yorùbá ready</span>` : '');
const img = this._catImage(s.category);
const art = img
? `<div class="card-art" style="background-image:url('${img}')"></div>`
: `<div class="card-art" style="background:${s.grad}"><span class="card-mark" style="background:${CATEGORY_MARKS[s.category] || '#c9973f'}"></span></div>`;
return `
<div class="story-card" onclick="app.openStory('${s.id}')">
${art}
<div class="card-body">
<div class="card-cat">${this._catLabel(s.category)} ${pending}</div>
<div class="card-title">${title}</div>
<div class="card-desc">${desc}</div>
<div class="card-meta"><span>${s.duration}</span></div>
</div>
<button class="card-save${this.calabash.has(s.id) ? ' saved' : ''}" type="button"
title="Save to calabash" aria-label="Save to calabash"
onclick="app._toggleCalabash('${s.id}',event)">◍</button>
<div class="card-play">▶</div>
</div>`;
}

// ── Engine Callbacks ──────────────────────────────────────────────────────
_bindEngine() {
this.engine.onSegmentChange = (idx) => {
if (!this.currentStory) return;
if (idx >= this.currentStory.segments.length) return;
this._activateSegment(idx);
};

this.engine.onWordBoundary = (segIdx, charIndex, charLen) => {
this._highlightWord(segIdx, charIndex, charLen);
};

this.engine.onPlayStateChange = (playing) => {
const btn = document.getElementById('play-pause-btn');
if (btn) btn.textContent = playing ? '⏸' : '▶';
const mb = document.getElementById('mini-play');
if (mb) mb.textContent = playing ? '⏸' : '▶';
};

this.engine.onStoryEnd = () => {
this._showToast(this.lang === 'yo' ? 'Ìtàn pàrí! ✓' : 'Story complete! ✓');
};
}

// ── UI Bindings ──────────────────────────────────────────────────────────
_bindUI() {
// Player controls
document.getElementById('play-pause-btn').onclick = () => this._togglePlay();
document.getElementById('prev-btn').onclick = () => this._prevSeg();
document.getElementById('next-btn').onclick = () => this._nextSeg();
document.getElementById('rewind-btn').onclick = () => this._rewind();
document.getElementById('forward-btn').onclick = () => this._forward();
document.getElementById('back-btn').onclick = () => this._goHome();
document.getElementById('mic-btn').onclick = () => this._toggleMic();
document.getElementById('send-btn').onclick = () => this._sendChat();
document.getElementById('lang-yo').onclick = () => this._setLang('yo');
document.getElementById('lang-en').onclick = () => this._setLang('en');
document.getElementById('theme-btn').onclick = () => this._toggleTheme();
document.getElementById('settings-btn').onclick = () => this._openSettings();
document.getElementById('settings-save').onclick = () => this._saveSettings();
document.getElementById('filter-tabs').onclick = (e) => {
const tab = e.target.closest('[data-cat]');
if (tab) this._filterStories(tab.dataset.cat);
};
// App-wide search
const searchInp = document.getElementById('story-search');
if (searchInp) searchInp.addEventListener('input', (e) => this._onSearch(e.target.value));
const searchClr = document.getElementById('search-clear');
if (searchClr) searchClr.onclick = () => this._clearSearch();
// Clickable home logo
const homeLogo = document.getElementById('home-logo');
if (homeLogo) {
homeLogo.onclick = () => this.goHomeReset();
homeLogo.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.goHomeReset(); } };
}
document.getElementById('chat-input').addEventListener('keydown', (e) => {
if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); this._sendChat(); }
});
// Bottom nav: Home / Calabash / Ask
const navHome = document.getElementById('nav-home');
if (navHome) navHome.onclick = () => {
this.calabashOnly = false; this.collection = null;
this._syncNav(); this._renderHomeSections(); this._renderGrid();
const sc = document.getElementById('home-scroll');
if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' });
this.showScreen('home');
};
const navCal = document.getElementById('nav-calabash');
if (navCal) navCal.onclick = () => {
this.calabashOnly = true; this.collection = null;
this._syncNav(); this._renderHomeSections(); this._renderGrid();
this._scrollToStories();
};
window.addEventListener('popstate', () => {
const player = document.getElementById('player');
if (player && player.classList.contains('active')) {
this.engine.stop(); this._hideMini(); this._toggleAsk(false);
this.showScreen('home');
}
});
const homeBack = document.getElementById('home-back');
if (homeBack) homeBack.onclick = () => {
this.calabashOnly = false; this.collection = null; this.filter = 'all'; this.search = ''; const si=document.getElementById('story-search'); if (si) si.value=''; this._buildNav();
this._syncNav(); this._renderHomeSections(); this._renderGrid();
const sc = document.getElementById('home-scroll');
if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' });
};
const askFab = document.getElementById('ask-fab');
if (askFab) askFab.onclick = () => this._toggleAsk(true);
const chatClose = document.getElementById('chat-close');
if (chatClose) chatClose.onclick = () => this._toggleAsk(false);
const navAsk = document.getElementById('nav-ask');
if (navAsk) navAsk.onclick = () => {
const s = this.currentStory || this._tonightStory();
if (!s) return;
this.openStory(s.id);
this._toggleAsk(true);
const input = document.getElementById('chat-input');
if (input) input.focus();
};

// Back prompt
const bpKeep = document.getElementById('bp-keep');
if (bpKeep) bpKeep.onclick = () => this._backKeepPlaying();
const bpStop = document.getElementById('bp-stop');
if (bpStop) bpStop.onclick = () => this._backStop();
const bpCancel = document.getElementById('bp-cancel');
if (bpCancel) bpCancel.onclick = () => this._dismissBackPrompt();
const bpOverlay = document.getElementById('back-prompt');
if (bpOverlay) bpOverlay.addEventListener('click', (e) => {
if (e.target === bpOverlay) this._dismissBackPrompt();
});

// Mini-player
const miniPlay = document.getElementById('mini-play');
if (miniPlay) miniPlay.onclick = () => this._miniToggle();
const miniStop = document.getElementById('mini-stop');
if (miniStop) miniStop.onclick = () => this._miniStop();
const miniReturn = document.getElementById('mini-return');
if (miniReturn) {
miniReturn.onclick = () => this._miniReturn();
miniReturn.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this._miniReturn(); } };
}
}

// ── Navigation ────────────────────────────────────────────────────────────
showScreen(id) {
document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
document.getElementById(id).classList.add('active');
}

openStory(id) {
const story = window.STORIES.find(s => s.id === id);
if (!story) return;
this.currentStory = story;
this.chatHistory = [];

// Set header
document.getElementById('story-title-bar').textContent = this._txt(story.title);
document.getElementById('story-cat-tag').textContent =
this._catLabel(story.category);

// Build text panel
this._buildTextPanel(story);

// Setup the visual stage (themed gradient backdrop)
this._setupStage(story);

// Load engine
this.engine.load(story, this.lang);
this.engine.segmentIndex = 0;

// Clear chat
document.getElementById('chat-log').innerHTML = '';
this._addAIMsg(this.lang === 'yo'
? 'Àrọba ti ṣetan. Tẹ ▶ láti bẹ̀rẹ̀ ìtàn, tàbí béèrè ìbéèrè.'
: 'Àrọba is ready. Tap ▶ to begin the story, or ask me anything.');

this._toggleAsk(false);
const wrap0 = document.querySelector('.text-panel-wrap');
if (wrap0) wrap0.scrollTop = 0;
if (!this._fromHistory) history.pushState({ aroba: 'player', id: story.id }, '');
this.showScreen('player');
this._activateSegment(0);
}

_toggleAsk(open) {
const sheet = document.getElementById('chat-section');
if (!sheet) return;
sheet.classList.toggle('open', open);
if (open) {
const input = document.getElementById('chat-input');
if (input) setTimeout(() => input.focus(), 320);
}
}
_goHome() {
// While narration is playing, ask before leaving: keep it going or stop.
if (this.engine.isPlaying) {
this._showBackPrompt();
return;
}
this._hideMini();
this.showScreen('home');
}

// ── Back prompt (leaving a story while audio plays) ─────────────────────────
_showBackPrompt() {
const m = document.getElementById('back-prompt');
if (!m) { // safety fallback: behave as before
this.engine.stop(); this._hideMini(); this.showScreen('home'); return;
}
m.classList.add('show');
}
_dismissBackPrompt() {
const m = document.getElementById('back-prompt');
if (m) m.classList.remove('show');
}
// "Keep playing" → go home, leave narration running, show the mini-player.
_backKeepPlaying() {
this._dismissBackPrompt();
this._showMini();
this.showScreen('home');
}
// "Stop" → halt narration and go home.
_backStop() {
this._dismissBackPrompt();
this.engine.stop();
this._hideMini();
this.showScreen('home');
}

// ── Mini-player (narration continues after leaving a story) ──────────────────
_showMini() {
const bar = document.getElementById('mini-player');
if (!bar || !this.currentStory) return;
const t = document.getElementById('mini-title');
if (t) t.textContent = this._txt(this.currentStory.title);
const pp = document.getElementById('mini-play');
if (pp) pp.textContent = this.engine.isPlaying ? '⏸' : '▶';
bar.classList.add('show');
}
_hideMini() {
const bar = document.getElementById('mini-player');
if (bar) bar.classList.remove('show');
}
_miniToggle() {
if (this.engine.isPlaying) this.engine.pause();
else this.engine.play();
}
_miniStop() {
this.engine.stop();
this._hideMini();
}
// Reopen the narrating story at its current spot (no reset).
_miniReturn() {
if (!this.currentStory) return;
this._hideMini();
this.showScreen('player');
this._activateSegment(this.engine.segmentIndex || 0);
}

// Clickable logo → full reset back to the home grid.
goHomeReset() {
this.engine.stop();
this._hideMini();
this.filter = 'all';
this.collection = null;
this.calabashOnly = false;
this._syncNav();
this.search = '';
const inp = document.getElementById('story-search');
if (inp) inp.value = '';
const clr = document.getElementById('search-clear');
if (clr) clr.classList.remove('show');
this._buildNav();
this._renderGrid();
const heading = document.getElementById('stories-label');
if (heading) {
const yo = this.lang === 'yo';
if (this.calabashOnly) heading.textContent = yo ? 'Kálàbàṣì mi' : 'My calabash';
else if (this.collection) {
const col = COLLECTIONS.find(c => c.key === this.collection);
heading.textContent = col ? (yo ? col.yo : col.en) : 'Stories';
} else if (q) heading.textContent = yo ? 'Àbájáde ìwá' : 'Search results';
else if (this.filter !== 'all') heading.textContent = this._catLabel(this.filter);
else heading.textContent = yo ? 'Gbogbo ìtàn' : 'All stories';
}
const sc = document.getElementById('home-scroll');
if (sc) sc.scrollTop = 0;
this.showScreen('home');
}

// ── Text Panel ────────────────────────────────────────────────────────────
_buildTextPanel(story) {
const panel = document.getElementById('text-panel');
panel.innerHTML = '';
this._wordsMap = [];

if (this._isPending(story)) {
const note = document.createElement('div');
note.className = 'yo-banner';
note.textContent = 'Yorùbá ìtumọ̀ ń bọ̀, a ó fi Gẹ̀ẹ́sì hàn fún ìsinsìnyí · Yoruba translation in progress, showing English for now.';
panel.appendChild(note);
}

story.segments.forEach((seg, si) => {
const text = this._segTxt(seg);
const div = document.createElement('div');
div.className = 'segment-block';
div.id = `seg-${si}`;
div.setAttribute('data-seg', si);
div.onclick = () => this.engine.seekTo(si);

// Split into word spans for karaoke highlight
const segWords = [];
let charPos = 0;
const words = text.split(/(\s+)/);
words.forEach(token => {
if (/\s+/.test(token)) {
div.appendChild(document.createTextNode(token));
charPos += token.length;
} else {
const span = document.createElement('span');
span.className = 'word-span';
span.dataset.start = charPos;
span.dataset.end = charPos + token.length;
span.textContent = token;
div.appendChild(span);
segWords.push({ start: charPos, end: charPos + token.length, el: span });
charPos += token.length;
}
});
this._wordsMap[si] = segWords;
panel.appendChild(div);
});
}

// ── Segment Activation ────────────────────────────────────────────────────
_activateSegment(idx) {
if (!this.currentStory || idx >= this.currentStory.segments.length) return;
const seg = this.currentStory.segments[idx];

// Update text highlight
document.querySelectorAll('.segment-block').forEach((el, i) => {
el.classList.toggle('active', i === idx);
el.classList.toggle('inactive', i !== idx);
});
// Clear all word highlights
document.querySelectorAll('.word-span.lit').forEach(s => s.classList.remove('lit'));

// Keep the segment being read on screen: scroll the text container
// itself so the active segment sits centred in the reading area.
this._followSegment(idx);

// Shift the themed backdrop
this._swapStage(this.currentStory, idx);

// Update badges
document.getElementById('scene-tag').textContent = seg.scene;
document.getElementById('mood-tag').textContent = seg.mood;
document.getElementById('seg-indicator').textContent =
`${idx + 1} / ${this.currentStory.segments.length}`;
}

_followSegment(idx) {
const wrap = document.querySelector('.text-panel-wrap');
const segEl = document.getElementById(`seg-${idx}`);
if (!wrap || !segEl) return;
requestAnimationFrame(() => {
// Tall segments align to their start so the story reads from the
// beginning; short ones centre in the reading area.
const top = segEl.offsetHeight >= wrap.clientHeight
? segEl.offsetTop - 8
: segEl.offsetTop - (wrap.clientHeight - segEl.offsetHeight) / 2;
wrap.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
});
}

// ── Word Highlight ────────────────────────────────────────────────────────
_highlightWord(segIdx, charIndex, charLen) {
const words = this._wordsMap[segIdx];
if (!words) return;
// Remove previous lit
document.querySelectorAll('.word-span.lit').forEach(s => s.classList.remove('lit'));
// Find matching word
const w = words.find(w => charIndex >= w.start && charIndex < w.end);
if (w) {
w.el.classList.add('lit');
const wrap = document.querySelector('.text-panel-wrap');
if (wrap) {
const r = w.el.getBoundingClientRect();
const wr = wrap.getBoundingClientRect();
if (r.top < wr.top + 24 || r.bottom > wr.bottom - 24) {
wrap.scrollTo({ top: wrap.scrollTop + (r.top - wr.top) - wrap.clientHeight / 3, behavior: 'smooth' });
}
}
}
}

// ── Visual Stage (category image, with themed gradient fallback) ───────────
_setupStage(story) {
const stage = document.getElementById('video-stage');
// Fitted cinematic asset, generated once and embedded, if this story
// has one. Silent loop under the narration; poster shows instantly.
const asset = window.ArobaAssets && window.ArobaAssets[story.id];
let vid = document.getElementById('stage-video');
if (asset) {
if (!vid) {
vid = document.createElement('video');
vid.id = 'stage-video';
vid.muted = true; vid.loop = true; vid.playsInline = true;
vid.setAttribute('playsinline', '');
vid.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;';
stage.appendChild(vid);
}
vid.style.display = 'block';
if (vid.getAttribute('src') !== asset.video) {
vid.src = asset.video;
vid.poster = asset.poster || '';
}
const p = vid.play(); if (p && p.catch) p.catch(() => {});
const emblem0 = document.getElementById('stage-emblem');
if (emblem0) emblem0.style.display = 'none';
// Poster as stage backdrop too, so the stage is never black while
// the video loads or if autoplay is refused.
stage.style.backgroundImage = asset.poster ? `url('${asset.poster}')` : 'none';
stage.style.backgroundSize = 'cover';
stage.style.backgroundPosition = 'center';
return;
}
if (vid) { vid.pause(); vid.style.display = 'none'; }
const img = this._catImage(story.category);
stage.style.transition = 'background 0.6s ease';
stage.style.backgroundSize = 'cover';
stage.style.backgroundPosition = 'center';
stage.style.backgroundRepeat = 'no-repeat';
if (img) {
// Real topic image, darkened for text legibility.
stage.style.backgroundImage =
`linear-gradient(to bottom, rgba(12,9,2,.35), rgba(12,9,2,.70)), url('${img}')`;
} else {
stage.style.backgroundImage = 'none';
stage.style.background = this._stageGradient(story, 0);
}
let emblem = document.getElementById('stage-emblem');
if (img) {
if (emblem) emblem.style.display = 'none';
} else {
if (!emblem) {
emblem = document.createElement('div');
emblem.id = 'stage-emblem';
emblem.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;' +
'justify-content:center;font-size:76px;opacity:.28;filter:drop-shadow(0 4px 24px rgba(0,0,0,.6));' +
'pointer-events:none;';
stage.appendChild(emblem);
}
emblem.style.display = 'flex';
emblem.textContent = story.emoji || '⚡';
}
}

_stageGradient(story, segIdx) {
// Subtly shift the themed gradient per segment for visual movement.
const base = story.grad || 'linear-gradient(135deg,#1a0a00,#4a2800)';
const angle = 120 + (segIdx * 18) % 90;
return base.replace(/linear-gradient\(([^,]+),/, `linear-gradient(${angle}deg,`);
}

_swapStage(story, segIdx) {
const stage = document.getElementById('video-stage');
if (!stage) return;
// When a real category image is shown, keep it steady across segments.
if (this._catImage(story.category)) return;
stage.style.background = this._stageGradient(story, segIdx);
}

// ── Controls ──────────────────────────────────────────────────────────────
_togglePlay() {
if (this.engine.isPlaying) this.engine.pause();
else {
// Bring the segment about to be read into view first.
this._followSegment(this.engine.segmentIndex || 0);
this.engine.play();
}
}
_prevSeg() { this.engine.seekTo(this.engine.segmentIndex - 1); }
_nextSeg() { this.engine.seekTo(this.engine.segmentIndex + 1); }
_rewind() { this.engine.seekTo(Math.max(0, this.engine.segmentIndex - 1)); }
_forward() { this.engine.seekTo(Math.min(this.engine.segmentIndex + 1, (this.currentStory?.segments.length||1)-1)); }

// ── Language ──────────────────────────────────────────────────────────────
_setLang(l) {
this.lang = l;
try { localStorage.setItem('aroba_lang', l); } catch (e) {}
document.querySelectorAll('[data-lang]').forEach(el => {
el.classList.toggle('on', el.dataset.lang === l);
});
// Localise the search placeholder
const si = document.getElementById('story-search');
if (si) si.placeholder = l === 'yo' ? 'Wá ìtàn…' : 'Search stories…';
// Nav labels are language-specific
this._buildNav();
this._renderHomeSections();
// Rebuild text if story open
if (this.currentStory) {
this._buildTextPanel(this.currentStory);
this._activateSegment(this.engine.segmentIndex);
document.getElementById('story-title-bar').textContent = this._txt(this.currentStory.title);
}
// Rebuild home cards
this._renderGrid();
// Update engine lang
this.engine.setLang(l);
}

// ── Theme ─────────────────────────────────────────────────────────────────
_applyTheme() {
document.documentElement.setAttribute('data-theme', this.theme);
const btn = document.getElementById('theme-btn');
if (btn) btn.innerHTML = this.theme === 'dark' ? THEME_ICONS.sun : THEME_ICONS.moon;
const meta = document.querySelector('meta[name="theme-color"]');
if (meta) meta.setAttribute('content', this.theme === 'dark' ? '#10131f' : '#ffffff');
}

_toggleTheme() {
this.theme = this.theme === 'dark' ? 'light' : 'dark';
try { localStorage.setItem('aroba_theme', this.theme); } catch (e) {}
this._applyTheme();
}

// ── Filter ────────────────────────────────────────────────────────────────
_filterStories(cat) {
this.filter = cat;
this.collection = null;
this.calabashOnly = false;
this._syncNav();
this._renderHomeSections();
// Picking a category clears any active search.
this.search = '';
const inp = document.getElementById('story-search');
if (inp) inp.value = '';
const clr = document.getElementById('search-clear');
if (clr) clr.classList.remove('show');
document.querySelectorAll('[data-cat]').forEach(t => t.classList.toggle('on', t.dataset.cat === cat));
this._renderGrid();
this._scrollToStories();
}

// ── Search ────────────────────────────────────────────────────────────────
_onSearch(v) {
this.search = v || '';
const clr = document.getElementById('search-clear');
if (clr) clr.classList.toggle('show', !!this.search.trim());
// Search is app-wide, so dim the category tabs while a query is active.
if (this.search.trim()) {
document.querySelectorAll('[data-cat]').forEach(t => t.classList.remove('on'));
} else {
document.querySelectorAll('[data-cat]').forEach(t => t.classList.toggle('on', t.dataset.cat === this.filter));
}
this._renderGrid();
}

_clearSearch() {
const inp = document.getElementById('story-search');
if (inp) inp.value = '';
this._onSearch('');
if (inp) inp.focus();
}

// ── Voice Input ───────────────────────────────────────────────────────────
_toggleMic() {
if (this.isListening) {
this._stopMic();
} else {
this._startMic();
}
}

_startMic() {
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
if (!SR) { this._showToast('Voice not supported, type instead'); return; }
this.recognition = new SR();
this.recognition.lang = this.lang === 'yo' ? 'yo-NG' : 'en-NG';
this.recognition.interimResults = false;
this.recognition.onresult = (e) => {
const text = e.results[0][0].transcript;
document.getElementById('chat-input').value = text;
this._sendChat();
};
this.recognition.onerror = () => this._stopMic();
this.recognition.onend = () => this._stopMic();
this.recognition.start();
this.isListening = true;
document.getElementById('mic-btn').classList.add('listening');
document.getElementById('island')?.classList.add('live');
this._showToast(this.lang === 'yo' ? '🎙️ Àrọba ń gbọ́ rẹ...' : '🎙️ Listening...');
}

_stopMic() {
this.isListening = false;
this.recognition?.stop();
document.getElementById('mic-btn').classList.remove('listening');
document.getElementById('island')?.classList.remove('live');
}

// ── AI Chat ───────────────────────────────────────────────────────────────
async _sendChat() {
const inp = document.getElementById('chat-input');
const q = inp.value.trim();
if (!q) return;
inp.value = '';
this._addUserMsg(q);

// Prompt Àrọba AI (Claude API)
if (!this.apiKey) {
// Graceful fallback, built-in wisdom without API
const fallbacks = {
yo: [
'Àrọba gbọ́ ọ. Ìtàn ń tẹ̀síwájú nínú ọkàn rẹ́ bí omi odò tó ń ṣàn...',
'Ọmọ mi, ìmọ̀ tó dára jù kò wà nínú ìwé, ó wà nínú ìtàn tí a ń sọ pẹ̀lú ọkàn.',
'Béèrè ìbéèrè rẹ pẹ̀lú ọkàn tó ṣí sílẹ̀, ìdáhùn yóò wá bí òjò ní àárọ̀.'
],
en: [
'Àrọba hears you. The story continues in your heart like a river flowing...',
'My child, the deepest wisdom is not in books, it lives in the stories we tell with open hearts.',
'Ask your question with an open mind, and the answer will come like morning rain.'
]
};
const arr = fallbacks[this.lang];
const reply = arr[Math.floor(Math.random() * arr.length)];
this._addAIMsg(reply, true);
this._showToast('Add API key in ⚙️ settings for full AI responses');
return;
}

const loadEl = this._addAIMsg('...', false, true);
document.getElementById('island')?.classList.add('live');

const story = this.currentStory;
const system = `You are Àrọba, the Father of Stories, an ancient Yoruba AI storyteller.
You have deep knowledge of Yoruba history, mythology, culture and literature.
Currently narrating: "${story?.title?.[this.lang] || 'Yoruba Stories'}".
Speak poetically and wisely, like a griot elder around a moonlit fire.
- If user writes Yoruba, reply ENTIRELY in Yoruba with correct diacritics (à,á,è,é,ì,í,ò,ó,ù,ú,ẹ,ọ,ṣ).
- If user writes English, reply in English but weave Yoruba words in naturally.
- 2-3 sentences max. Stay in character. Draw from authentic Yoruba oral tradition.`;

try {
this.chatHistory.push({ role: 'user', content: q });
const res = await fetch('https://api.anthropic.com/v1/messages', {
method: 'POST',
headers: {
'Content-Type': 'application/json',
'x-api-key': this.apiKey,
'anthropic-version': '2023-06-01',
'anthropic-dangerous-direct-browser-access': 'true'
},
body: JSON.stringify({
model: 'claude-sonnet-4-20250514',
max_tokens: 300,
system,
messages: this.chatHistory
})
});
const data = await res.json();
const reply = data.content?.[0]?.text || 'Àrọba hears you...';
this.chatHistory.push({ role: 'assistant', content: reply });
loadEl.textContent = reply;
// Speak the response
const utt = new SpeechSynthesisUtterance(window.ArobaPronunciation ? window.ArobaPronunciation.spokenText(reply, this.lang) : reply);
utt.lang = this.lang === 'yo' ? 'yo' : 'en-NG';
utt.rate = 0.88;
window.speechSynthesis.speak(utt);
} catch (e) {
loadEl.textContent = this.lang === 'yo'
? 'Àrọba gbọ́ ọ, ṣùgbọ́n ìsopọ̀ kò ṣiṣẹ́. Ṣàyẹ̀wò kọ́kọ́ rẹ.'
: 'Àrọba hears you, but the connection failed. Check your API key in settings.';
} finally {
document.getElementById('island')?.classList.remove('live');
}
}

_addUserMsg(text) {
const log = document.getElementById('chat-log');
const d = document.createElement('div');
d.className = 'msg user';
d.innerHTML = `<div class="bubble user-bubble">${this._esc(text)}</div>`;
log.appendChild(d);
log.scrollTop = log.scrollHeight;
}

_addAIMsg(text, speak = false, loading = false) {
const log = document.getElementById('chat-log');
const d = document.createElement('div');
d.className = 'msg ai';
const bubble = document.createElement('div');
bubble.className = 'bubble ai-bubble';
bubble.textContent = text;
d.innerHTML = `<div class="ai-orb">🔥</div>`;
d.appendChild(bubble);
log.appendChild(d);
log.scrollTop = log.scrollHeight;
if (speak) {
const u = new SpeechSynthesisUtterance(window.ArobaPronunciation ? window.ArobaPronunciation.spokenText(text, this.lang) : text);
u.lang = this.lang === 'yo' ? 'yo' : 'en-NG';
u.rate = 0.88;
window.speechSynthesis.speak(u);
}
return bubble;
}

// ── Settings ──────────────────────────────────────────────────────────────
_openSettings() {
document.getElementById('api-key-input').value = this.apiKey;
document.getElementById('settings-panel').classList.add('open');
}

_saveSettings() {
const k = document.getElementById('api-key-input').value.trim();
this.apiKey = k;
localStorage.setItem('aroba_api_key', k);
document.getElementById('settings-panel').classList.remove('open');
this._showToast(k ? '✓ API key saved' : 'API key cleared');
}

// ── Toast ─────────────────────────────────────────────────────────────────
_showToast(msg) {
const t = document.getElementById('toast');
t.textContent = msg;
t.classList.add('show');
clearTimeout(this._toastTimer);
this._toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
}

// ── Utils ─────────────────────────────────────────────────────────────────
_esc(t) {
return t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
}

// Boot
window.addEventListener('DOMContentLoaded', () => {
window.app = new ArobaApp();
app.init();
});
