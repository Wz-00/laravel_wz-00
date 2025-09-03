
// set default axios header dari localStorage token (jika ada)
(function(){
try {
    const token = localStorage.getItem('jwt_token');
    if (token) {
    axios.defaults.headers.common['Authorization'] = 'Bearer ' + token;
    }
    const csrf = document.querySelector('meta[name="csrf-token"]');
    if (csrf) axios.defaults.headers.common['X-CSRF-TOKEN'] = csrf.getAttribute('content');
} catch(e) {
    console.warn('Gagal set axios defaults', e);
}
})();
