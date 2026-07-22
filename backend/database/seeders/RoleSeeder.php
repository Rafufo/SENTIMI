<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;

/**
 * Ruoli dell'applicazione.
 *
 * Separato da DatabaseSeeder di proposito: quello popola anche contenuti
 * dimostrativi (museo di esempio, opere, emozioni) che in produzione non si
 * vogliono. I ruoli invece sono struttura, non dati di esempio: senza, il
 * frontend non sa dove instradare chi accede -- il controllo
 * roles.includes('admin') fallisce e chiunque finisce sulla home visitatore,
 * compresi gli amministratori.
 *
 * Idempotente: si puo' lanciare a ogni avvio.
 */
class RoleSeeder extends Seeder
{
    public const ROLES = ['admin', 'curator', 'internal_guide', 'group_leader'];

    public function run(): void
    {
        foreach (self::ROLES as $role) {
            Role::firstOrCreate(['name' => $role, 'guard_name' => 'web']);
        }
    }
}
