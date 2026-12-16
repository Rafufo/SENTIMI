<?php

namespace Tests\Feature;

use App\Models\Emotion;
use App\Models\Path;
use App\Models\Place;
use App\Models\User;
use App\Models\Work;
use App\Models\WorkNarration;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\TestCase;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Queue;

class ItineraryPublicationTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        config(['database.default' => 'sqlite', 'database.connections.sqlite.database' => ':memory:']);
        Artisan::call('migrate', ['--force' => true]);
        app(RoleSeeder::class)->run();
    }

    private function venue(): Place
    {
        return Place::create(['name' => 'Pinacoteca di prova', 'type' => 'museum', 'is_active' => true]);
    }

    private function role(string $role, ?Place $place = null): User
    {
        $user = User::create(['name' => $role, 'email' => $role.'@example.test', 'password' => 'password-di-prova', 'place_id' => $place?->id]);
        $user->assignRole($role);
        return $user;
    }

    private function route(Place $place, string $mode, int $count, ?int $emotionId = null, int $minutes = 15): Path
    {
        $path = Path::create([
            'place_id' => $place->id, 'title' => 'Itinerario '.$mode, 'visit_mode' => $mode,
            'duration_minutes' => $minutes, 'start_emotion_id' => $emotionId, 'is_validated' => true,
            'is_active' => true, 'is_template' => $mode === 'group',
        ]);
        for ($index = 0; $index < $count; $index++) {
            $work = Work::create([
                'place_id' => $place->id, 'title' => 'Opera '.$index,
                'is_active' => true, 'is_validated' => true,
            ]);
            $path->steps()->create(['work_id' => $work->id, 'order_index' => $index, 'emotion_name' => 'quiete']);
        }
        return $path;
    }

    private function draft(int $workId, bool $oldFlag = false): WorkNarration
    {
        return WorkNarration::create([
            'work_id' => $workId, 'emotion_name' => 'quiete', 'language' => 'it',
            'title' => 'Titolo', 'intro' => 'Una descrizione da revisionare.',
            'generated_at' => now(), 'is_approved' => $oldFlag,
        ]);
    }

    private function answers(): array
    {
        return [['question_id' => 1, 'emotion_tag' => 'quiete', 'intensity' => 4]];
    }

    public function test_only_an_administrator_can_publish_the_reviewed_version_and_edits_remove_the_stop(): void
    {
        Queue::fake();
        $place = $this->venue();
        $emotion = Emotion::create(['name' => 'quiete', 'color' => '#ffffff']);
        $path = $this->route($place, 'solo', 2, $emotion->id);
        $old = $this->draft($path->steps[0]->work_id, true);
        $draft = $this->draft($path->steps[1]->work_id);
        $approval = "/api/admin/works/{$draft->work_id}/narrations/{$draft->id}/approve";

        $curator = $this->role('curator');
        $admin = $this->role('admin');
        $this->actingAs($curator)->postJson($approval, ['revision' => $draft->revision()])->assertForbidden();
        $this->actingAs($admin)->postJson($approval, ['revision' => str_repeat('0', 64)])->assertConflict();
        $this->postJson($approval, ['revision' => $draft->revision()])->assertOk();
        $this->assertSame($admin->id, $draft->fresh()->approved_by);
        $this->postJson('/api/ai/generate-narration', ['work_id' => $old->work_id, 'emotion' => 'quiete'])->assertNotFound();

        $token = $this->postJson('/api/solo/start', ['place_id' => $place->id, 'duration_minutes' => 15])
            ->assertCreated()->json('session_token');
        $this->postJson("/api/solo/{$token}/answers", ['answers' => $this->answers()])
            ->assertOk()->assertJsonPath('path_assigned', true);
        $this->getJson("/api/solo/{$token}/path")->assertOk()
            ->assertJsonCount(1, 'path.steps')->assertJsonPath('path.steps.0.work.id', $draft->work_id);
        $this->putJson("/api/admin/works/{$draft->work_id}/narrations/{$draft->id}", ['intro' => 'Testo cambiato.'])
            ->assertOk()->assertJsonPath('is_approved', false);
        $this->getJson("/api/solo/{$token}/path")->assertNotFound();
    }

    public function test_live_code_and_progress_work_for_group_and_guide_with_role_and_venue_scope(): void
    {
        $place = $this->venue();
        $other = Place::create(['name' => 'Altra sede', 'type' => 'museum', 'is_active' => true]);
        Emotion::create(['name' => 'quiete', 'color' => '#ffffff']);
        $group = $this->route($place, 'group', 3);
        $guide = $this->route($place, 'guide', 1);
        $foreign = $this->route($other, 'group', 1);
        $admin = $this->role('admin');
        foreach ([$group->steps[0], $group->steps[2], $guide->steps[0], $foreign->steps[0]] as $step) {
            $this->draft($step->work_id)->update([
                'is_approved' => true, 'approved_by' => $admin->id, 'approved_at' => now(),
            ]);
        }

        $leader = $this->role('group_leader', $place);
        $guideUser = $this->role('internal_guide', $place);
        $this->actingAs($leader)->getJson('/api/live-sessions/options?mode=guide')->assertForbidden();
        $this->getJson('/api/live-sessions/options?mode=group')->assertOk()
            ->assertJsonCount(1, 'places')->assertJsonPath('places.0.paths.0.approved_steps', 2);
        $this->postJson('/api/live-sessions', ['place_id' => $other->id, 'path_id' => $foreign->id, 'title' => 'Altra sede'])->assertNotFound();
        $this->postJson('/api/live-sessions', ['place_id' => $place->id, 'path_id' => $guide->id, 'title' => 'Guida'])->assertUnprocessable();
        $created = $this->postJson('/api/live-sessions', ['place_id' => $place->id, 'path_id' => $group->id, 'title' => 'Gruppo'])
            ->assertCreated()->assertJsonCount(2, 'path.steps')->json();
        $id = $created['id'];
        $code = strtolower($created['access_code']);
        $this->getJson("/api/live-sessions/{$id}")->assertNotFound();
        $token = $this->postJson("/api/live-sessions/{$code}/join")->assertCreated()->json('participant_token');
        $this->postJson("/api/live-sessions/{$code}/answers", ['participant_token' => $token, 'answers' => $this->answers()])->assertOk();
        $this->postJson("/api/live-sessions/{$id}/start")->assertOk()->assertJsonPath('status', 'active');
        $this->getJson("/api/live-sessions/{$code}", ['X-Participant-Token' => $token])
            ->assertOk()->assertJsonPath('current_step.work.id', $group->steps[0]->work_id);
        $this->postJson("/api/live-sessions/{$id}/next-step", ['expected_step_index' => 0])->assertOk()->assertJsonPath('current_step_cursor', 2);
        $this->postJson("/api/live-sessions/{$id}/next-step", ['expected_step_index' => 0])->assertOk()->assertJsonPath('current_step_index', 1);
        $this->getJson("/api/live-sessions/{$code}", ['X-Participant-Token' => $token])
            ->assertOk()->assertJsonPath('current_step.work.id', $group->steps[2]->work_id);
        $this->postJson("/api/live-sessions/{$id}/close")->assertOk()->assertJsonPath('status', 'closed');
        $this->getJson("/api/live-sessions/{$id}/report")->assertOk()->assertJsonPath('participant_count', 1);
        $this->postJson("/api/live-sessions/{$code}/join")->assertUnprocessable();
        $this->postJson("/api/live-sessions/{$id}/start")->assertConflict();
        $this->actingAs($guideUser)->getJson("/api/live-sessions/{$id}/staff")->assertForbidden();
        $this->postJson('/api/live-sessions', ['place_id' => $place->id, 'path_id' => $guide->id, 'title' => 'Guida'])
            ->assertCreated()->assertJsonPath('leader_type', 'internal_guide');
    }
}
