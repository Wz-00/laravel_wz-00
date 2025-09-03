// set CSRF token for axios if you call same-origin web routes that need it (optional)
axios.defaults.headers.common['X-CSRF-TOKEN'] = document.querySelector('meta[name="csrf-token"]').getAttribute('content');

async function submitLogin(e) {
e.preventDefault();
const username = document.getElementById('username').value;
const password = document.getElementById('password').value;
const remember = document.getElementById('remember').checked;

try {
    const res = await axios.post('/login', { username, password, remember });

    // sukses
    if (res.data && res.data.status) {
    const token = res.data.token;
    const role = res.data.role; // 'admin' or 'user'
    const user = res.data.user || {};

    // simpan token (pilih salah satu: localStorage atau cookie httpOnly)
    // NOTE: localStorage mudah tapi kurang aman; idealnya gunakan httpOnly cookie
    localStorage.setItem('jwt_token', token);
    localStorage.setItem('jwt_user', JSON.stringify(user));

    // set default header axios untuk request berikutnya
    axios.defaults.headers.common['Authorization'] = 'Bearer ' + token;

    // sweetalert success (opsional)
    await Swal.fire({
        icon: 'success',
        title: 'Login berhasil',
        text: 'Mengalihkan...',
        timer: 1000,
        showConfirmButton: false
    });

    // redirect berdasarkan role
    if (role === 'admin') {
        window.location.href = '/dashboard';
    } else {
        window.location.href = '/home';
    }
    } else {
    // fallback jika API mengembalikan success=false
    Swal.fire('Login gagal', res.data.message || 'Terjadi kesalahan', 'error');
    }

} catch (err) {
    // tampilkan pesan error dengan SweetAlert2
    let msg = 'Server error';
    if (err.response && err.response.data) {
    // biasanya JSON error dari backend
    msg = err.response.data.message || JSON.stringify(err.response.data);
    } else if (err.message) {
    msg = err.message;
    }
    Swal.fire('Login gagal', msg, 'error');
}

return false;
}