// public/assets/js/pasien.js
// Pastikan jquery & datatables sudah dimuat sebelum file ini.
// axios & Swal juga harus sudah dimuat (kamu sudah menambahkan sebelumnya).

function getAuthToken() {
  return localStorage.getItem('jwt_token');
}
const token = getAuthToken();
if (token) {
  axios.defaults.headers.common['Authorization'] = 'Bearer ' + token;
}
const csrfMeta = document.querySelector('meta[name="csrf-token"]');
if (csrfMeta) axios.defaults.headers.common['X-CSRF-TOKEN'] = csrfMeta.getAttribute('content');

// DOM refs
const patientsBody = document.getElementById('patientsBody');
const loadingEl = document.getElementById('loading');
const btnAddPatient = document.getElementById('btnAddPatient');
const patientModal = document.getElementById('patientModal');
const patientForm = document.getElementById('patientForm');
const formErrors = document.getElementById('formErrors');
const idRsSelect = document.getElementById('id_rs');
let editingId = null; // null => create, number => update

// DataTable instance
let dt = null;

function openPatientModal() {
  patientModal.style.display = 'block';
  patientModal.classList.add('show');
}
function closePatientModal() {
  patientModal.style.display = 'none';
  patientModal.classList.remove('show');
  patientForm.reset();
  formErrors.style.display = 'none';
  editingId = null;
  setModalMode('create');
}
function setModalMode(mode) {
  const titleEl = document.getElementById('patientModalTitle');
  const btnSave = document.getElementById('btnSavePatient');
  if (mode === 'edit') {
    titleEl.innerText = 'Edit Pasien';
    btnSave.innerText = 'Perbarui';
  } else {
    titleEl.innerText = 'Tambah Pasien';
    btnSave.innerText = 'Simpan';
  }
}

// load hospitals list
async function loadHospitals() {
  try {
    const res = await axios.get('/api/hospitals');
    const payload = res && res.data ? (res.data.data ?? res.data) : [];
    return Array.isArray(payload) ? payload : [];
  } catch (err) {
    console.warn('loadHospitals(): tidak tersedia', err);
    return [];
  }
}

// prepare modal for create
btnAddPatient.addEventListener('click', async () => {
  editingId = null;
  idRsSelect.innerHTML = '<option value="">-- Pilih Rumah Sakit --</option>';
  const hospitals = await loadHospitals();
  hospitals.forEach(h => {
    const opt = document.createElement('option');
    opt.value = h.id;
    opt.textContent = h.nama_rs ?? h.name ?? `RS ${h.id}`;
    idRsSelect.appendChild(opt);
  });
  setModalMode('create');
  openPatientModal();
});

// fetch single pasien (optional endpoint /api/pasien/{id})
async function fetchPatient(id) {
  try {
    const res = await axios.get(`/api/pasien/${id}`);
    return res.data && (res.data.data ?? res.data);
  } catch (err) {
    return null;
  }
}

// edit flow
async function editPatient(id) {
  try {
    loadingEl.style.display = 'block';

    // try server show endpoint first, fallback to fetch all
    let patient = await fetchPatient(id);
    if (!patient) {
      const res2 = await axios.get('/api/pasien?all=true');
      const payload = res2.data && res2.data.data ? res2.data.data : res2.data;
      const arr = Array.isArray(payload) ? payload : [];
      patient = arr.find(p => Number(p.id) === Number(id)) || null;
    }

    if (!patient) {
      Swal.fire('Error', 'Data pasien tidak ditemukan untuk di-edit', 'error');
      return;
    }

    // populate hospitals select (so current option exists)
    idRsSelect.innerHTML = '<option value="">-- Pilih Rumah Sakit --</option>';
    const hospitals = await loadHospitals();
    hospitals.forEach(h => {
      const opt = document.createElement('option');
      opt.value = h.id;
      opt.textContent = h.nama_rs ?? h.name ?? `RS ${h.id}`;
      idRsSelect.appendChild(opt);
    });

    document.getElementById('nama_pasien').value = patient.nama_pasien ?? '';
    document.getElementById('alamat').value = patient.alamat ?? '';
    document.getElementById('no_telepon').value = patient.no_telepon ?? '';
    const currentIdRs = (patient.id_rs ?? (patient.hospital?.id ?? '')) || '';
    document.getElementById('id_rs').value = currentIdRs;

    editingId = id;
    setModalMode('edit');
    openPatientModal();
  } catch (err) {
    console.error('editPatient error:', err);
    Swal.fire('Error', 'Gagal memuat data pasien untuk edit', 'error');
  } finally {
    loadingEl.style.display = 'none';
  }
}

// delete flow
async function deletePatient(id) {
  const confirm = await Swal.fire({
    title: 'Konfirmasi',
    text: 'Yakin ingin menghapus pasien ini? Tindakan tidak dapat dibatalkan.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Ya, hapus',
    cancelButtonText: 'Batal'
  });

  if (!confirm.isConfirmed) return;

  try {
    loadingEl.style.display = 'block';
    const res = await axios.delete(`/api/pasien/${id}`);
    if (res.data && res.data.status) {
      Swal.fire({ icon: 'success', title: 'Terhapus', text: res.data.message || 'Pasien dihapus', timer: 1200, showConfirmButton: false });
      await loadPatients();
    } else {
      Swal.fire('Gagal', res.data?.message || 'Gagal menghapus pasien', 'error');
    }
  } catch (err) {
    console.error('deletePatient error:', err);
    const msg = err.response?.data?.message ?? (err.message || 'Network error');
    Swal.fire('Error', msg, 'error');
  } finally {
    loadingEl.style.display = 'none';
  }
}

// init DataTable (call once)
function initDataTable() {
  if (!window.jQuery || !$.fn.dataTable) {
    console.warn('DataTables tidak tersedia. Pastikan jQuery & DataTables diload.');
    return;
  }

  // destroy existing if present
  if (dt) {
    dt.destroy();
    // remove old tbody content (DataTables may leave artifacts)
    $('#patientsTable tbody').empty();
  }

  dt = $('#patientsTable').DataTable({
    // default options; tweak sesuai kebutuhan
    columns: [
      { title: 'ID' },
      { title: 'Nama Pasien' },
      { title: 'Alamat' },
      { title: 'No Telepon' },
      { title: 'Nama RS' },
      { title: 'Aksi', orderable: false, searchable: false, width: '140px' }
    ],
    pageLength: 10,
    lengthMenu: [5,10,25,50],
    responsive: true,
    // bootstrap styling already applied by datatables-bs5 css/js
    language: {
      search: "_INPUT_",
      searchPlaceholder: "Cari...",
      lengthMenu: "Tampilkan _MENU_",
      paginate: {
        previous: "Sebelumnya",
        next: "Selanjutnya"
      },
      emptyTable: "Tidak ada data"
    }
  });
}

// load patients and put into datatable
async function loadPatients() {
  try {
    loadingEl.style.display = 'block';

    // init datatable if not
    if (!dt) initDataTable();

    const res = await axios.get('/api/pasien');
    const payload = res.data && res.data.data ? res.data.data : res.data;
    let rows = [];
    if (Array.isArray(payload)) rows = payload;
    else if (payload && payload.data && Array.isArray(payload.data)) rows = payload.data;
    else rows = [];

    // transform rows to arrays for DataTables
    const rowsData = rows.map(p => {
      const id = p.id ?? '';
      const nama_rs = p.nama_rs ?? (p.hospital?.nama_rs ?? '');
      // action buttons with data-id attrs (no inline onclick)
      const actions = `
        <div class="d-flex gap-1">
          <button class="btn btn-sm btn-outline-primary btn-edit" data-id="${escapeAttr(id)}" title="Edit">Edit</button>
          <button class="btn btn-sm btn-outline-danger btn-delete" data-id="${escapeAttr(id)}" title="Hapus">Hapus</button>
        </div>`;
      return [
        id,
        p.nama_pasien ?? '',
        p.alamat ?? '',
        p.no_telepon ?? '',
        nama_rs,
        actions
      ];
    });

    // reload data into datatable
    if (dt) {
      dt.clear();
      if (rowsData.length) dt.rows.add(rowsData);
      dt.draw();
    } else {
      // fallback: just inject into tbody (shouldn't happen if dt init ok)
      const html = rows.map(p => `
        <tr>
          <td>${escapeHtml(p.id)}</td>
          <td>${escapeHtml(p.nama_pasien)}</td>
          <td>${escapeHtml(p.alamat)}</td>
          <td>${escapeHtml(p.no_telepon)}</td>
          <td>${escapeHtml(p.nama_rs ?? (p.hospital?.nama_rs ?? ''))}</td>
          <td>
            <button class="btn btn-sm btn-outline-primary btn-edit" data-id="${escapeAttr(p.id)}">Edit</button>
            <button class="btn btn-sm btn-outline-danger btn-delete" data-id="${escapeAttr(p.id)}">Hapus</button>
          </td>
        </tr>`).join('');
      patientsBody.innerHTML = html;
    }

  } catch (err) {
    console.error('loadPatients error:', err);
    if (err.response) {
      if (err.response.status === 401) {
        Swal.fire('Sesi habis', 'Silakan login kembali', 'warning').then(() => {
          localStorage.removeItem('jwt_token');
          window.location.href = '/login';
        });
      } else if (err.response.status === 404) {
        Swal.fire('Error', 'Endpoint /api/pasien tidak ditemukan (404). Periksa route Anda.', 'error');
      } else {
        const serverMsg = err.response.data?.message ?? JSON.stringify(err.response.data);
        Swal.fire('Gagal memuat daftar pasien', serverMsg, 'error');
      }
    } else {
      Swal.fire('Gagal memuat daftar pasien', err.message || 'Network error', 'error');
    }
  } finally {
    loadingEl.style.display = 'none';
  }
}

// submit handler (create / update)
async function submitCreatePatient(e) {
  e.preventDefault();

  const nama_pasien = document.getElementById('nama_pasien').value.trim();
  const alamat = document.getElementById('alamat').value.trim();
  const no_telepon = document.getElementById('no_telepon').value.trim();
  const id_rs = document.getElementById('id_rs').value;

  if (!nama_pasien || !alamat || !no_telepon || !id_rs) {
    formErrors.style.display = 'block';
    formErrors.innerText = 'Semua field wajib diisi.';
    return false;
  }
  formErrors.style.display = 'none';

  try {
    const btnSave = document.getElementById('btnSavePatient');
    btnSave.disabled = true;
    btnSave.innerText = editingId ? 'Memperbarui...' : 'Menyimpan...';

    const payload = { nama_pasien, alamat, no_telepon, id_rs };

    let res;
    if (editingId) {
      res = await axios.put(`/api/pasien/${editingId}`, payload);
    } else {
      res = await axios.post('/api/pasien', payload);
    }

    if (res.data && res.data.status) {
      await Swal.fire({ icon:'success', title: editingId ? 'Berhasil diperbarui' : 'Berhasil', text: res.data.message || (editingId ? 'Pasien diperbarui' : 'Pasien dibuat'), timer:1200, showConfirmButton:false });
      closePatientModal();
      await loadPatients();
    } else {
      Swal.fire('Gagal', res.data.message || 'Terjadi kesalahan', 'error');
    }
  } catch (err) {
    console.error(err);
    if (err.response) {
      if (err.response.status === 422 && err.response.data && err.response.data.errors) {
        const errors = err.response.data.errors;
        const messages = [];
        for (const k in errors) if (errors.hasOwnProperty(k)) messages.push(...errors[k]);
        Swal.fire('Validasi gagal', messages.join('\n'), 'error');
      } else if (err.response.data && err.response.data.message) {
        Swal.fire('Error', err.response.data.message, 'error');
      } else {
        Swal.fire('Error', 'Gagal menyimpan pasien', 'error');
      }
    } else {
      Swal.fire('Error', err.message || 'Network error', 'error');
    }
  } finally {
    const btnSave = document.getElementById('btnSavePatient');
    btnSave.disabled = false;
    btnSave.innerText = editingId ? 'Perbarui' : 'Simpan';
    editingId = null;
    setModalMode('create');
  }

  return false;
}

// Utilities
function escapeHtml(unsafe) {
  if (unsafe === null || unsafe === undefined) return '';
  return String(unsafe).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;");
}
function escapeAttr(v) {
  // basic numeric / string escaper for attributes
  if (v === null || v === undefined) return '';
  return String(v).replace(/"/g,'&quot;').replace(/'/g,'&#039;');
}

// Event delegation for edit/delete buttons (works with DataTables rendered rows)
document.addEventListener('click', function (e) {
  const editBtn = e.target.closest('.btn-edit');
  if (editBtn) {
    const id = editBtn.getAttribute('data-id');
    if (id) editPatient(id);
    return;
  }
  const delBtn = e.target.closest('.btn-delete');
  if (delBtn) {
    const id = delBtn.getAttribute('data-id');
    if (id) deletePatient(id);
    return;
  }
});

// Init on DOM ready
document.addEventListener('DOMContentLoaded', async () => {
  // ensure the form uses our handler
  if (patientForm) patientForm.onsubmit = submitCreatePatient;

  // init datatable & load data
  initDataTable();
  await loadPatients();
});

// expose functions globally for debugging / fallback if needed
window.editPatient = editPatient;
window.deletePatient = deletePatient;
