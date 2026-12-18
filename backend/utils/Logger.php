<?php

class Logger
{
    public static function info(string $message): void
    {
        self::write('info.log', 'INFO', $message);
    }

    public static function error(string $message): void
    {
        self::write('error.log', 'ERROR', $message);
    }

    private static function write(string $file, string $level, string $message): void
    {
        $time = date('Y-m-d H:i:s');
        $path = __DIR__ . '/../logs/' . $file;
        $line = "[$time] $level $message" . PHP_EOL;

        error_log($line, 3, $path);
    }
}