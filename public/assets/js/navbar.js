// public/assets/js/navbar.js
(function () {
  // elemen navbar (pastikan id ada di partials.navbar)
  const btnLogin = document.getElementById('btn-login');
  const btnLogout = document.getElementById('btn-logout');
  const navAuthArea = document.getElementById('nav-auth-area');

  function setLoggedOutUI() {
    if (btnLogin) btnLogin.style.display = '';
    if (btnLogout) btnLogout.style.display = 'none';
    // optionally remove username label if you add one
  }

  function setLoggedInUI(username) {
    if (btnLogin) btnLogin.style.display = 'none';
    if (btnLogout) btnLogout.style.display = '';
    // optionally show username
    // e.g. append text node if you want: username
  }

  function getToken() {
    try { return localStorage.getItem('jwt_token'); } catch(e){ return null; }
  }

  // decode jwt payload (no signature verification) — safe for UI checks only
  function decodePayload(token) {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return null;
      const payload = JSON.parse(atob(parts[1].replace(/-/g,'+').replace(/_/g,'/')));
      return payload;
    } catch (e) {
      return null;
    }
  }

  function isExpired(payload) {
    if (!payload || !payload.exp) return true;
    const now = Math.floor(Date.now() / 1000);
    return payload.exp <= now;
  }

  async function clientLogout(shouldCallServer = true) {
    const token = getToken();
    if (shouldCallServer && token) {
      try {
        // call backend to blacklist token (optional)
        await axios.post('/api/auth/logout');
      } catch (e) {
        // ignore server error, still clear client state
        console.warn('Logout server error (ignored):', e);
      }
    }

    // clear client state
    try {
      localStorage.removeItem('jwt_token');
      delete axios.defaults.headers.common['Authorization'];
    } catch (e) { console.warn('clear token failed', e); }

    setLoggedOutUI();
    // redirect to login page (optional)
    window.location.href = '/login';
  }

  // init
  (function init() {
    const token = getToken();
    if (!token) {
      setLoggedOutUI();
      return;
    }

    const payload = decodePayload(token);
    if (!payload || isExpired(payload)) {
      // token expired: remove & show login
      localStorage.removeItem('jwt_token');
      setLoggedOutUI();
      return;
    }

    // token seems valid client-side: set UI
    setLoggedInUI(payload.username ?? payload.email ?? 'User');

    // ensure axios header exists (main.js already sets it, but double-check)
    if (!axios.defaults.headers.common['Authorization']) {
      axios.defaults.headers.common['Authorization'] = 'Bearer ' + token;
    }
  })();

  // attach logout handler
  if (btnLogout) {
    btnLogout.addEventListener('click', function (e) {
      e.preventDefault();
      Swal.fire({
        title: 'Logout',
        text: 'Anda yakin ingin logout?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Ya, logout',
        cancelButtonText: 'Batal'
      }).then(res => {
        if (res.isConfirmed) clientLogout(true);
      });
    });
  }

  // optional: btn-login already links to /login — you can leave it as <a href="/login">
})();
