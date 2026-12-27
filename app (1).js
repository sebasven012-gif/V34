const STORAGE_KEY = 'velvet34_posts_v4';
const USER_KEY = 'velvet34_user_v4';
const OWNER_KEY = 'velvet34_owner_v4';
const OWNER_PIN = '3434';

let userId = localStorage.getItem(USER_KEY);
if (!userId) {
  userId = 'anon_' + Math.floor(1000 + Math.random() * 9000);
  localStorage.setItem(USER_KEY, userId);
}

let isOwner = localStorage.getItem(OWNER_KEY) === 'true';
let activeCat = 'shorts';
let activeTag = null;
let pickedFile = null;
let commentPostId = null;
let scrubTimer = null;

const initialPosts = [
  {
    id: 'p1',
    category: 'shorts',
    kicker: 'AZOTEA',
    title: 'Salto entre rascacielos en lluvia neón',
    desc: 'Vista panorámica bajo la tormenta',
    duration: '0:15',
    tag: 'Spiderman',
    authorId: 'anon_4821',
    votes: 1400,
    userVote: 0,
    mediaType: 'placeholder',
    mediaUrl: '',
    comments: [
      { author: 'Anónimo #2091', text: 'La intro V34 queda brutal.' },
      { author: 'Anónimo #7742', text: 'Qué iluminación.' }
    ]
  },
  {
    id: 'p2',
    category: 'shorts',
    kicker: 'GOTHAM',
    title: 'Persecución nocturna en los tejados',
    desc: 'Corte rápido con sonido ambiental',
    duration: '0:21',
    tag: 'Batman',
    authorId: 'anon_9104',
    votes: 620,
    userVote: 0,
    mediaType: 'placeholder',
    mediaUrl: '',
    comments: []
  },
  {
    id: 'p3',
    category: 'largos',
    kicker: 'ESPECIAL',
    title: 'Spiderman: Cronología completa del traje negro',
    desc: 'Análisis de escenas y cómics de referencia',
    duration: '14:20',
    tag: 'Spiderman',
    authorId: 'anon_3318',
    votes: 930,
    userVote: 0,
    mediaType: 'placeholder',
    mediaUrl: '',
    comments: [{ author: 'Anónimo #1120', text: 'Muy bien editado.' }]
  },
  {
    id: 'p4',
    category: 'comics',
    kicker: 'CAPÍTULO 01',
    title: 'Sombras sobre Manhattan',
    desc: 'Viñetas en formato vertical',
    duration: 'Cómic',
    tag: 'Spiderman',
    authorId: 'anon_6620',
    votes: 1180,
    userVote: 0,
    mediaType: 'placeholder',
    mediaUrl: '',
    comments: []
  }
];

function loadPosts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : initialPosts;
  } catch {
    return initialPosts;
  }
}

let posts = loadPosts();

function savePosts() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
  } catch {
    toast('Archivo muy grande para guardar en local.');
  }
}

function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2400);
}

function formatVotes(n) {
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  return String(n);
}

function cleanTag(raw) {
  return raw.trim().replace(/^tag:\s*/i, '').replace(/^#/, '').split(/\s+/)[0] || '';
}

function updateOwnerBadge() {
  const badge = document.getElementById('ownerBadgeBtn');
  const loginForm = document.getElementById('ownerLoginForm');
  const activeForm = document.getElementById('ownerActiveForm');
  if (isOwner) {
    badge.textContent = '👑 OWNER';
    badge.classList.add('owner');
    loginForm.style.display = 'none';
    activeForm.style.display = 'block';
  } else {
    badge.textContent = 'ANON';
    badge.classList.remove('owner');
    loginForm.style.display = 'block';
    activeForm.style.display = 'none';
  }
}

function renderCard(post, idx) {
  const canDelete = isOwner || post.authorId === userId;
  const code = post.authorId.split('_')[1] || '0000';
  const catLabel = post.category === 'shorts' ? 'Short' : post.category === 'largos' ? 'Video Largo' : 'Cómic';

  const mediaContent = post.mediaType === 'video'
    ? `<video src="${post.mediaUrl}" muted playsinline preload="metadata"></video>`
    : post.mediaType === 'image'
      ? `<img src="${post.mediaUrl}" alt="${post.title}" />`
      : `<span class="media-kicker">${post.kicker || catLabel}</span>
         <div class="media-title">${post.title}</div>
         <div class="media-desc">${post.desc || 'Toca para ver con intro V34'}</div>`;

  return `
    <article class="post-card">
      <div class="post-head">
        <div class="post-author">
          <div class="avatar-circle ${idx % 2 === 1 ? 'alt' : ''}">V</div>
          <div>
            <div class="author-name">Anónimo #${code}</div>
            <div class="author-sub">${catLabel} • ${post.duration || 'V34'}</div>
          </div>
        </div>
        <button class="post-tag-badge" data-tag="${post.tag}">tag: ${post.tag}</button>
      </div>

      <div class="post-media" data-play="${post.id}">
        ${mediaContent}
        <div class="media-bottom-bar">
          <span class="hold-pill">Mantén presionado • Fragmentos</span>
          <span class="play-fab">▶</span>
        </div>
        <div class="scrub-layer">
          <div class="scrub-track"><div class="scrub-fill"></div></div>
          <span class="scrub-badge">0:00</span>
        </div>
      </div>

      <div class="post-actions">
        <div class="vote-pill">
          <button class="vote-arrow up ${post.userVote === 1 ? 'active' : ''}" data-vote="up" data-id="${post.id}">↑</button>
          <span class="vote-num">${formatVotes(post.votes)}</span>
          <button class="vote-arrow down ${post.userVote === -1 ? 'active' : ''}" data-vote="down" data-id="${post.id}">↓</button>
        </div>

        <div class="right-actions">
          <button class="comment-pill" data-comment="${post.id}">💬 ${post.comments.length}</button>
          <button class="ver-v34-btn" data-play="${post.id}">Ver V34</button>
          ${canDelete ? `<button class="del-pill" data-del="${post.id}">🗑️</button>` : ''}
        </div>
      </div>
    </article>
  `;
}

function renderFeed() {
  const feed = document.getElementById('feed');
  const banner = document.getElementById('filterBanner');
  const label = document.getElementById('filterLabel');
  const clearX = document.getElementById('searchClearBtn');

  clearX.classList.toggle('show', Boolean(activeTag));
  document.querySelectorAll('.chip-tag').forEach(ch => {
    ch.classList.toggle('active', Boolean(activeTag) && ch.dataset.chip.toLowerCase() === activeTag.toLowerCase());
  });

  if (activeTag) {
    banner.classList.add('show');
    label.textContent = 'tag: ' + activeTag;

    const q = activeTag.toLowerCase();
    const matches = posts.filter(p => p.tag.toLowerCase().includes(q));
    if (!matches.length) {
      feed.innerHTML = `<div class="empty-msg">Sin resultados para <strong>tag: ${activeTag}</strong>.</div>`;
      return;
    }

    const groups = [
      { key: 'comics', title: '📚 Cómics' },
      { key: 'largos', title: '🎬 Videos Largos' },
      { key: 'shorts', title: '⚡ Shorts' }
    ];

    let html = '';
    groups.forEach(g => {
      const items = matches.filter(p => p.category === g.key);
      if (items.length) {
        html += `<div class="group-title"><span>${g.title}</span><span>${items.length}</span></div>`;
        html += items.map((p, i) => renderCard(p, i)).join('');
      }
    });
    feed.innerHTML = html;
    bindInteractions();
    return;
  }

  banner.classList.remove('show');
  const list = posts.filter(p => p.category === activeCat);
  if (!list.length) {
    feed.innerHTML = `<div class="empty-msg">Aún no hay publicaciones aquí. Pulsa <strong>+ Publicar</strong>.</div>`;
    return;
  }
  feed.innerHTML = list.map((p, i) => renderCard(p, i)).join('');
  bindInteractions();
}

function bindInteractions() {
  document.querySelectorAll('.post-tag-badge').forEach(btn => {
    btn.addEventListener('click', () => {
      activeTag = btn.dataset.tag;
      document.getElementById('searchInput').value = activeTag;
      renderFeed();
    });
  });

  document.querySelectorAll('.vote-arrow').forEach(btn => {
    btn.addEventListener('click', () => {
      const post = posts.find(p => p.id === btn.dataset.id);
      if (!post) return;
      const dir = btn.dataset.vote === 'up' ? 1 : -1;
      if (post.userVote === dir) {
        post.votes -= dir;
        post.userVote = 0;
      } else {
        post.votes -= post.userVote;
        post.userVote = dir;
        post.votes += dir;
      }
      savePosts();
      renderFeed();
    });
  });

  document.querySelectorAll('[data-del]').forEach(btn => {
    btn.addEventListener('click', () => {
      const post = posts.find(p => p.id === btn.dataset.del);
      if (!post) return;
      if (!isOwner && post.authorId !== userId) {
        toast('Solo el autor o el Owner pueden borrar.');
        return;
      }
      posts = posts.filter(p => p.id !== post.id);
      savePosts();
      renderFeed();
      toast('Publicación eliminada');
    });
  });

  document.querySelectorAll('[data-comment]').forEach(btn => {
    btn.addEventListener('click', () => openComments(btn.dataset.comment));
  });

  document.querySelectorAll('.ver-v34-btn').forEach(btn => {
    btn.addEventListener('click', () => openPlayer(btn.dataset.play));
  });

  document.querySelectorAll('.post-media').forEach(media => {
    let timer = null;
    let held = false;
    const layer = media.querySelector('.scrub-layer');
    const fill = media.querySelector('.scrub-fill');
    const badge = media.querySelector('.scrub-badge');
    const vid = media.querySelector('video');

    const start = () => {
      held = false;
      timer = setTimeout(() => {
        held = true;
        layer.classList.add('active');
        let pct = 0;
        const dur = vid && vid.duration ? vid.duration : 15;
        scrubTimer = setInterval(() => {
          pct = (pct + 20) % 100;
          fill.style.width = pct + '%';
          const sec = Math.floor((pct / 100) * dur);
          badge.textContent = `0:${String(sec).padStart(2, '0')}`;
          if (vid && vid.duration) vid.currentTime = (pct / 100) * vid.duration;
        }, 360);
      }, 260);
    };

    const end = () => {
      clearTimeout(timer);
      clearInterval(scrubTimer);
      layer.classList.remove('active');
      fill.style.width = '0%';
    };

    media.addEventListener('touchstart', start, { passive: true });
    media.addEventListener('touchend', end);
    media.addEventListener('touchcancel', end);
    media.addEventListener('mousedown', start);
    media.addEventListener('mouseup', end);
    media.addEventListener('mouseleave', end);
    media.addEventListener('click', () => {
      if (!held) openPlayer(media.dataset.play);
    });
  });
}

function openPlayer(id) {
  const post = posts.find(p => p.id === id);
  if (!post) return;
  const modal = document.getElementById('playerModal');
  const intro = document.getElementById('v34Intro');
  const body = document.getElementById('playerBody');

  document.getElementById('playerTag').textContent = 'tag: ' + post.tag;
  document.getElementById('playerTitle').textContent = post.title;
  document.getElementById('playerSub').textContent = 'Anónimo #' + (post.authorId.split('_')[1] || '0000');

  if (post.mediaType === 'video') {
    body.innerHTML = `<video id="pv" src="${post.mediaUrl}" controls playsinline></video>`;
  } else if (post.mediaType === 'image') {
    body.innerHTML = `<img src="${post.mediaUrl}" alt="${post.title}" />`;
  } else {
    body.innerHTML = `<div style="text-align:center; padding:24px;"><div style="font-size:64px; font-weight:900; color:#e11d48;">V34</div><div style="color:#d8cee0; margin-top:8px;">${post.title}</div></div>`;
  }

  modal.classList.add('open');
  intro.classList.add('show');
  setTimeout(() => {
    intro.classList.remove('show');
    const pv = document.getElementById('pv');
    if (pv) pv.play().catch(() => {});
  }, 1450);
}

function openComments(id) {
  commentPostId = id;
  const post = posts.find(p => p.id === id);
  const box = document.getElementById('commentsBox');
  if (!post || !post.comments.length) {
    box.innerHTML = `<div style="color:var(--muted); text-align:center; padding:16px; font-size:13px;">Sin comentarios aún.</div>`;
  } else {
    box.innerHTML = post.comments.map(c => `<div class="c-item"><div class="c-who">${c.author}</div><div>${c.text}</div></div>`).join('');
  }
  document.getElementById('commentsModal').classList.add('open');
}

function onFilePick(input) {
  const f = input.files && input.files[0];
  if (!f) return;
  pickedFile = {
    type: f.type.startsWith('video/') ? 'video' : 'image',
    url: URL.createObjectURL(f)
  };
  document.getElementById('chosenFileText').textContent = '✅ ' + f.name;
}

// Tabs & chips
document.querySelectorAll('.cat-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.cat-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeCat = btn.dataset.cat;
    activeTag = null;
    document.getElementById('searchInput').value = '';
    renderFeed();
  });
});

document.querySelectorAll('.chip-tag').forEach(ch => {
  ch.addEventListener('click', () => {
    const val = ch.dataset.chip;
    activeTag = activeTag && activeTag.toLowerCase() === val.toLowerCase() ? null : val;
    document.getElementById('searchInput').value = activeTag || '';
    renderFeed();
  });
});

const searchInput = document.getElementById('searchInput');
searchInput.addEventListener('input', () => {
  activeTag = cleanTag(searchInput.value) || null;
  renderFeed();
});

function resetFilter() {
  activeTag = null;
  searchInput.value = '';
  renderFeed();
}

document.getElementById('searchClearBtn').addEventListener('click', resetFilter);
document.getElementById('clearFilterBtn').addEventListener('click', resetFilter);

document.getElementById('openUploadTopBtn').addEventListener('click', () => document.getElementById('uploadModal').classList.add('open'));
document.getElementById('openUploadFabBtn').addEventListener('click', () => document.getElementById('uploadModal').classList.add('open'));
document.getElementById('ownerBadgeBtn').addEventListener('click', () => document.getElementById('ownerModal').classList.add('open'));

document.querySelectorAll('.x-btn[data-close]').forEach(btn => {
  btn.addEventListener('click', () => document.getElementById(btn.dataset.close).classList.remove('open'));
});

document.getElementById('closePlayerBtn').addEventListener('click', () => {
  const pv = document.getElementById('pv');
  if (pv) pv.pause();
  document.getElementById('playerModal').classList.remove('open');
});

document.getElementById('galleryFile').addEventListener('change', e => onFilePick(e.target));
document.getElementById('filesFile').addEventListener('change', e => onFilePick(e.target));

document.getElementById('publishSubmitBtn').addEventListener('click', () => {
  const category = document.getElementById('postCat').value;
  const title = document.getElementById('postTitle').value.trim();
  const tag = cleanTag(document.getElementById('postTag').value);
  if (!title) return toast('Escribe un título.');
  if (!tag) return toast('Pon un tag obligatorio (ej: Spiderman).');

  posts.unshift({
    id: 'p_' + Date.now(),
    category,
    kicker: category.toUpperCase(),
    title,
    desc: 'Publicado de forma anónima',
    duration: 'Nuevo',
    tag,
    authorId: userId,
    votes: 1,
    userVote: 1,
    mediaType: pickedFile ? pickedFile.type : 'placeholder',
    mediaUrl: pickedFile ? pickedFile.url : '',
    comments: []
  });

  savePosts();
  activeCat = category;
  activeTag = null;
  searchInput.value = '';
  document.querySelectorAll('.cat-tab').forEach(b => b.classList.toggle('active', b.dataset.cat === activeCat));

  document.getElementById('postTitle').value = '';
  document.getElementById('postTag').value = '';
  document.getElementById('chosenFileText').textContent = 'Ningún archivo seleccionado';
  pickedFile = null;
  document.getElementById('uploadModal').classList.remove('open');
  renderFeed();
  toast('Publicado en Velvet34 ✓');
});

document.getElementById('ownerLoginBtn').addEventListener('click', () => {
  if (document.getElementById('ownerPinInput').value.trim() === OWNER_PIN) {
    isOwner = true;
    localStorage.setItem(OWNER_KEY, 'true');
    document.getElementById('ownerPinInput').value = '';
    updateOwnerBadge();
    renderFeed();
    document.getElementById('ownerModal').classList.remove('open');
    toast('Owner activado 👑');
  } else {
    toast('PIN incorrecto.');
  }
});

document.getElementById('ownerLogoutBtn').addEventListener('click', () => {
  isOwner = false;
  localStorage.setItem(OWNER_KEY, 'false');
  updateOwnerBadge();
  renderFeed();
  document.getElementById('ownerModal').classList.remove('open');
  toast('Modo Owner desactivado');
});

document.getElementById('commentSendBtn').addEventListener('click', () => {
  const inp = document.getElementById('commentInput');
  const txt = inp.value.trim();
  if (!txt) return;
  const post = posts.find(p => p.id === commentPostId);
  if (!post) return;
  post.comments.push({ author: 'Anónimo #' + userId.split('_')[1], text: txt });
  inp.value = '';
  savePosts();
  openComments(commentPostId);
  renderFeed();
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

updateOwnerBadge();
renderFeed();
