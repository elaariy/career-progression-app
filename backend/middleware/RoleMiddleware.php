<?php

require_once __DIR__ . '/../utils/exceptions.php';

class RoleMiddleware
{
    private array $allowed_roles;

    public function __construct(array $allowed_roles)
    {
        $this->allowed_roles = $allowed_roles;
    }

    public function before($params): void
    {
        $user = Flight::get('user');

        if (!in_array($user['role'] ?? null, $this->allowed_roles, true)) {
            throw new ForbiddenException('You do not have permission to do this.');
        }
    }
}