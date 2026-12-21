<?php

require_once __DIR__ . '/../utils/Logger.php';
require_once __DIR__ . '/../utils/exceptions.php';

class ErrorMiddleware
{
    public function handle(Throwable $error): void
    {
        $status = $error instanceof HttpException ? $error->get_status() : 500;
        $message = $error instanceof HttpException
            ? $error->getMessage()
            : 'Something went wrong on the server.';

        if ($status === 401 || $status === 403 || $status === 404 || $status >= 500) {
            $details = $status >= 500
                ? sprintf(
                    '%s code=%s at %s:%d',
                    get_class($error),
                    $error->getCode(),
                    basename($error->getFile()),
                    $error->getLine()
                )
                : get_class($error);

            $this->log($status, $details);
        }

        $this->sendJson($status, $message);
    }

    public function not_found(): void
    {
        $this->log(404, 'Endpoint not found.');
        $this->sendJson(404, 'Endpoint not found.');
    }

    private function log(int $status, string $details): void
    {
        $method = $_SERVER['REQUEST_METHOD'] ?? '-';
        $path = explode('?', $_SERVER['REQUEST_URI'] ?? '/', 2)[0];
        $path = preg_replace('/[\x00-\x1F\x7F]/', '?', $path);
        $user = Flight::get('user');

        Logger::error(sprintf(
            '%s %s %d user=%s role=%s %s',
            $method,
            $path,
            $status,
            $user['id'] ?? '-',
            $user['role'] ?? '-',
            $details
        ));
    }

    private function sendJson(int $status, string $message): void
    {
        Flight::response()
            ->clearBody()
            ->status($status)
            ->header('Content-Type', 'application/json')
            ->write(json_encode(['error' => $message]))
            ->send();
    }
}