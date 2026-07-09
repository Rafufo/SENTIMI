<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('used_sso_tokens', function (Blueprint $table) {
            $table->string('jti', 64)->primary();
            $table->timestamp('consumed_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('used_sso_tokens');
    }
};
