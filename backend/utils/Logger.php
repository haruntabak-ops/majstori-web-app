<?php
/**
 * Upis jedne linije po događaju u backend/logs/info.log ili backend/logs/error.log.
 * Mehanizam preuzet iz Campus Events App (Week 11).
 */
class Logger
{
    const INFO_FILE = __DIR__ . '/../logs/info.log';
    const ERROR_FILE = __DIR__ . '/../logs/error.log';

    // Drugi parametar označava namjenski zapis (npr. uspješnu prijavu).
    // Ako ga ne navedemo, zapis ostaje u standardnom obliku kao i ranije.
    public static function info($message, $namjenski = false)
    {
        self::write(self::INFO_FILE, $namjenski ? '*** INFO' : 'INFO', $message);
    }

    // Isti način označavanja koristimo za namjenske zapise o greškama.
    // Middleware i dalje poziva metodu bez drugog parametra.
    public static function error($message, $namjenski = false)
    {
        self::write(self::ERROR_FILE, $namjenski ? '*** ERROR' : 'ERROR', $message);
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
