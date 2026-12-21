<?php

require_once __DIR__ . '/../../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../../middleware/RoleMiddleware.php';
require_once __DIR__ . '/../../utils/Roles.php';

Flight::group('', function () {
    Flight::route('GET /user-skills', function () {
        $currentUser = Flight::get('user');
        $userSkills = Flight::user_skill_service()
            ->get_skills_for_user($currentUser);

        Flight::json($userSkills, 200);
    });

    Flight::route('GET /user-skills/@id:[0-9]+', function ($id) {
        $currentUser = Flight::get('user');
        $userSkill = Flight::user_skill_service()
            ->get_skill_by_id((int) $id, $currentUser);

        Flight::json($userSkill, 200);
    });

    Flight::route('POST /user-skills/me/@skillId:[0-9]+', function ($skillId) {
        $currentUser = Flight::get('user');

        $userSkill = Flight::user_skill_service()->add([
            'user_id' => (int) $currentUser['id'],
            'skill_id' => (int) $skillId,
            'progress_percent' => 0,
            'is_completed' => 0,
        ]);

        Flight::json($userSkill, 201);
    });

    Flight::group('', function () {
        Flight::route('POST /user-skills', function () {
            $data = Flight::request()->data->getData();
            Flight::json(Flight::user_skill_service()->add($data), 201);
        });

        Flight::route('PUT /user-skills/@id:[0-9]+', function ($id) {
            $data = Flight::request()->data->getData();
            Flight::json(Flight::user_skill_service()->update($data, $id), 200);
        });

        Flight::route('DELETE /user-skills/@id:[0-9]+', function ($id) {
            Flight::user_skill_service()->delete($id);
            Flight::json(['message' => 'User skill deleted.'], 200);
        });
    }, [new RoleMiddleware([Roles::ADMIN])]);
}, [new AuthMiddleware()]);
