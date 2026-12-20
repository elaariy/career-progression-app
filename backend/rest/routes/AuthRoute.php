<?php
require_once __DIR__ . '/../../middleware/AuthMiddleware.php';

Flight::route('POST /auth/register', function () {
    $data = Flight::request()->data->getData();

    Flight::json(Flight::auth_service()->register($data), 201);
});

Flight::route('POST /auth/login', function () {
    $data = Flight::request()->data->getData();

    Flight::json(Flight::auth_service()->login($data), 200);
});

Flight::route('GET /auth/me', function () {
    $user = Flight::user_service()->get_by_id(Flight::get('auth_user_id'));
    $authUser = Flight::get('user');

    $user['role'] = $authUser['role'] ?? null;

    Flight::json($user, 200);
})->addMiddleware(new AuthMiddleware());