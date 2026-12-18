<?php

require_once __DIR__ . '/UserService.php';
require_once __DIR__ . '/../dao/RoleDao.php';
require_once __DIR__ . '/../../utils/Logger.php';
require_once __DIR__ . '/../dao/UserDao.php';

class AuthService
{
    private UserService $user_service;
    private RoleDao $role_dao;

    public function __construct()
    {
        $this->user_service = new UserService();
        $this->role_dao = new RoleDao();
    }

    public function register(array $data): array
    {
        $role = $this->role_dao->get_by_name('employee');

        if ($role === null) {
            throw new RuntimeException('The employee role is missing.');
        }

        $user = $this->user_service->add([
            'first_name' => $data['first_name'] ?? null,
            'last_name' => $data['last_name'] ?? null,
            'email' => $data['email'] ?? null,
            'password' => $data['password'] ?? null,
            'role_id' => (int) $role['id'],
        ]);

        Logger::info("REGISTER user={$user['id']} role=employee");

        return [
            'user' => $user,
            'token' => $this->create_token($user),
        ];
    }

    public function login(array $data): array
    {
        if (!is_string($data['email'] ?? null) || !is_string($data['password'] ?? null)) {
            throw new ValidationException('Email and password must be text.');
        }

        Validator::required($data, ['email', 'password']);

        $user = (new UserDao())->get_by_email(strtolower(trim($data['email'])));

        if (!$user || !$user['is_active'] || !password_verify($data['password'], $user['password_hash'])) {
            Logger::error('LOGIN FAILED');
            throw new UnauthorizedException('Invalid email or password.');
        }

        unset($user['password_hash']);

        Logger::info("LOGIN user={$user['id']} role_id={$user['role_id']}");

        return [
            'user' => $user,
            'token' => $this->create_token($user),
        ];
    }

    private function create_token(array $user): string
    {
        $now = time();

        $payload = [
            'user' => [
                'id' => (int) $user['id'],
                'email' => $user['email'],
                'role_id' => (int) $user['role_id'],
            ],
            'iat' => $now,
            'exp' => $now + Config::JWT_EXPIRATION(),
        ];

        return \Firebase\JWT\JWT::encode($payload, Config::JWT_SECRET(), 'HS256');
    }
}