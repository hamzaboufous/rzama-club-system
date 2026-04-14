<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('matches', function (Blueprint $table) {
            if (!Schema::hasColumn('matches', 'home_logo'))
                $table->text('home_logo')->nullable();
            if (!Schema::hasColumn('matches', 'opponent_logo'))
                $table->text('opponent_logo')->nullable();
            // also ensure these exist:
            if (!Schema::hasColumn('matches', 'venue'))       $table->string('venue')->nullable();
            if (!Schema::hasColumn('matches', 'location'))    $table->string('location')->nullable();
            if (!Schema::hasColumn('matches', 'time'))        $table->string('time')->nullable();
            if (!Schema::hasColumn('matches', 'score_home'))  $table->integer('score_home')->nullable();
            if (!Schema::hasColumn('matches', 'score_away'))  $table->integer('score_away')->nullable();
            if (!Schema::hasColumn('matches', 'competition')) $table->string('competition')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('matches', function (Blueprint $table) {
            if (Schema::hasColumn('matches', 'home_logo'))       $table->dropColumn('home_logo');
            if (Schema::hasColumn('matches', 'opponent_logo'))  $table->dropColumn('opponent_logo');
            if (Schema::hasColumn('matches', 'venue'))          $table->dropColumn('venue');
            if (Schema::hasColumn('matches', 'location'))       $table->dropColumn('location');
            if (Schema::hasColumn('matches', 'time'))           $table->dropColumn('time');
            if (Schema::hasColumn('matches', 'score_home'))     $table->dropColumn('score_home');
            if (Schema::hasColumn('matches', 'score_away'))     $table->dropColumn('score_away');
            if (Schema::hasColumn('matches', 'competition'))    $table->dropColumn('competition');
        });
    }
};
