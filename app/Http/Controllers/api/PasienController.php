<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Pasien;
use App\Models\Hospital;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class PasienController extends Controller
{
    // GET /api/pasien
    public function index(Request $request)
    {
        $all = filter_var($request->query('all', false), FILTER_VALIDATE_BOOLEAN);
        $perPage = (int) $request->query('per_page', 15);

        $query = Pasien::select('id','nama_pasien','alamat','no_telepon','id_rs')
            ->with(['hospital:id,nama_rs']);

        if ($all || $perPage === 0) {
            $list = $query->get()->map(function($p) {
                return [
                    'id' => $p->id,
                    'nama_pasien' => $p->nama_pasien,
                    'alamat' => $p->alamat,
                    'no_telepon' => $p->no_telepon,
                    'id_rs' => $p->id_rs,
                    'nama_rs' => $p->hospital ? $p->hospital->nama_rs : null,
                ];
            });

            return response()->json(['status' => true, 'message' => 'List pasien', 'data' => $list], 200);
        }

        $paged = $query->paginate(max(1, $perPage));

        // ubah collection menjadi array item yang diinginkan
        $items = $paged->getCollection()->transform(function($p) {
            return [
                'id' => $p->id,
                'nama_pasien' => $p->nama_pasien,
                'alamat' => $p->alamat,
                'no_telepon' => $p->no_telepon,
                'id_rs' => $p->id_rs,
                'nama_rs' => $p->hospital ? $p->hospital->nama_rs : null,
            ];
        })->values()->all(); // values()->all() untuk memastikan array numerik

        // buat meta pagination yang sederhana
        $meta = [
            'current_page' => $paged->currentPage(),
            'per_page' => $paged->perPage(),
            'last_page' => $paged->lastPage(),
            'total' => $paged->total(),
        ];

        return response()->json([
            'status' => true,
            'message' => 'List pasien (paginated)',
            'data' => $items,
            'meta' => $meta,
        ], 200);
    }

    // POST /api/pasien
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'nama_pasien' => 'required|string|max:255',
            'alamat' => 'required|string|max:1000',
            'no_telepon' => 'required|string|max:30',
            'id_rs' => ['required','integer', Rule::exists('hospitals','id')],
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => false, 'message' => 'Validasi gagal', 'errors' => $validator->errors()], 422);
        }

        $payload = $validator->validated();

        DB::beginTransaction();
        try {
            $p = new Pasien();
            $p->nama_pasien = $payload['nama_pasien'];
            $p->alamat = $payload['alamat'];
            $p->no_telepon = $payload['no_telepon'];
            $p->id_rs = $payload['id_rs'];
            $p->save();

            DB::commit();

            $p->load('hospital:id,nama_rs');

            return response()->json([
                'status' => true,
                'message' => 'Pasien berhasil dibuat',
                'data' => [
                    'id' => $p->id,
                    'nama_pasien' => $p->nama_pasien,
                    'alamat' => $p->alamat,
                    'no_telepon' => $p->no_telepon,
                    'id_rs' => $p->id_rs,
                    'nama_rs' => $p->hospital ? $p->hospital->nama_rs : null,
                ]
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['status' => false, 'message' => 'Gagal membuat pasien: ' . $e->getMessage()], 500);
        }
    }

    // PUT /api/pasien/{id}
    public function update(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'nama_pasien' => 'sometimes|required|string|max:255',
            'alamat' => 'sometimes|required|string|max:1000',
            'no_telepon' => 'sometimes|required|string|max:30',
            'id_rs' => ['sometimes','required','integer', Rule::exists('hospitals','id')],
        ]);

        if ($validator->fails()) {
            return response()->json(['status'=>false,'message'=>'Validasi gagal','errors'=>$validator->errors()], 422);
        }

        $p = Pasien::find($id);
        if (!$p) {
            return response()->json(['status'=>false,'message'=>'Pasien tidak ditemukan'], 404);
        }

        $payload = $validator->validated();

        DB::beginTransaction();
        try {
            foreach (['nama_pasien','alamat','no_telepon','id_rs'] as $f) {
                if (array_key_exists($f, $payload)) {
                    $p->{$f} = $payload[$f];
                }
            }
            $p->save();
            DB::commit();

            $p->load('hospital:id,nama_rs');

            return response()->json(['status'=>true,'message'=>'Pasien diperbarui','data'=>[
                'id'=>$p->id,
                'nama_pasien'=>$p->nama_pasien,
                'alamat'=>$p->alamat,
                'no_telepon'=>$p->no_telepon,
                'id_rs'=>$p->id_rs,
                'nama_rs'=>$p->hospital? $p->hospital->nama_rs : null,
            ]], 200);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['status'=>false,'message'=>'Gagal memperbarui pasien: '.$e->getMessage()], 500);
        }
    }

    // DELETE /api/pasien/{id}
    public function destroy(Request $request, $id)
    {
        $p = Pasien::find($id);
        if (!$p) {
            return response()->json(['status'=>false,'message'=>'Pasien tidak ditemukan'], 404);
        }

        DB::beginTransaction();
        try {
            $p->delete();
            DB::commit();
            return response()->json(['status'=>true,'message'=>'Pasien berhasil dihapus'], 200);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['status'=>false,'message'=>'Gagal menghapus pasien: '.$e->getMessage()], 500);
        }
    }
}
