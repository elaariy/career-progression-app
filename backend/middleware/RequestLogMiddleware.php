<?php

require_once __DIR__ . '/../utils/Logger.php';

class RequestLogMiddleware
{
    public function before(): void
    {
        $startedAt = microtime(true);

        register_shutdown_function(function () use ($startedAt) {
            $method = $_SERVER['REQUEST_METHOD'] ?? '-';
            $uri = $_SERVER['REQUEST_URI'] ?? '/';
            $path = explode('?', $uri, 2)[0];

            $user = Flight::get('user');
            $userId = $user['id'] ?? '-';
            $role = $user['role'] ?? '-';
            $status = http_response_code() ?: 200;
            $durationMs = (int) round((microtime(true) - $startedAt) * 1000);

            Logger::info(sprintf(
                '%s %s %d user=%s role=%s %dms',
                $method,
                $path,
                $status,
                $userId,
                $role,
                $durationMs
            ));
        });
    }
}