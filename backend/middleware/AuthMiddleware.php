<?php

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../utils/exceptions.php';

use Firebase\JWT\JWT;
use Firebase\JWT\Key;

class AuthMiddleware
{
    public function before($params): void
    {
        $authorization = $_SERVER['HTTP_AUTHORIZATION']
            ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION']
            ?? '';

        if (!preg_match('/^Bearer\s+(\S+)$/i', trim($authorization), $matches)) {
            throw new UnauthorizedException('Authentication token is required.');
        }

        try {
            $decoded = JWT::decode($matches[1], new Key(Config::JWT_SECRET(), 'HS256'));
        } catch (UnexpectedValueException $e) {
            throw new UnauthorizedException('Invalid or expired authentication token.');
        }

        $user = $decoded->user ?? null;

        if (!is_int($decoded->exp ?? null) || !is_int($user->id ?? null) || $user->id < 1) {
            throw new UnauthorizedException('Invalid authentication token.');
        }

        Flight::set('auth_user_id', $user->id);
    }
}