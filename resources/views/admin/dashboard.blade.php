@extends('layouts.main')
@section('body')
<link rel="stylesheet" href="assets/css/home.css">
<div class="container">
    <div class="content">
        <div class="card">
            <div class="row mb-4" style="width: 100%">
                <div class="col-6">
                    <h3>Daftar Pasien</h3>
                </div>
                <div class="col-6 text-end">
                    <button class="btn btn-primary" id="btnAddPatient">Tambah Pasien</button>
                </div>
                
            </div>

            <div id="loading" style="display:none">Loading...</div>

            <table class="table table-striped" id="patientsTable">
                <thead>
                <tr>
                    <th>ID</th>
                    <th>Nama Pasien</th>
                    <th>Alamat</th>
                    <th>No Telepon</th>
                    <th>Nama RS</th>
                    <th>Aksi</th>
                </tr>
                </thead>
                <tbody id="patientsBody">
                <!-- rows will be injected -->
                </tbody>
            </table>

            <!-- Modal Create Patient -->
            <div class="modal" tabindex="-1" id="patientModal">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <form id="patientForm" onsubmit="return submitCreatePatient(event)">
                        <div class="modal-header">
                            <h5 class="modal-title" id="patientModalTitle">Tambah Pasien</h5>
                            <button type="button" class="btn-close" onclick="closePatientModal()"></button>
                        </div>
                        <div class="modal-body">
                            <div class="mb-3">
                            <label for="nama_pasien" class="form-label">Nama Pasien</label>
                            <input type="text" id="nama_pasien" name="nama_pasien" class="form-control" required>
                            </div>
                            <div class="mb-3">
                            <label for="alamat" class="form-label">Alamat</label>
                            <textarea id="alamat" name="alamat" class="form-control" required></textarea>
                            </div>
                            <div class="mb-3">
                            <label for="no_telepon" class="form-label">No Telepon</label>
                            <input type="text" id="no_telepon" name="no_telepon" class="form-control" required>
                            </div>
                            <div class="mb-3">
                            <label for="id_rs" class="form-label">Rumah Sakit</label>
                            <select id="id_rs" name="id_rs" class="form-select" required>
                                <option value="">-- Pilih Rumah Sakit --</option>
                                <!-- options injected by JS -->
                            </select>
                            </div>

                            <div id="formErrors" class="text-danger" style="display:none"></div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" onclick="closePatientModal()">Batal</button>
                            <button type="submit" class="btn btn-primary" id="btnSavePatient">Simpan</button>
                        </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>

@endsection