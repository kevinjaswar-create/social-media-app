// ============================================================
//  App — State, Utilities, Shared UI
// ============================================================

// ── App State ────────────────────────────────────────────────
const AppState = {
  user: null,
  token: null,
  currentPage: 'feed',
  feedPage: 1,
  explorePage: 1,
  notifCount: 0,

  init() {
    this.token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try { this.user = JSON.parse(userStr); } catch(e) {}
    }
  },

  setUser(user) {
    this.user = user;
    localStorage.setItem('user', JSON.stringify(user));
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'pages/login.html';
  }
};

// ── Toast Notifications ───────────────────────────────────────
const Toast = {
  container: null,

  init() {
    this.container = document.querySelector('.toast-container');
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.className = 'toast-container';
      document.body.appendChild(this.container);
    }
  },

  show(message, type = 'info') {
    if (!this.container) this.init();
    const icons = {
      success: `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>`,
      error:   `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
      info:    `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
    };

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `${icons[type] || icons.info}<span>${message}</span>`;
    this.container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('hide');
      toast.addEventListener('animationend', () => toast.remove(), { once: true });
    }, 3500);
  },

  success: (msg) => Toast.show(msg, 'success'),
  error:   (msg) => Toast.show(msg, 'error'),
  info:    (msg) => Toast.show(msg, 'info'),
};

// ── Avatar Helper ─────────────────────────────────────────────
function avatarHTML(user, size = 40) {
  const src = user?.profilePicture;
  const name = user?.username || '?';
  const letter = name.charAt(0).toUpperCase();
  const sizeStyle = `width:${size}px;height:${size}px;`;

  if (src) {
    return `<img src="http://localhost:5000${src}" alt="${name}" style="${sizeStyle}border-radius:50%;object-fit:cover;" onerror="this.outerHTML='<div class=\\'avatar-placeholder\\' style=\\'${sizeStyle}border-radius:50%;font-size:${Math.round(size*0.4)}px;\\'>${letter}</div>'">`;
  }
  return `<div class="avatar-placeholder" style="${sizeStyle}border-radius:50%;font-size:${Math.round(size*0.4)}px;">${letter}</div>`;
}

// ── Time Formatting ───────────────────────────────────────────
function timeAgo(dateStr) {
  const now = new Date();
  const date = new Date(dateStr);
  const diff = Math.floor((now - date) / 1000);

  if (diff < 60)     return 'just now';
  if (diff < 3600)   return `${Math.floor(diff/60)}m ago`;
  if (diff < 86400)  return `${Math.floor(diff/3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff/86400)}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// ── Loading Spinner ───────────────────────────────────────────
function showSpinner(container) {
  container.innerHTML = `<div class="spinner"></div>`;
}

function setButtonLoading(btn, loading) {
  if (loading) {
    btn.dataset.originalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner-sm"></span>`;
  } else {
    btn.disabled = false;
    btn.innerHTML = btn.dataset.originalText || 'Submit';
  }
}

// ── SVG Icons ─────────────────────────────────────────────────
const Icons = {
  heart:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
  heartFill:`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
  comment:  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
  share:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>`,
  more:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>`,
  edit:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
  trash:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>`,
  image:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,
  bell:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
  search:   `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  home:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
  compass:  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`,
  user:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  logout:   `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
  sun:      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`,
  moon:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
  plus:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  grid:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
  camera:   `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`,
  check:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`,
  x:        `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
};

// ── Post Card Builder ─────────────────────────────────────────
function buildPostCard(post, currentUser) {
  const isOwner = post.user?._id === currentUser?._id;
  const isLiked = post.likes?.includes(currentUser?._id);
  const likeCount = post.likes?.length || 0;
  const commentCount = post.comments?.length || 0;

  const ownerMenu = isOwner ? `
    <div class="post-actions-top">
      <button class="btn btn-ghost btn-icon" onclick="toggleDropdown(this)" title="More">
        ${Icons.more}
      </button>
      <div class="dropdown-menu">
        <button class="dropdown-item" onclick="openEditPostModal('${post._id}', \`${escapeHtml(post.caption)}\`)">
          ${Icons.edit} Edit Post
        </button>
        <button class="dropdown-item danger" onclick="deletePost('${post._id}', this)">
          ${Icons.trash} Delete Post
        </button>
      </div>
    </div>` : '';

  const imageHTML = post.image
    ? `<img src="http://localhost:5000${post.image}" class="post-image" alt="Post image" loading="lazy" onclick="viewPost('${post._id}')">`
    : '';

  const commentsHTML = (post.comments || []).slice(0, 2).map(c => buildCommentItem(c, currentUser)).join('');
  const moreComments = commentCount > 2
    ? `<button class="btn btn-ghost text-sm" style="padding:4px 0;margin-bottom:8px;" onclick="viewPost('${post._id}')">View all ${commentCount} comments</button>`
    : '';

  return `
  <article class="post-card" id="post-${post._id}">
    <div class="post-header">
      <div style="cursor:pointer;border-radius:50%;overflow:hidden;width:42px;height:42px;flex-shrink:0;" onclick="navigateToProfile('${post.user?._id}')">
        ${avatarHTML(post.user, 42)}
      </div>
      <div class="post-user-info">
        <div class="post-username" onclick="navigateToProfile('${post.user?._id}')">${escapeHtml(post.user?.username || 'Unknown')}</div>
        <div class="post-time">${timeAgo(post.createdAt)}</div>
      </div>
      ${ownerMenu}
    </div>

    ${imageHTML}

    ${post.caption ? `
    <div class="post-caption">
      <strong onclick="navigateToProfile('${post.user?._id}')">${escapeHtml(post.user?.username || '')}</strong>
      ${escapeHtml(post.caption)}
    </div>` : ''}

    <div class="post-footer">
      <div class="post-actions">
        <button class="action-btn ${isLiked ? 'liked' : ''}" onclick="toggleLike('${post._id}', this, ${isLiked})">
          ${isLiked ? Icons.heartFill : Icons.heart}
          <span class="like-count">${likeCount}</span>
        </button>
        <button class="action-btn" onclick="focusCommentInput('${post._id}')">
          ${Icons.comment}
          <span>${commentCount}</span>
        </button>
        <button class="action-btn" onclick="sharePost('${post._id}')">
          ${Icons.share}
        </button>
      </div>
    </div>

    <div class="comments-section" id="comments-${post._id}">
      ${commentsHTML}
      ${moreComments}
    </div>

    <div class="add-comment">
      <div style="width:32px;height:32px;border-radius:50%;overflow:hidden;flex-shrink:0;">
        ${avatarHTML(currentUser, 32)}
      </div>
      <input
        type="text"
        class="comment-input"
        id="comment-input-${post._id}"
        placeholder="Add a comment…"
        onkeydown="if(event.key==='Enter') submitComment('${post._id}', this)"
      >
      <button class="btn btn-primary btn-sm" onclick="submitComment('${post._id}', document.getElementById('comment-input-${post._id}'))">Post</button>
    </div>
  </article>`;
}

function buildCommentItem(comment, currentUser) {
  if (!comment?.user) return '';
  const isOwner = comment.user?._id === currentUser?._id;
  return `
  <div class="comment-item" id="comment-${comment._id}">
    <div style="width:32px;height:32px;border-radius:50%;overflow:hidden;flex-shrink:0;">
      ${avatarHTML(comment.user, 32)}
    </div>
    <div class="comment-body">
      <div class="comment-author">${escapeHtml(comment.user?.username || '')}</div>
      <div class="comment-text">${escapeHtml(comment.text)}</div>
      <div class="comment-time">${timeAgo(comment.createdAt)}</div>
    </div>
    ${isOwner ? `
    <button class="comment-delete" onclick="deleteComment('${comment._id}', '${comment.post}', this)" title="Delete">
      ${Icons.x}
    </button>` : ''}
  </div>`;
}

// ── Escape HTML ───────────────────────────────────────────────
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ── Theme ─────────────────────────────────────────────────────
function initTheme() {
  const saved = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved === 'light' ? 'light' : '');
  updateThemeIcon(saved);
}

function toggleTheme() {
  const current = localStorage.getItem('theme') || 'dark';
  const next = current === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', next);
  document.documentElement.setAttribute('data-theme', next === 'light' ? 'light' : '');
  updateThemeIcon(next);
}

function updateThemeIcon(theme) {
  const btn = document.getElementById('themeToggle');
  if (btn) btn.innerHTML = theme === 'dark' ? Icons.sun : Icons.moon;
}

// ── Dropdown toggle ───────────────────────────────────────────
function toggleDropdown(btn) {
  const menu = btn.nextElementSibling;
  const isOpen = menu.classList.contains('show');
  // Close all dropdowns
  document.querySelectorAll('.dropdown-menu.show').forEach(m => m.classList.remove('show'));
  if (!isOpen) menu.classList.add('show');
}

document.addEventListener('click', (e) => {
  if (!e.target.closest('.post-actions-top')) {
    document.querySelectorAll('.dropdown-menu.show').forEach(m => m.classList.remove('show'));
  }
});

// ── Share Post ────────────────────────────────────────────────
function sharePost(postId) {
  const url = `${window.location.origin}/index.html#post-${postId}`;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(url).then(() => Toast.success('Link copied to clipboard!'));
  } else {
    Toast.info('Share: ' + url);
  }
}
