<?php

namespace App\Policies;

use App\Models\LiveSession;
use App\Models\User;

class LiveSessionPolicy
{
    public function view(User $user, LiveSession $session): bool
    {
        return $user->hasRole('admin')
            || ($session->leader_id === $user->id
                && $user->hasRole($session->leader_type)
                && ($user->place_id === null || $user->place_id === $session->place_id));
    }

    public function update(User $user, LiveSession $session): bool
    {
        return $this->view($user, $session);
    }

    public function delete(User $user, LiveSession $session): bool
    {
        return $user->hasRole('admin');
    }
}
