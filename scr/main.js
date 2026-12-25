import { createClient } from '@supabase/supabase-js';
import './style.css';

const env = import.meta.env;
const supabase = env.VITE_SUPABASE_URL && env.VITE_SUPABASE_ANON_KEY
  ? createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY)
  : null;

const fallbackTracks = [
  { id:'demo-1', title:'Stuck', artist:'LANY', album:'Soft', artwork:'https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/7c/7a/7b/7c7a7b2e-5d20-6db5-9a50-8b6d5c3d4e9a/ cover.jpg/600x600bb.jpg', previewUrl:'', duration:184 },
  { id:'demo-2', title:'Yellow', artist:'Coldplay', album:'Parachutes', artwork:'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/3b/75/14/3b7514a2-9a88-9a8a-9b4e-6d4f9e5e7c9a/ cover.jpg/600x600bb.jpg', previewUrl:'', duration:266 },
  { id:'demo-3', title:'BIRDS OF A FEATHER', artist:'Billie Eilish', album:'HIT ME HARD AND SOFT', artwork:'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/8d/6a/4a/8d6a4a1f-5b4a-4b4c-8f9a-7b6c5d4e3f2a/ cover.jpg/600x600bb.jpg', previewUrl:'', duration:210 },
  { id:'demo-4', title:'Hindia Evaluasi', artist:'Hindia', album:'Menari Dengan Bayangan', artwork:'https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/album/600x600bb.jpg', previewUrl:'', duration:240 },
];

const genres = ['Semua','Pop','Indie','Rock','R&B','J-Pop','K-Pop','Alternative','Jazz','Electronic'];
const suggestions = ['Hindia','Tulus','Bernadya','Coldplay','YOASOBI','NewJeans','Arctic Monkeys','Mahalini'];
let tracks = [...fallbackTracks], currentTrack = null, audio = new Audio(), isPlaying = false;
let currentPage = location.pathname === '/search' ? 'search' : location.pathname === '/profile' ? 'profile' : 'home';
let session = null, searchTerm = '', activeGenre = 'Semua', recent = [], profile = null;

const app = document.querySelector('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const duration = n => `${Math.floor((n||0)/60)}:${String(Math.floor((n||0)%60)).padStart(2,'0')}`;
const art = t => t.artwork || 'https://placehold.co/600x600/211832/c9b8ff?text=Roselyn+Sound';

function navigate(page) {
  currentPage = page;
  const path = page === 'home' ? '/' : `/${page}`;
  history.pushState({}, '', path);
  render();
}
window.addEventListener('popstate', () => {
  currentPage = location.pathname === '/search' ? 'search' : location.pathname === '/profile' ? 'profile' : 'home';
  render();
});

function header() {
  return `<header class="topbar">
    <a class="brand" href="/" data-page="home">Roselyn <span>Sound</span></a>
    <div class="top-search" role="button" tabindex="0" data-page="search"><span>⌕</span> Cari lagu atau artis</div>
    <button class="btn primary small" data-page="profile">${session ? 'Profil' : '⇥ Masuk'}</button>
  </header>`;
}
function nav() {
  const items = [['home','⌂','Beranda'],['search','⌕','Cari'],['charts','▥','Tangga Lagu'],['collection','Ⅲ','Koleksi'],['friends','♧','Teman'],['profile','♙','Profil']];
  return `<nav class="bottom-nav">${items.map(([p,i,l])=>`<button class="${currentPage===p?'active':''}" data-page="${p}"><span>${i}</span>${l}</button>`).join('')}</nav>`;
}
function player() {
  const t = currentTrack;
  return `<section class="player">
    <div class="player-main">
      <img class="player-art" src="${t?art(t):'https://placehold.co/100x100/211832/c9b8ff?text=RS'}" alt="">
      <div class="player-meta"><strong>${t?esc(t.title):'Pilih lagu'}</strong><span>${t?esc(t.artist):'Roselyn Sound'}</span></div>
      <div class="player-actions">
        <button title="Acak" id="shuffle">⤨</button><button title="Sebelumnya" id="prev">|◀</button>
        <button class="play-btn" id="toggle">${isPlaying?'Ⅱ':'▶'}</button>
        <button title="Berikutnya" id="next">▶|</button><button title="Ulangi" id="repeat">⟲</button>
      </div>
    </div>
    <div class="progress-row"><span id="elapsed">0:00</span><input id="progress" type="range" min="0" max="100" value="0"><span id="total">${t?duration(t.duration):'0:00'}</span></div>
  </section>`;
}
function trackRow(t) {
  return `<article class="track-row" data-track="${esc(t.id)}">
    <img src="${art(t)}" alt="">
    <div class="track-copy"><strong>${esc(t.title)}</strong><span>${esc(t.artist)}</span></div>
    <span class="track-duration">${duration(t.duration)}</span>
    <button class="play-btn mini" data-play="${esc(t.id)}">▶</button>
  </article>`;
}
function homePage() {
  const featured = tracks[0];
  return `<main class="content">
    <section class="hero-card">
      <div class="eyebrow">Lagu pilihan hari ini</div><div class="hero-info">
        <div><h1>${esc(featured.title)}</h1><p>Dari ${esc(featured.artist)}, album ${esc(featured.album||'Pilihan editor')}. Temukan musik favoritmu di Roselyn Sound.</p>
          <button class="btn primary" data-play="${esc(featured.id)}">▶ &nbsp; Putar Sekarang</button>
          <button class="btn secondary" data-page="search">Detail &amp; Jelajahi →</button></div>
        <img class="hero-art" src="${art(featured)}" alt="Cover ${esc(featured.title)}">
      </div>
    </section>
    <div class="section-heading"><h2>Terakhir diputar</h2><button class="text-btn" data-page="search">Lihat Semua →</button></div>
    <div class="track-list">${(recent.length?recent:tracks).map(trackRow).join('')}</div>
    <div class="section-heading"><h2>Jelajahi musik</h2></div>
    <div class="genre-grid">${genres.slice(1,7).map(g=>`<button class="genre-card" data-genre="${g}">${g}<span>Jelajahi →</span></button>`).join('')}</div>
  </main>`;
}
function searchPage() {
  return `<main class="content"><section class="panel search-panel">
    <div class="eyebrow">Cari lagu, artis, atau album</div><h1>Pencarian Katalog Musik</h1>
    <p>Cari judul lagu, artis, atau album dari katalog musik yang tersedia.</p>
    <form id="search-form" class="search-form"><span>⌕</span><input id="query" value="${esc(searchTerm)}" placeholder="Ketik judul lagu atau nama artis..." autocomplete="off"><button class="btn primary small">Cari</button></form>
    <div class="genre-chips">${genres.map(g=>`<button class="chip ${activeGenre===g?'selected':''}" data-genre="${g}">${g}</button>`).join('')}</div>
    <div class="suggestions"><span>Saran:</span>${suggestions.map(s=>`<button class="chip" data-suggestion="${esc(s)}">${esc(s)}</button>`).join('')}</div>
    <div class="section-heading results-heading"><h2 id="results-title">${searchTerm?'Hasil pencarian':'Musik pilihan'}</h2><span class="muted" id="result-count"></span></div>
    <div id="search-results" class="track-list">${tracks.map(trackRow).join('')}</div>
  </section></main>`;
}
function profilePage() {
  if (session) return `<main class="content profile-content"><section class="panel login-panel">
    <div class="login-icon">♙</div><h1>Profil Roselyn Sound</h1>
    <p>Kelola nama tampilan, username, dan bio kamu.</p>
    <form id="profile-form" class="auth-form">
      <label>Username<input name="username" value="${esc(profile?.username||'')}" placeholder="username" required></label>
      <label>Nama tampilan<input name="display_name" value="${esc(profile?.display_name||session.user?.user_metadata?.full_name||'')}" placeholder="Nama kamu"></label>
      <label>Bio<textarea name="bio" placeholder="Ceritakan sedikit tentang dirimu">${esc(profile?.bio||'')}</textarea></label>
      <button class="btn primary">Simpan Profil</button><button type="button" id="logout" class="btn secondary">Keluar</button>
    </form><p id="auth-message" class="muted"></p>
  </section></main>`;
  return `<main class="content profile-content"><section class="panel login-panel">
    <div class="login-icon">⇥</div><h1>Masuk untuk Mengelola Profil Kamu</h1>
    <p>Masuk dengan Google, GitHub, atau email untuk mengatur foto profil, username, nama tampilan, dan bio kamu.</p>
    <div class="auth-form">
      <button class="btn primary full" id="google-login">Lanjutkan dengan Google</button>
      <button class="btn secondary full" id="github-login">Lanjutkan dengan GitHub</button>
      <div class="or"><span>atau gunakan email</span></div>
      <form id="email-login">
        <label>Email atau username<input name="identity" placeholder="email atau username" required></label>
        <label>Password<input name="password" type="password" placeholder="Password" required minlength="6"></label>
        <button class="btn primary full">Masuk</button>
      </form>
      <form id="email-signup">
        <label>Email<input name="email" type="email" placeholder="email@example.com" required></label>
        <label>Username<input name="username" placeholder="username" required></label>
        <label>Password<input name="password" type="password" placeholder="Buat password" required minlength="6"></label>
        <button class="btn secondary full">Daftar akun</button>
      </form>
      <p id="auth-message" class="muted"></p>
      ${!supabase?'<p class="notice">Mode demo: isi konfigurasi Supabase di file .env untuk mengaktifkan login sungguhan.</p>':''}
    </div>
  </section></main>`;
}
function render() {
  const body = currentPage === 'search' ? searchPage() : currentPage === 'profile' ? profilePage() : homePage();
  app.innerHTML = `${header()}${body}<footer><strong>Roselyn <span>Sound</span></strong><p>Temukan suara yang menemanimu.</p><small>© ${new Date().getFullYear()} Roselyn Sound</small></footer>${player()}${nav()}`;
  bind();
  if(currentPage==='search') runSearch(searchTerm || 'popular music');
}
function message(text) {
  const el = document.querySelector('#auth-message');
  if(el) el.textContent = text;
}
async function runSearch(term) {
  const target = document.querySelector('#search-results');
  if(!target) return;
  target.innerHTML = '<p class="muted">Memuat katalog musik…</p>';
  try {
    const q = encodeURIComponent(term || 'popular music');
    const res = await fetch(`https://itunes.apple.com/search?term=${q}&entity=song&limit=24&country=ID`);
    const data = await res.json();
    let found = (data.results||[]).map(x=>({
      id:String(x.trackId), title:x.trackName, artist:x.artistName, album:x.collectionName,
      artwork:x.artworkUrl100?.replace('100x100','600x600'), previewUrl:x.previewUrl,
      duration:Math.round((x.trackTimeMillis||180000)/1000)
    }));
    if(activeGenre!=='Semua') found = found.filter(x => `${x.title} ${x.artist} ${x.album}`.toLowerCase().includes(activeGenre.toLowerCase()));
    tracks = found.length ? found : tracks;
    target.innerHTML = found.length ? found.map(trackRow).join('') : '<p class="muted">Belum ada hasil. Coba kata kunci lain.</p>';
    const count = document.querySelector('#result-count'); if(count) count.textContent = `${found.length} hasil`;
    const title = document.querySelector('#results-title'); if(title) title.textContent = `Hasil untuk “${term}”`;
  } catch {
    target.innerHTML = tracks.map(trackRow).join('');
  }
}
function playTrack(track) {
  if(!track) return;
  currentTrack = track;
  recent = [track, ...recent.filter(x=>x.id!==track.id)].slice(0,8);
  if(audio.src !== track.previewUrl && track.previewUrl) {
    audio.pause(); audio.src = track.previewUrl;
  }
  if(track.previewUrl) { audio.play().then(()=>{isPlaying=true; updatePlayer();}).catch(()=>{isPlaying=false;updatePlayer();}); }
  else isPlaying = false;
  updatePlayer();
}
function updatePlayer() {
  const old = document.querySelector('.player'); if(old) old.outerHTML = player();
  bindPlayer();
}
function bindPlayer() {
  document.querySelector('#toggle')?.addEventListener('click',()=>{
    if(!currentTrack) { playTrack(tracks[0]); return; }
    if(!audio.src) { message('Preview audio belum tersedia untuk lagu ini.'); return; }
    if(audio.paused) audio.play().then(()=>{isPlaying=true;updatePlayer();});
    else {audio.pause();isPlaying=false;updatePlayer();}
  });
  document.querySelector('#next')?.addEventListener('click',()=>stepTrack(1));
  document.querySelector('#prev')?.addEventListener('click',()=>stepTrack(-1));
  document.querySelector('#shuffle')?.addEventListener('click',()=>playTrack(tracks[Math.floor(Math.random()*tracks.length)]));
  document.querySelector('#repeat')?.addEventListener('click',()=>{audio.loop=!audio.loop;});
  document.querySelector('#progress')?.addEventListener('input',e=>{if(audio.duration) audio.currentTime=audio.duration*Number(e.target.value)/100;});
}
function stepTrack(dir) {
  const list=tracks.length?tracks:fallbackTracks, i=list.findIndex(t=>t.id===currentTrack?.id);
  playTrack(list[(i+dir+list.length)%list.length]);
}
function bind() {
  document.querySelectorAll('[data-page]').forEach(el=>el.addEventListener('click',()=>navigate(el.dataset.page)));
  document.querySelectorAll('[data-play]').forEach(el=>el.addEventListener('click',()=>playTrack(tracks.find(t=>t.id===el.dataset.play)||fallbackTracks.find(t=>t.id===el.dataset.play))));
  document.querySelectorAll('[data-genre]').forEach(el=>el.addEventListener('click',()=>{
    activeGenre=el.dataset.genre; searchTerm=''; navigate('search');
  }));
  document.querySelectorAll('[data-suggestion]').forEach(el=>el.addEventListener('click',()=>{
    searchTerm=el.dataset.suggestion; navigate('search');
  }));
  document.querySelector('#search-form')?.addEventListener('submit',e=>{
    e.preventDefault(); searchTerm=document.querySelector('#query').value.trim(); runSearch(searchTerm);
  });
  document.querySelector('#google-login')?.addEventListener('click',()=>oauth('google'));
  document.querySelector('#github-login')?.addEventListener('click',()=>oauth('github'));
  document.querySelector('#email-login')?.addEventListener('submit',emailLogin);
  document.querySelector('#email-signup')?.addEventListener('submit',emailSignup);
  document.querySelector('#profile-form')?.addEventListener('submit',saveProfile);
  document.querySelector('#logout')?.addEventListener('click',async()=>{await supabase?.auth.signOut();session=null;profile=null;render();});
  bindPlayer();
}
async function oauth(provider) {
  if(!supabase) return message('Supabase belum dikonfigurasi. Lihat README.md.');
  const {error}=await supabase.auth.signInWithOAuth({provider,options:{redirectTo:location.origin+'/profile'}});
  if(error) message(error.message);
}
async function emailLogin(e) {
  e.preventDefault(); if(!supabase) return message('Konfigurasi Supabase belum tersedia.');
  const fd=new FormData(e.currentTarget), identity=fd.get('identity').trim(), password=fd.get('password');
  let email=identity;
  if(!identity.includes('@')) {
    const {data,error}=await supabase.rpc('email_for_username',{requested_username:identity.toLowerCase()});
    if(error||!data) return message('Username tidak ditemukan.');
    email=data;
  }
  const {error}=await supabase.auth.signInWithPassword({email,password});
  message(error?error.message:'Berhasil masuk.');
}
async function emailSignup(e) {
  e.preventDefault(); if(!supabase) return message('Konfigurasi Supabase belum tersedia.');
  const fd=new FormData(e.currentTarget), email=fd.get('email'), username=fd.get('username').trim().toLowerCase(), password=fd.get('password');
  const {data,error}=await supabase.auth.signUp({email,password,options:{data:{username}}});
  if(error) return message(error.message);
  if(data.user && data.session) await supabase.from('profiles').upsert({id:data.user.id,username,display_name:username});
  message('Pendaftaran berhasil. Periksa email jika konfirmasi diaktifkan.');
}
async function saveProfile(e) {
  e.preventDefault(); const fd=new FormData(e.currentTarget);
  const values={id:session.user.id,username:fd.get('username').trim().toLowerCase(),display_name:fd.get('display_name'),bio:fd.get('bio')};
  const {error}=await supabase.from('profiles').upsert(values);
  message(error?error.message:'Profil berhasil disimpan.');
  if(!error) profile=values;
}
audio.addEventListener('timeupdate',()=>{
  const p=document.querySelector('#progress'), elapsed=document.querySelector('#elapsed'), total=document.querySelector('#total');
  if(p&&audio.duration){p.value=audio.currentTime/audio.duration*100;elapsed.textContent=duration(audio.currentTime);total.textContent=duration(audio.duration);}
});
audio.addEventListener('ended',()=>{if(!audio.loop) stepTrack(1);});
if(supabase) {
  supabase.auth.getSession().then(async({data})=>{session=data.session;await loadProfile();render();});
  supabase.auth.onAuthStateChange(async(_event,s)=>{session=s;await loadProfile();render();});
}
async function loadProfile() {
  profile=null;
  if(session && supabase) {
    const {data}=await supabase.from('profiles').select('*').eq('id',session.user.id).maybeSingle();
    profile=data;
  }
}
render();
