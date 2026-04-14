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
        Schema::table('players', function (Blueprint $table) {
            $table->renameColumn('number', 'jersey_number');
            $table->string('nationality')->nullable();
            $table->string('previous_club')->nullable();
            $table->decimal('salary', 10, 2)->nullable();
            $table->decimal('bonus_per_match', 10, 2)->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('players', function (Blueprint $table) {
            $table->renameColumn('jersey_number', 'number');
            $table->dropColumn(['nationality', 'previous_club', 'salary', 'bonus_per_match']);
        });
    }
};
