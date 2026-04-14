<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\FootballMatch;

class MatchController extends Controller
{
    public function index()
    {
        $matches = FootballMatch::all();
        return response()->json($matches, 200);
    }

    public function show($id)
    {
        $match = FootballMatch::findOrFail($id);
        return response()->json($match, 200);
    }

    public function store(Request $request)
    {
        $fields = [
            'opponent', 'venue', 'location', 'date', 'time',
            'status', 'score_home', 'score_away', 'competition',
            'home_logo', 'opponent_logo', 'is_home',
        ];
        
        $data = $request->only($fields);
        if (isset($data['venue'])) $data['location'] = $data['venue'];
        
        $request->validate([
            'opponent' => 'required|string|max:255',
            'date' => 'required|date',
            'location' => 'required|string|max:255',
            'time' => 'nullable|string',
            'status' => 'required|string',
            'score_home' => 'nullable|integer',
            'score_away' => 'nullable|integer',
            'competition' => 'nullable|string',
            'home_logo' => 'nullable|string',
            'opponent_logo' => 'nullable|string',
            'is_home' => 'nullable|boolean',
        ]);

        $match = FootballMatch::create($data);
        return response()->json($match, 201);
    }

    public function update(Request $request, $id)
    {
        $match = FootballMatch::findOrFail($id);
        
        $fields = [
            'opponent', 'venue', 'location', 'date', 'time',
            'status', 'score_home', 'score_away', 'competition',
            'home_logo', 'opponent_logo', 'is_home',
        ];
        
        $data = $request->only($fields);
        if (isset($data['venue'])) $data['location'] = $data['venue'];

        $request->validate([
            'opponent' => 'sometimes|string|max:255',
            'date' => 'sometimes|date',
            'location' => 'sometimes|string|max:255',
            'time' => 'nullable|string',
            'status' => 'sometimes|string',
            'score_home' => 'nullable|integer',
            'score_away' => 'nullable|integer',
            'competition' => 'nullable|string',
            'home_logo' => 'nullable|string',
            'opponent_logo' => 'nullable|string',
            'is_home' => 'nullable|boolean',
        ]);

        $match->update($data);
        return response()->json($match, 200);
    }

    public function destroy($id)
    {
        $match = FootballMatch::findOrFail($id);
        $match->delete();
        return response()->json(['message' => 'Match deleted successfully'], 200);
    }
}
