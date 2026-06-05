// ============================================================
//  API — Centralized fetch wrapper
// ============================================================

const API_BASE = 'http://localhost:5000/api';

const api = {
  // Core fetch wrapper
  async request(endpoint, options = {}) {
    const token = localStorage.getItem('token');
    const headers = { 'Content-Type': 'application/json', ...options.headers };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    // Remove Content-Type for FormData (browser sets it with boundary)
    if (options.body instanceof FormData) delete headers['Content-Type'];

    try {
      const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Something went wrong');
      return data;
    } catch (err) {
      throw err;
    }
  },

  get:    (ep, opts)  => api.request(ep, { method: 'GET', ...opts }),
  post:   (ep, body)  => api.request(ep, { method: 'POST',   body: body instanceof FormData ? body : JSON.stringify(body) }),
  put:    (ep, body)  => api.request(ep, { method: 'PUT',    body: body instanceof FormData ? body : JSON.stringify(body) }),
  delete: (ep)        => api.request(ep, { method: 'DELETE' }),

  // Auth
  auth: {
    register: (data) => api.post('/auth/register', data),
    login:    (data) => api.post('/auth/login', data),
    me:       ()     => api.get('/auth/me'),
  },

  // Users
  users: {
    profile:   (id)  => api.get(`/users/profile/${id}`),
    update:    (fd)  => api.put('/users/profile', fd),
    follow:    (id)  => api.post(`/users/follow/${id}`),
    unfollow:  (id)  => api.post(`/users/unfollow/${id}`),
    search:    (q)   => api.get(`/users/search?q=${encodeURIComponent(q)}`),
    followers: (id)  => api.get(`/users/${id}/followers`),
    following: (id)  => api.get(`/users/${id}/following`),
  },

  // Posts
  posts: {
    create:      (fd)     => api.post('/posts', fd),
    all:         (page=1) => api.get(`/posts?page=${page}`),
    feed:        (page=1) => api.get(`/posts/feed?page=${page}`),
    single:      (id)     => api.get(`/posts/${id}`),
    update:      (id, fd) => api.put(`/posts/${id}`, fd),
    delete:      (id)     => api.delete(`/posts/${id}`),
    like:        (id)     => api.post(`/posts/like/${id}`),
    unlike:      (id)     => api.post(`/posts/unlike/${id}`),
    search:      (q)      => api.get(`/posts/search?q=${encodeURIComponent(q)}`),
    byUser:      (uid)    => api.get(`/posts/user/${uid}`),
  },

  // Comments
  comments: {
    add:    (postId, text) => api.post(`/comments/${postId}`, { text }),
    delete: (id)           => api.delete(`/comments/${id}`),
  },

  // Notifications
  notifications: {
    all:         () => api.get('/notifications'),
    markRead:    () => api.put('/notifications/read'),
    unreadCount: () => api.get('/notifications/unread-count'),
  },
};
