<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Player;

class PlayerController extends Controller
{
    public function index()
    {
        $players = Player::all()->map(function($player) {
            if ($player->photo && !str_starts_with($player->photo, 'http')) {
                $player->photo = 'http://localhost:8000/storage/' . $player->photo;
            }
            return $player;
        });
        return response()->json($players, 200);
    }

    public function show($id)
    {
        $player = Player::findOrFail($id);
        if ($player->photo && !str_starts_with($player->photo, 'http')) {
            $player->photo = 'http://localhost:8000/storage/' . $player->photo;
        }
        return response()->json($player, 200);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name'          => 'required|string',
            'position'      => 'required|string',
            'jersey_number' => 'required|integer|unique:players,jersey_number',
            'age'           => 'required|integer',
            'nationality'   => 'nullable|string',
            'previous_club' => 'nullable|string',
            'salary'        => 'nullable|numeric',
            'bonus_per_match'=> 'nullable|numeric',
            'status'        => 'nullable|string|in:Disponible,Blessé,Suspendu,À venir,Terminé',
            'photo'         => 'nullable|image|max:5120',
        ]);

        if ($request->hasFile('photo')) {
            $file = $request->file('photo');
            $filename = time() . '_' . $file->getClientOriginalName();
            $file->move(public_path('storage/players'), $filename);
            $data['photo'] = 'players/' . $filename;
        }

        Player::create($data);
        return response()->json(['message' => 'Player created'], 201);
    }

    public function update(Request $request, $id)
    {
        $player = Player::findOrFail($id);

        $data = $request->validate([
            'name'          => 'sometimes|string',
            'position'      => 'sometimes|string',
            'jersey_number' => 'sometimes|integer|unique:players,jersey_number,' . $id,
            'age'           => 'sometimes|integer',
            'nationality'   => 'nullable|string',
            'previous_club' => 'nullable|string',
            'salary'        => 'nullable|numeric',
            'bonus_per_match'=> 'nullable|numeric',
            'status'        => 'sometimes|string|in:Disponible,Blessé,Suspendu,À venir,Terminé',
            'photo'         => 'nullable|image|max:5120',
        ]);

        if ($request->hasFile('photo')) {
            $file = $request->file('photo');
            $filename = time() . '_' . $file->getClientOriginalName();
            $file->move(public_path('storage/players'), $filename);
            $data['photo'] = 'players/' . $filename;
        }

        $player->update($data);
        return response()->json($player, 200);
    }

    public function destroy($id)
    {
        $player = Player::findOrFail($id);
        $player->delete();
        return response()->json(['message' => 'Player deleted successfully'], 200);
    }
}
