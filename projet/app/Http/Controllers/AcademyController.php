<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\AcademyRegistration;
use Illuminate\Support\Facades\Auth;

class AcademyController extends Controller
{
    public function info()
    {
        return response()->json([
            'message' => 'Football Academy Registration System',
            'description' => 'Register your child for our football academy program',
            'levels' => ['beginner', 'intermediate', 'advanced'],
            'positions' => ['goalkeeper', 'defender', 'midfielder', 'forward'],
        ], 200);
    }

    public function register(Request $request)
    {
        $data = $request->validate([
            'child_name'      => 'required|string|max:255',
            'birth_date'      => 'required|date',
            'position'        => 'required|string|max:255',
            'level'           => 'nullable|string|max:255',
            'child_city'      => 'nullable|string|max:255',
            'medical_notes'   => 'nullable|string',
            'parent_phone'    => 'nullable|string|max:255',
            'parent_address'  => 'nullable|string|max:255',
            'parent_relation' => 'nullable|string|max:255',
            'message'         => 'nullable|string',
            'photo'           => 'nullable|image|max:5120',
        ]);

        if ($request->hasFile('photo')) {
            $file = $request->file('photo');
            $filename = time() . '_' . $file->getClientOriginalName();
            $file->move(public_path('storage/academy'), $filename);
            $data['photo'] = 'http://localhost:8000/storage/academy/' . $filename;
        }

        $data['user_id'] = auth()->id();
        $data['status']  = 'pending';

        AcademyRegistration::create($data);

        return response()->json(['message' => 'Inscription soumise avec succès'], 201);
    }

    public function myRegistrations(Request $request)
    {
        $registrations = AcademyRegistration::where('user_id', $request->user()->id)->get();
        return response()->json($registrations, 200);
    }

    public function allRegistrations()
    {
        $registrations = AcademyRegistration::with('user')->get();
        return response()->json($registrations, 200);
    }

    public function accept($id)
    {
        $registration = AcademyRegistration::findOrFail($id);
        $registration->update(['status' => 'accepted']);
        return response()->json($registration, 200);
    }

    public function refuse(Request $request, $id)
    {
        $request->validate([
            'reason' => 'required|string|max:1000'
        ]);

        $registration = AcademyRegistration::findOrFail($id);
        $registration->update([
            'status' => 'refused',
            'message' => $request->reason
        ]);
        return response()->json($registration, 200);
    }

    public function destroy($id)
    {
        $registration = AcademyRegistration::findOrFail($id);
        $registration->delete();
        return response()->json(['message' => 'Registration deleted successfully'], 200);
    }
}
