<?php

namespace App\Providers;

use App\Models\LiveSession;
use App\Policies\LiveSessionPolicy;
use App\Services\EmotionResolver;
use App\Services\OllamaProvider;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(OllamaProvider::class);
        $this->app->singleton(EmotionResolver::class);
    }

    public function boot(): void
    {
        Gate::policy(LiveSession::class, LiveSessionPolicy::class);
    }
}
