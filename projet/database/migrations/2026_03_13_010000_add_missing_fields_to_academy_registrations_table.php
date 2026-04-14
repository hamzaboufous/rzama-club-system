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
        Schema::table('academy_registrations', function (Blueprint $table) {
            // Drop the old foreign key if it exists
            $table->dropForeign(['parent_id']);
            
            // Add the new user_id column if it doesn't exist
            if (!Schema::hasColumn('academy_registrations', 'user_id')) {
                $table->foreignId('user_id')->nullable()->after('id')->constrained('users')->onDelete('cascade');
            }
            
            // Drop the old parent_id column if it exists
            if (Schema::hasColumn('academy_registrations', 'parent_id')) {
                $table->dropColumn('parent_id');
            }
            
            // Add new columns
            $table->string('child_city')->nullable()->after('level');
            $table->text('medical_notes')->nullable()->after('child_city');
            $table->string('parent_phone')->nullable()->after('medical_notes');
            $table->string('parent_address')->nullable()->after('parent_phone');
            $table->string('parent_relation')->nullable()->after('parent_address');
            $table->text('message')->nullable()->after('parent_relation');
            $table->string('photo')->nullable()->after('message');
            
            // Update status column to have default
            $table->string('status')->default('pending')->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('academy_registrations', function (Blueprint $table) {
            $table->dropColumn([
                'user_id',
                'child_city',
                'medical_notes',
                'parent_phone',
                'parent_address',
                'parent_relation',
                'message',
                'photo'
            ]);
            
            // Recreate the old parent_id column
            $table->foreignId('parent_id')->nullable()->after('id')->constrained('users')->onDelete('cascade');
        });
    }
};
