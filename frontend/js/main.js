// ============================================================
//  Main — Feed, Posts, Likes, Comments, Navigation
// ============================================================

document.addEventListener('DOMContentLoaded', async () => {
  AppState.init();
  initTheme();

  // Auth guard
  if (!AppState.token) {
    window.location.href = 'pages/login.html';
    return;
  }

  Toast.init();

  // Fetch fresh user data
  try {
    const data = await api.auth.me();
    AppState.setUser(data.user);
  } catch (e) {
    AppState.logout();
    return;
  }

  renderSidebar();
  initNavigation();
  loadPage('feed');
  pollNotifications();
});

// ── Sidebar ───────────────────────────────────────────────────
function renderSidebar() {
  const u = AppState.user;
  if (!u) return;

  const avatarWrap = document.getElementById('sidebarAvatar');
  if (avatarWrap) avatarWrap.innerHTML = avatarHTML(u, 36);

  const nameEl = document.getElementById('sidebarName');
  if (nameEl) nameEl.textContent = u.username;

  const handleEl = document.getElementById('sidebarHandle');
  if (handleEl) handleEl.textContent = '@' + u.username;

  // Update theme toggle
  const themeBtn = document.getElementById('themeToggle');
  if (themeBtn) {
    const theme = localStorage.getItem('theme') || 'dark';
    themeBtn.innerHTML = theme === 'dark' ? Icons.sun : Icons.moon;
    themeBtn.onclick = toggleTheme;
  }

  // Logout
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) logoutBtn.onclick = AppState.logout.bind(AppState);
}

// ── Navigation ────────────────────────────────────────────────
function initNavigation() {
  document.querySelectorAll('[data-page]').forEach(el => {
    el.addEventListener('click', () => {
      const page = el.dataset.page;
      if (page) navigateTo(page);
    });
  });
}

function navigateTo(page, param = null) {
  AppState.currentPage = page;
  AppState.currentParam = param;

  // Update nav active state
  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.page === page);
  });
  document.querySelectorAll('.mobile-nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.page === page);
  });

  loadPage(page, param);
}

function loadPage(page, param = null) {
  const container = document.getElementById('pageContainer');
  showSpinner(container);
  switch (page) {
    case 'feed':         renderFeedPage(container); break;
    case 'explore':      renderExplorePage(container); break;
    case 'notifications':renderNotificationsPage(container); break;
    case 'profile':      renderProfilePage(container, param || AppState.user?._id); break;
    case 'search':       renderSearchPage(container); break;
    case 'dashboard':    renderDashboardPage(container); break;
    default:             renderFeedPage(container);
  }
}

function navigateToProfile(userId) {
  navigateTo('profile', userId);
}

function viewPost(postId) {
  // Scroll to post card
  const el = document.getElementById('post-' + postId);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// ── Feed Page ─────────────────────────────────────────────────
async function renderFeedPage(container) {
  AppState.feedPage = 1;
  container.innerHTML = `
    <div style="max-width:680px;margin:0 auto;">
      <div class="page-header">
        <h1 class="page-title">Feed</h1>
      </div>
      ${buildCreatePostBox()}
      <div id="feedPosts"><div class="spinner"></div></div>
      <div id="feedLoadMore" style="text-align:center;padding:16px;display:none;">
        <button class="btn btn-outline" onclick="loadMoreFeed()">Load more</button>
      </div>
    </div>`;

  initCreatePost();
  await loadFeedPosts(false);
}

async function loadFeedPosts(append = false) {
  const container = document.getElementById('feedPosts');
  if (!append) showSpinner(container);
  try {
    const data = await api.posts.feed(AppState.feedPage);
    const posts = data.posts || [];

    if (!append) container.innerHTML = '';

    if (posts.length === 0 && !append) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">🌱</div>
          <h3>Your feed is empty</h3>
          <p>Follow people to see their posts here, or explore the community.</p>
          <button class="btn btn-primary mt-16" onclick="navigateTo('explore')">Explore</button>
        </div>`;
      return;
    }

    posts.forEach(post => {
      container.insertAdjacentHTML('beforeend', buildPostCard(post, AppState.user));
    });

    const loadMoreBtn = document.getElementById('feedLoadMore');
    if (loadMoreBtn) {
      loadMoreBtn.style.display = data.pagination?.pages > AppState.feedPage ? 'block' : 'none';
    }
  } catch (err) {
    container.innerHTML = `<div class="empty-state"><p>${err.message}</p></div>`;
  }
}

async function loadMoreFeed() {
  AppState.feedPage++;
  await loadFeedPosts(true);
}

// ── Explore Page ──────────────────────────────────────────────
async function renderExplorePage(container) {
  container.innerHTML = `
    <div style="max-width:780px;margin:0 auto;">
      <div class="page-header">
        <h1 class="page-title">Explore</h1>
      </div>
      <div id="explorePosts"><div class="spinner"></div></div>
    </div>`;

  try {
    const data = await api.posts.all(1);
    const posts = data.posts || [];
    const postsContainer = document.getElementById('explorePosts');

    if (posts.length === 0) {
      postsContainer.innerHTML = `<div class="empty-state"><div class="empty-state-icon">📭</div><h3>No posts yet</h3></div>`;
      return;
    }

    postsContainer.innerHTML = posts.map(p => buildPostCard(p, AppState.user)).join('');
  } catch (err) {
    Toast.error(err.message);
  }
}

// ── Search Page ───────────────────────────────────────────────
function renderSearchPage(container) {
  container.innerHTML = `
    <div style="max-width:680px;margin:0 auto;">
      <div class="page-header">
        <h1 class="page-title">Search</h1>
      </div>
      <div class="search-bar">
        ${Icons.search}
        <input type="text" id="searchInput" placeholder="Search users or posts…" autocomplete="off">
      </div>
      <div class="search-results-tabs">
        <button class="search-tab active" data-tab="users" onclick="switchSearchTab('users', this)">People</button>
        <button class="search-tab" data-tab="posts" onclick="switchSearchTab('posts', this)">Posts</button>
      </div>
      <div id="searchResults"></div>
    </div>`;

  const input = document.getElementById('searchInput');
  let debounce;
  input.addEventListener('input', () => {
    clearTimeout(debounce);
    debounce = setTimeout(() => {
      const q = input.value.trim();
      const tab = document.querySelector('.search-tab.active')?.dataset.tab || 'users';
      if (q.length >= 1) doSearch(q, tab);
      else document.getElementById('searchResults').innerHTML = '';
    }, 300);
  });
  input.focus();
}

let currentSearchTab = 'users';

function switchSearchTab(tab, btn) {
  currentSearchTab = tab;
  document.querySelectorAll('.search-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const q = document.getElementById('searchInput')?.value.trim();
  if (q) doSearch(q, tab);
}

async function doSearch(q, tab) {
  const container = document.getElementById('searchResults');
  showSpinner(container);
  try {
    if (tab === 'users') {
      const data = await api.users.search(q);
      renderUserResults(data.users || [], container);
    } else {
      const data = await api.posts.search(q);
      renderPostResults(data.posts || [], container);
    }
  } catch (err) {
    container.innerHTML = `<div class="empty-state"><p>${err.message}</p></div>`;
  }
}

function renderUserResults(users, container) {
  if (users.length === 0) {
    container.innerHTML = `<div class="empty-state"><div class="empty-state-icon">👤</div><h3>No users found</h3></div>`;
    return;
  }
  container.innerHTML = users.map(u => `
    <div class="user-result-card" style="cursor:pointer;" onclick="navigateToProfile('${u._id}')">
      <div style="width:48px;height:48px;border-radius:50%;overflow:hidden;flex-shrink:0;">
        ${avatarHTML(u, 48)}
      </div>
      <div class="user-result-info">
        <div class="user-result-name">${escapeHtml(u.username)}</div>
        <div class="user-result-bio">${escapeHtml(u.bio) || 'No bio yet.'}</div>
      </div>
      <button class="btn btn-outline btn-sm" onclick="event.stopPropagation();navigateToProfile('${u._id}')">View</button>
    </div>`).join('');
}

function renderPostResults(posts, container) {
  if (posts.length === 0) {
    container.innerHTML = `<div class="empty-state"><div class="empty-state-icon">📝</div><h3>No posts found</h3></div>`;
    return;
  }
  container.innerHTML = posts.map(p => buildPostCard(p, AppState.user)).join('');
}

// ── Notifications Page ────────────────────────────────────────
async function renderNotificationsPage(container) {
  container.innerHTML = `
    <div style="max-width:600px;margin:0 auto;">
      <div class="page-header">
        <h1 class="page-title">Notifications</h1>
        <button class="btn btn-ghost btn-sm" onclick="markAllNotificationsRead()">Mark all read</button>
      </div>
      <div id="notifList"><div class="spinner"></div></div>
    </div>`;

  try {
    const data = await api.notifications.all();
    renderNotifList(data.notifications || []);
    // Reset badge
    AppState.notifCount = 0;
    updateNotifBadge(0);
  } catch (err) {
    document.getElementById('notifList').innerHTML = `<div class="empty-state"><p>${err.message}</p></div>`;
  }
}

function renderNotifList(notifications) {
  const container = document.getElementById('notifList');
  if (!notifications.length) {
    container.innerHTML = `<div class="empty-state"><div class="empty-state-icon">🔔</div><h3>All caught up!</h3><p>No notifications yet.</p></div>`;
    return;
  }

  const typeIcons = { follow: '👤', like: '❤️', comment: '💬' };

  container.innerHTML = `<div class="card" style="overflow:visible;">
    ${notifications.map(n => `
    <div class="notif-item ${!n.read ? 'unread' : ''}" id="notif-${n._id}">
      <div style="position:relative;width:40px;height:40px;flex-shrink:0;">
        <div style="border-radius:50%;overflow:hidden;width:40px;height:40px;">
          ${avatarHTML(n.sender, 40)}
        </div>
        <div class="notif-icon-badge ${n.type}">${typeIcons[n.type]}</div>
      </div>
      <div class="notif-body">
        <div class="notif-message">${escapeHtml(n.message)}</div>
        <div class="notif-time">${timeAgo(n.createdAt)}</div>
      </div>
      ${!n.read ? '<div class="notif-unread-dot"></div>' : ''}
    </div>`).join('<div class="divider" style="margin:0;"></div>')}
  </div>`;
}

async function markAllNotificationsRead() {
  try {
    await api.notifications.markRead();
    document.querySelectorAll('.notif-item.unread').forEach(el => {
      el.classList.remove('unread');
      const dot = el.querySelector('.notif-unread-dot');
      if (dot) dot.remove();
    });
    updateNotifBadge(0);
    Toast.success('All notifications marked as read.');
  } catch (err) {
    Toast.error(err.message);
  }
}

// ── Profile Page ──────────────────────────────────────────────
async function renderProfilePage(container, userId) {
  showSpinner(container);
  try {
    const [profileData, postsData] = await Promise.all([
      api.users.profile(userId),
      api.posts.byUser(userId),
    ]);

    const user = profileData.user;
    const postCount = profileData.postCount || 0;
    const posts = postsData.posts || [];
    const isMe = userId === AppState.user?._id;
    const isFollowing = user.followers?.some(f => (f._id || f) === AppState.user?._id);

    container.innerHTML = `
      <div style="max-width:720px;margin:0 auto;">
        <div class="profile-header-card">
          <div class="profile-cover"><div class="profile-cover-pattern"></div></div>
          <div class="profile-info">
            <div class="profile-pic-wrap">
              <div style="width:96px;height:96px;border-radius:50%;overflow:hidden;border:4px solid var(--bg-surface);">
                ${avatarHTML(user, 96)}
              </div>
              ${isMe ? `
              <label class="profile-edit-pic" for="profilePicInput" title="Change photo">
                ${Icons.camera}
                <input type="file" id="profilePicInput" accept="image/*" style="display:none;" onchange="uploadProfilePic(this)">
              </label>` : ''}
            </div>
            <div class="profile-name">${escapeHtml(user.username)}</div>
            <div class="profile-handle">@${escapeHtml(user.username)}</div>
            <div class="profile-bio">${escapeHtml(user.bio) || '<span class="text-muted">No bio yet.</span>'}</div>
            <div class="profile-stats">
              <div class="stat-item">
                <span class="stat-number">${postCount}</span>
                <span class="stat-label">Posts</span>
              </div>
              <div class="stat-item" onclick="showFollowersList('${user._id}')">
                <span class="stat-number">${user.followers?.length || 0}</span>
                <span class="stat-label">Followers</span>
              </div>
              <div class="stat-item" onclick="showFollowingList('${user._id}')">
                <span class="stat-number">${user.following?.length || 0}</span>
                <span class="stat-label">Following</span>
              </div>
            </div>
            <div class="profile-actions">
              ${isMe
                ? `<button class="btn btn-outline" onclick="openEditProfileModal()">Edit Profile</button>
                   <button class="btn btn-ghost" onclick="navigateTo('dashboard')">Dashboard</button>`
                : `<button class="btn ${isFollowing ? 'btn-outline' : 'btn-primary'}" id="followBtn" onclick="toggleFollow('${user._id}', ${isFollowing})">
                     ${isFollowing ? 'Unfollow' : 'Follow'}
                   </button>`}
            </div>
          </div>
        </div>

        <!-- Posts Grid -->
        <div>
          <h3 style="font-size:16px;font-weight:700;margin-bottom:16px;">${isMe ? 'Your Posts' : 'Posts'}</h3>
          ${posts.length === 0
            ? `<div class="empty-state"><div class="empty-state-icon">📷</div><h3>No posts yet</h3></div>`
            : posts.map(p => buildPostCard(p, AppState.user)).join('')}
        </div>
      </div>`;

  } catch (err) {
    container.innerHTML = `<div class="empty-state"><p>${err.message}</p></div>`;
  }
}

// ── Dashboard Page ────────────────────────────────────────────
async function renderDashboardPage(container) {
  showSpinner(container);
  try {
    const [profileData, postsData] = await Promise.all([
      api.users.profile(AppState.user._id),
      api.posts.byUser(AppState.user._id),
    ]);

    const user = profileData.user;
    const posts = postsData.posts || [];
    const totalLikes = posts.reduce((acc, p) => acc + (p.likes?.length || 0), 0);

    container.innerHTML = `
      <div style="max-width:780px;margin:0 auto;">
        <div class="page-header">
          <h1 class="page-title">Dashboard</h1>
        </div>

        <div class="dashboard-grid">
          <div class="stat-card">
            <div class="stat-card-icon" style="background:rgba(245,166,35,0.12);color:var(--accent);">📝</div>
            <div class="stat-card-number">${profileData.postCount}</div>
            <div class="stat-card-label">Total Posts</div>
          </div>
          <div class="stat-card">
            <div class="stat-card-icon" style="background:rgba(224,82,82,0.12);color:var(--danger);">❤️</div>
            <div class="stat-card-number">${totalLikes}</div>
            <div class="stat-card-label">Likes Received</div>
          </div>
          <div class="stat-card">
            <div class="stat-card-icon" style="background:rgba(91,156,245,0.12);color:var(--info);">👥</div>
            <div class="stat-card-number">${user.followers?.length || 0}</div>
            <div class="stat-card-label">Followers</div>
          </div>
          <div class="stat-card">
            <div class="stat-card-icon" style="background:rgba(76,175,125,0.12);color:var(--success);">➕</div>
            <div class="stat-card-number">${user.following?.length || 0}</div>
            <div class="stat-card-label">Following</div>
          </div>
        </div>

        <div class="card" style="padding:24px;margin-bottom:24px;">
          <div class="widget-title">Recent Activity</div>
          ${posts.length === 0
            ? '<div class="text-muted text-sm">No posts yet. Create your first post!</div>'
            : posts.slice(0, 5).map(p => `
            <div style="display:flex;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--border);">
              ${p.image
                ? `<img src="http://localhost:5000${p.image}" style="width:48px;height:48px;object-fit:cover;border-radius:var(--radius-sm);">`
                : `<div style="width:48px;height:48px;background:var(--bg-elevated);border-radius:var(--radius-sm);display:flex;align-items:center;justify-content:center;font-size:20px;">📝</div>`}
              <div style="flex:1;min-width:0;">
                <div style="font-size:13px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(p.caption) || 'No caption'}</div>
                <div class="text-muted text-sm">${timeAgo(p.createdAt)}</div>
              </div>
              <div style="display:flex;gap:12px;font-size:12px;color:var(--text-muted);">
                <span>❤️ ${p.likes?.length || 0}</span>
                <span>💬 ${p.comments?.length || 0}</span>
              </div>
            </div>`).join('')}
        </div>
      </div>`;
  } catch (err) {
    container.innerHTML = `<div class="empty-state"><p>${err.message}</p></div>`;
  }
}

// ── Create Post ───────────────────────────────────────────────
function buildCreatePostBox() {
  return `
  <div class="create-post-card" id="createPostCard">
    <div class="create-post-top">
      <div style="width:42px;height:42px;border-radius:50%;overflow:hidden;flex-shrink:0;">
        ${avatarHTML(AppState.user, 42)}
      </div>
      <input type="text" class="create-input" id="captionInput" placeholder="What's on your mind?" onfocus="expandCreatePost()">
    </div>

    <div class="create-post-expand" id="createPostExpand">
      <div id="imagePreviewWrap"></div>
    </div>

    <div class="create-post-actions">
      <button class="create-action-btn" onclick="document.getElementById('postImageInput').click()">
        ${Icons.image} Photo
      </button>
      <input type="file" id="postImageInput" accept="image/*" style="display:none;" onchange="previewPostImage(this)">
      <div style="margin-left:auto;">
        <button class="btn btn-primary btn-sm" onclick="submitPost()" id="submitPostBtn">
          <span class="btn-text">Publish</span>
        </button>
      </div>
    </div>
  </div>`;
}

function expandCreatePost() {
  document.getElementById('createPostExpand').classList.add('show');
}

function initCreatePost() {
  // handled inline
}

function previewPostImage(input) {
  const file = input.files[0];
  if (!file) return;
  expandCreatePost();
  const reader = new FileReader();
  reader.onload = (e) => {
    document.getElementById('imagePreviewWrap').innerHTML = `
      <div class="image-preview-wrap">
        <img src="${e.target.result}" class="image-preview">
        <button class="remove-image" onclick="removePostImage()">×</button>
      </div>`;
  };
  reader.readAsDataURL(file);
}

function removePostImage() {
  document.getElementById('postImageInput').value = '';
  document.getElementById('imagePreviewWrap').innerHTML = '';
}

async function submitPost() {
  const caption = document.getElementById('captionInput').value.trim();
  const fileInput = document.getElementById('postImageInput');
  const btn = document.getElementById('submitPostBtn');

  if (!caption && !fileInput.files[0]) {
    Toast.error('Please add a caption or image.');
    return;
  }

  const fd = new FormData();
  if (caption) fd.append('caption', caption);
  if (fileInput.files[0]) fd.append('image', fileInput.files[0]);

  setButtonLoading(btn, true);
  try {
    const data = await api.posts.create(fd);
    Toast.success('Post published! 🎉');

    // Reset form
    document.getElementById('captionInput').value = '';
    removePostImage();
    document.getElementById('createPostExpand').classList.remove('show');

    // Prepend new post to feed
    const feedContainer = document.getElementById('feedPosts');
    if (feedContainer) {
      feedContainer.insertAdjacentHTML('afterbegin', buildPostCard(data.post, AppState.user));
    }
  } catch (err) {
    Toast.error(err.message);
  } finally {
    setButtonLoading(btn, false);
  }
}

// ── Likes ─────────────────────────────────────────────────────
async function toggleLike(postId, btn, isLiked) {
  try {
    let data;
    if (isLiked) {
      data = await api.posts.unlike(postId);
    } else {
      data = await api.posts.like(postId);
    }

    const newLiked = !isLiked;
    btn.classList.toggle('liked', newLiked);
    btn.querySelector('.like-count').textContent = data.likesCount;
    btn.innerHTML = (newLiked ? Icons.heartFill : Icons.heart) +
      `<span class="like-count">${data.likesCount}</span>`;
    btn.setAttribute('onclick', `toggleLike('${postId}', this, ${newLiked})`);
  } catch (err) {
    Toast.error(err.message);
  }
}

// ── Comments ──────────────────────────────────────────────────
function focusCommentInput(postId) {
  const input = document.getElementById(`comment-input-${postId}`);
  if (input) input.focus();
}

async function submitComment(postId, inputEl) {
  const text = inputEl.value.trim();
  if (!text) return;

  try {
    const data = await api.comments.add(postId, text);
    inputEl.value = '';

    const commentsContainer = document.getElementById(`comments-${postId}`);
    if (commentsContainer) {
      commentsContainer.insertAdjacentHTML('beforeend', buildCommentItem({ ...data.comment, post: postId }, AppState.user));
    }

    // Update comment count
    const postCard = document.getElementById(`post-${postId}`);
    if (postCard) {
      const countEl = postCard.querySelector('.action-btn:nth-child(2) span');
      if (countEl) countEl.textContent = parseInt(countEl.textContent || 0) + 1;
    }
  } catch (err) {
    Toast.error(err.message);
  }
}

async function deleteComment(commentId, postId, btn) {
  try {
    await api.comments.delete(commentId);
    const commentEl = document.getElementById(`comment-${commentId}`);
    if (commentEl) commentEl.remove();

    // Update comment count
    const postCard = document.getElementById(`post-${postId}`);
    if (postCard) {
      const countEl = postCard.querySelector('.action-btn:nth-child(2) span');
      if (countEl) countEl.textContent = Math.max(0, parseInt(countEl.textContent || 0) - 1);
    }
    Toast.success('Comment deleted.');
  } catch (err) {
    Toast.error(err.message);
  }
}

// ── Edit/Delete Post ──────────────────────────────────────────
function openEditPostModal(postId, caption) {
  const modal = document.getElementById('editPostModal');
  const textarea = document.getElementById('editCaption');
  const saveBtn = document.getElementById('savePostBtn');

  if (!modal) return;
  textarea.value = caption;
  modal.classList.add('show');

  saveBtn.onclick = async () => {
    const newCaption = textarea.value.trim();
    setButtonLoading(saveBtn, true);
    try {
      const fd = new FormData();
      fd.append('caption', newCaption);
      await api.posts.update(postId, fd);

      // Update post in DOM
      const captionEl = document.querySelector(`#post-${postId} .post-caption`);
      if (captionEl) {
        const strong = captionEl.querySelector('strong');
        captionEl.innerHTML = (strong ? strong.outerHTML + ' ' : '') + escapeHtml(newCaption);
      }

      closeModal('editPostModal');
      Toast.success('Post updated!');
    } catch (err) {
      Toast.error(err.message);
    } finally {
      setButtonLoading(saveBtn, false);
    }
  };
}

async function deletePost(postId, btn) {
  if (!confirm('Delete this post? This cannot be undone.')) return;
  try {
    await api.posts.delete(postId);
    const card = document.getElementById(`post-${postId}`);
    if (card) card.remove();
    Toast.success('Post deleted.');
  } catch (err) {
    Toast.error(err.message);
  }
}

// ── Follow / Unfollow ─────────────────────────────────────────
async function toggleFollow(userId, isFollowing) {
  const btn = document.getElementById('followBtn');
  if (btn) setButtonLoading(btn, true);
  try {
    if (isFollowing) {
      await api.users.unfollow(userId);
      Toast.success('Unfollowed.');
    } else {
      await api.users.follow(userId);
      Toast.success('Now following!');
    }
    // Reload profile
    renderProfilePage(document.getElementById('pageContainer'), userId);
  } catch (err) {
    Toast.error(err.message);
    if (btn) setButtonLoading(btn, false);
  }
}

// ── Edit Profile Modal ────────────────────────────────────────
function openEditProfileModal() {
  const modal = document.getElementById('editProfileModal');
  if (!modal) return;

  document.getElementById('editUsername').value = AppState.user.username || '';
  document.getElementById('editBio').value = AppState.user.bio || '';
  modal.classList.add('show');

  document.getElementById('saveProfileBtn').onclick = async () => {
    const username = document.getElementById('editUsername').value.trim();
    const bio      = document.getElementById('editBio').value.trim();
    const btn      = document.getElementById('saveProfileBtn');

    const fd = new FormData();
    if (username) fd.append('username', username);
    fd.append('bio', bio);

    setButtonLoading(btn, true);
    try {
      const data = await api.users.update(fd);
      AppState.setUser(data.user);
      renderSidebar();
      closeModal('editProfileModal');
      Toast.success('Profile updated!');
      renderProfilePage(document.getElementById('pageContainer'), AppState.user._id);
    } catch (err) {
      Toast.error(err.message);
    } finally {
      setButtonLoading(btn, false);
    }
  };
}

async function uploadProfilePic(input) {
  const file = input.files[0];
  if (!file) return;
  const fd = new FormData();
  fd.append('profilePicture', file);
  try {
    const data = await api.users.update(fd);
    AppState.setUser(data.user);
    renderSidebar();
    Toast.success('Profile picture updated!');
    renderProfilePage(document.getElementById('pageContainer'), AppState.user._id);
  } catch (err) {
    Toast.error(err.message);
  }
}

// ── Followers/Following List ──────────────────────────────────
async function showFollowersList(userId) {
  openUsersListModal('Followers', async () => {
    const data = await api.users.followers(userId);
    return data.followers;
  });
}

async function showFollowingList(userId) {
  openUsersListModal('Following', async () => {
    const data = await api.users.following(userId);
    return data.following;
  });
}

async function openUsersListModal(title, fetchFn) {
  const modal = document.getElementById('usersListModal');
  const modalTitle = document.getElementById('usersListTitle');
  const modalBody = document.getElementById('usersListBody');

  if (!modal) return;
  modalTitle.textContent = title;
  modalBody.innerHTML = '<div class="spinner"></div>';
  modal.classList.add('show');

  try {
    const users = await fetchFn();
    if (!users.length) {
      modalBody.innerHTML = '<div class="empty-state" style="padding:30px;"><p>No users yet.</p></div>';
      return;
    }
    modalBody.innerHTML = users.map(u => `
      <div class="user-result-card" style="cursor:pointer;margin-bottom:8px;" onclick="closeModal('usersListModal');navigateToProfile('${u._id}')">
        <div style="width:40px;height:40px;border-radius:50%;overflow:hidden;">
          ${avatarHTML(u, 40)}
        </div>
        <div class="user-result-info">
          <div class="user-result-name">${escapeHtml(u.username)}</div>
          <div class="user-result-bio">${escapeHtml(u.bio) || ''}</div>
        </div>
      </div>`).join('');
  } catch (err) {
    modalBody.innerHTML = `<div class="empty-state"><p>${err.message}</p></div>`;
  }
}

// ── Modal ─────────────────────────────────────────────────────
function closeModal(id) {
  document.getElementById(id)?.classList.remove('show');
}

// Close modal on overlay click
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('show');
  }
});

// ── Notification polling ──────────────────────────────────────
async function pollNotifications() {
  const updateCount = async () => {
    try {
      const data = await api.notifications.unreadCount();
      const count = data.count || 0;
      AppState.notifCount = count;
      updateNotifBadge(count);
    } catch (e) {}
  };
  await updateCount();
  setInterval(updateCount, 30000); // Poll every 30s
}

function updateNotifBadge(count) {
  const badge = document.getElementById('notifBadge');
  if (!badge) return;
  if (count > 0) {
    badge.textContent = count > 99 ? '99+' : count;
    badge.style.display = 'inline-block';
  } else {
    badge.style.display = 'none';
  }
}
