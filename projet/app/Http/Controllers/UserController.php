<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;

class UserController extends Controller
{
    public function index()
    {
        $users = User::select('id', 'name', 'email', 'role', 'status', 'created_at')->get();
        return response()->json($users, 200);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:6',
            'role' => 'required|in:admin,parent,user',
            'status' => 'required|in:active,inactive,banned',
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => $request->role,
            'status' => $request->status,
        ]);

        return response()->json($user, 201);
    }

    public function show()
    {
        $user = Auth::user();
        $user->photo_url = $user->photo_url;
        return response()->json($user, 200);
    }

    public function update(Request $request)
    {
        $user = Auth::user();
        
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users,email,' . $user->id,
            'phone' => 'nullable|string|max:20',
            'current_password' => 'required_with:new_password|string',
            'new_password' => 'nullable|string|min:6|confirmed',
            'photo' => 'nullable|image|mimes:jpeg,jpg,png|max:2048',
        ]);

        // Handle photo upload
        if ($request->hasFile('photo')) {
            $data['photo'] = $request->file('photo')->store('profiles', 'public');
        }

        // Handle password change
        if (!empty($data['new_password'])) {
            if (!Hash::check($data['current_password'], $user->password)) {
                return response()->json(['message' => 'Mot de passe actuel incorrect'], 422);
            }
            $data['password'] = Hash::make($data['new_password']);
        }

        // Remove password fields from data array
        unset($data['current_password']);
        unset($data['new_password']);
        unset($data['new_password_confirmation']);

        $user->update($data);

        return response()->json($user, 200);
    }

    public function updatePassword(Request $request)
    {
        $user = Auth::user();
        
        $data = $request->validate([
            'current' => 'required|string',
            'newPass' => 'required|string|min:6',
            'confirm' => 'required|string|same:newPass',
        ]);

        // Verify current password
        if (!Hash::check($data['current'], $user->password)) {
            return response()->json(['message' => 'Mot de passe actuel incorrect'], 422);
        }

        // Update password
        $user->update([
            'password' => Hash::make($data['newPass'])
        ]);

        return response()->json(['message' => 'Mot de passe mis à jour avec succès'], 200);
    }

    public function destroy()
    {
        $user = Auth::user();
        
        // Delete user's photo if exists
        if ($user->photo) {
            $photoPath = public_path('storage/' . $user->photo);
            if (file_exists($photoPath)) {
                unlink($photoPath);
            }
        }

        // Delete user (this will cascade delete related records)
        $user->delete();

        return response()->json(['message' => 'Compte supprimé avec succès'], 200);
    }

    public function updateAdmin(Request $request, $id)
    {
        $user = User::findOrFail($id);
        
        $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'email' => 'sometimes|required|string|email|max:255|unique:users,email,' . $id,
            'password' => 'sometimes|required|string|min:6',
            'role' => 'sometimes|required|in:admin,parent,user',
            'status' => 'sometimes|required|in:active,inactive,banned',
        ]);

        $user->name = $request->name ?? $user->name;
        $user->email = $request->email ?? $user->email;
        $user->role = $request->role ?? $user->role;
        $user->status = $request->status ?? $user->status;
        
        if ($request->password) {
            $user->password = Hash::make($request->password);
        }
        
        $user->save();

        return response()->json($user, 200);
    }

    public function destroyAdmin($id)
    {
        $user = User::findOrFail($id);
        $user->delete();
        return response()->json(['message' => 'User deleted successfully'], 200);
    }
}
