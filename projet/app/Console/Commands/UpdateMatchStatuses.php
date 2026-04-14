<?php
namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\FootballMatch;
use Carbon\Carbon;

class UpdateMatchStatuses extends Command
{
    protected $signature = 'matches:update-status';
    protected $description = 'Auto-update match statuses based on date/time';

    public function handle()
    {
        $now = Carbon::now();

        // A venir → En cours (when match time is reached)
        Match::whereIn('status', ['A venir', 'Planifié'])
            ->where('date', '<=', $now)
            ->update(['status' => 'En cours']);

        // En cours → Terminé (after 90 minutes)
        Match::where('status', 'En cours')
            ->where('date', '<=', $now->copy()->subMinutes(90))
            ->update(['status' => 'Terminé']);

        $this->info('Match statuses updated at ' . $now);
    }
}
