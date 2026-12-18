<?php
/**
 * Upis jedne linije po događaju u backend/logs/info.log ili backend/logs/error.log.
 * Mehanizam preuzet iz Campus Events App (Week 11).
 */
class Logger
{
    const INFO_FILE = __DIR__ . '/../logs/info.log';
    const ERROR_FILE = __DIR__ . '/../logs/error.log';

    public static function info($message)
    {
        self::write(self::INFO_FILE, 'INFO', $message);
    }

    public static function error($message)
    {
        self::write(self::ERROR_FILE, 'ERROR', $message);
    }

    private static function write($file, $level, $message)
    {
        // Problem s log fajlom ne smije zaustaviti obradu HTTP zahtjeva.
        if (!is_dir(dirname($file))) {
            @mkdir(dirname($file), 0775, true);
        }

        // Sprječavamo da tekst jednog događaja napravi dodatne linije u logu.
        $message = str_replace(["\r", "\n"], ' ', $message);
        $line = sprintf("[%s] %s %s%s", date('Y-m-d H:i:s'), $level, $message, PHP_EOL);

        // FILE_APPEND dodaje novu liniju; LOCK_EX sprečava miješanje istovremenih upisa.
        @file_put_contents($file, $line, FILE_APPEND | LOCK_EX);
    }
}
