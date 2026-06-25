<?php

namespace App\Policies;

use App\Models\LiveSession;
use App\Models\User;

class LiveSessionPolicy
{
    public function view(User $user, LiveSession $session): bool
    {
        // Il leader può vedere la propria sessione; admin può vedere tutto
        return $user->hasRole('admin')
            || $session->leader_id === $user->id;
    }

    public function update(User $user, LiveSession $session): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }

        if ($session->leader_id !== $user->id) {
            return false;
        }

        // group_leader: non può rigenerare o modificare contenuti
        if ($user->hasRole('group_leader')) {
            return in_array($session->status, ['draft', 'active']);
        }

        // internal_guide: funzioni complete ma solo sul proprio luogo
        if ($user->hasRole('internal_guide')) {
            return $user->place_id === null || $user->place_id === $session->place_id;
        }

        return false;
    }

    public function delete(User $user, LiveSession $session): bool
    {
        return $user->hasRole('admin');
    }
}
