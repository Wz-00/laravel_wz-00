// public/assets/js/login.js
// pastikan axios & Swal sudah dimuat sebelum file ini

async function submitLogin(e) {
  e.preventDefault();

  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;
  const remember = document.getElementById('remember').checked;

  try {
    const res = await axios.post('/login', { username, password, remember });

    if (res.data && res.data.status) {
      const token = res.data.token;
      const role = res.data.role;
      const user = res.data.user || {};

      // Simpan token & info user
      localStorage.setItem('jwt_token', token);
      localStorage.setItem('jwt_user', JSON.stringify(user));

      // set header axios untuk request berikutnya
      axios.defaults.headers.common['Authorization'] = 'Bearer ' + token;

      await Swal.fire({ icon: 'success', title: 'Login berhasil', text: 'Mengalihkan...', timer: 900, showConfirmButton: false });

      if (role === 'admin') {
        window.location.href = '/dashboard';
      } else {
        window.location.href = '/home';
      }
    } else {
      Swal.fire('Login gagal', res.data.message || 'Terjadi kesalahan', 'error');
    }
  } catch (err) {
    let msg = 'Server error';
    if (err.response && err.response.data) {
      msg = err.response.data.message || JSON.stringify(err.response.data);
    } else if (err.message) {
      msg = err.message;
    }
    Swal.fire('Login gagal', msg, 'error');
  }

  return false;
}
