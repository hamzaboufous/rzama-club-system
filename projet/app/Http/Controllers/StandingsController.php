<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StandingsController extends Controller
{
    public function index()
    {
        try {
            // Get all finished matches
            $matches = DB::table('matches')
                ->where('competition', 'Premier League')
                ->where(function($query) {
                    $query->where('status', 'Terminé')
                          ->orWhere('status', 'Termine');
                })
                ->get();

            // Initialize empty teams array
            $teams = [];

            // Process each match
            foreach ($matches as $match) {
                if ($match->score_home === null || $match->score_away === null) {
                    continue;
                }
                $rzamaScore    = (int)$match->score_home;
                $opponentScore = (int)$match->score_away;

                // Process home team (RZAMA FC)
                $homeTeamKey = 'rzama fc';
                $homeTeam = 'RZAMA FC';
                if (!isset($teams[$homeTeamKey])) {
                    $teams[$homeTeamKey] = [
                        'team' => $homeTeam,
                        'played' => 0,
                        'wins' => 0,
                        'draws' => 0,
                        'losses' => 0,
                        'goals_for' => 0,
                        'goals_against' => 0,
                        'goal_diff' => 0,
                        'points' => 0
                    ];
                }

                $teams[$homeTeamKey]['played']++;
                $teams[$homeTeamKey]['goals_for'] += $rzamaScore;
                $teams[$homeTeamKey]['goals_against'] += $opponentScore;
                
                if ($rzamaScore > $opponentScore) {
                    $teams[$homeTeamKey]['wins']++;
                    $teams[$homeTeamKey]['points'] += 3;
                } elseif ($rzamaScore == $opponentScore) {
                    $teams[$homeTeamKey]['draws']++;
                    $teams[$homeTeamKey]['points'] += 1;
                } else {
                    $teams[$homeTeamKey]['losses']++;
                }

                // Process away team
                $awayTeamKey = strtolower(trim($match->opponent));
                $awayTeam = trim($match->opponent);
                if (!isset($teams[$awayTeamKey])) {
                    $teams[$awayTeamKey] = [
                        'team' => $awayTeam,
                        'played' => 0,
                        'wins' => 0,
                        'draws' => 0,
                        'losses' => 0,
                        'goals_for' => 0,
                        'goals_against' => 0,
                        'goal_diff' => 0,
                        'points' => 0
                    ];
                }

                $teams[$awayTeamKey]['played']++;
                $teams[$awayTeamKey]['goals_for'] += $opponentScore;
                $teams[$awayTeamKey]['goals_against'] += $rzamaScore;
                
                if ($opponentScore > $rzamaScore) {
                    $teams[$awayTeamKey]['wins']++;
                    $teams[$awayTeamKey]['points'] += 3;
                } elseif ($opponentScore == $rzamaScore) {
                    $teams[$awayTeamKey]['draws']++;
                    $teams[$awayTeamKey]['points'] += 1;
                } else {
                    $teams[$awayTeamKey]['losses']++;
                }
            }

            // Calculate goal differences
            foreach ($teams as $team => &$stats) {
                $stats['goal_diff'] = $stats['goals_for'] - $stats['goals_against'];
            }

            // Sort teams by points DESC, then goal_diff DESC, then goals_for DESC
            uasort($teams, function ($a, $b) {
                if ($a['points'] != $b['points']) {
                    return $b['points'] - $a['points'];
                }
                if ($a['goal_diff'] != $b['goal_diff']) {
                    return $b['goal_diff'] - $a['goal_diff'];
                }
                return $b['goals_for'] - $a['goals_for'];
            });

            // Add position numbers
            $position = 1;
            $standings = [];
            foreach ($teams as $team => $stats) {
                $stats['position'] = $position++;
                $standings[] = $stats;
            }

            return response()->json([
                'success' => true,
                'data' => $standings
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error fetching standings: ' . $e->getMessage()
            ], 500);
        }
    }
}
