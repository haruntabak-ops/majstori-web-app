<?php
require_once __DIR__ . '/../utils/Logger.php';
require_once __DIR__ . '/../utils/exceptions.php';

/**
 * Centralna obrada grešaka, po uzoru na Campus Events App (Week 11).
 * Servisne HttpException greške čuvaju svoj status i javnu poruku.
 * Ostale greške vraćaju 500 i opću poruku, bez tehničkih detalja.
 */
class ErrorMiddleware
{
    public function handle(Throwable $e)
    {
        if ($e instanceof HttpException) {
            $status = $e->get_status();
            $poruka = $e->getMessage();

            // Odbijeni zahtjevi (401/403) i eventualni servisni status 500.
            // Greške vanjskog API-ja dodatno bilježi NominatimService.
            if (in_array($status, [401, 403, 500, 503], true)) {
                $this->log($status, $poruka);
            }
        } else {
            $status = 500;
            $poruka = 'Došlo je do greške na serveru. Pokušajte ponovo kasnije.';

            // U logu bilježimo vrstu greške, kod i mjesto nastanka.
            // Ne upisujemo cijeli izuzetak, SQL ili proizvoljne podatke iz poruke.
            $this->log($status, sprintf(
                '%s code=%s (%s:%d)',
                get_class($e),
                $e->getCode(),
                basename($e->getFile()),
                $e->getLine()
            ));
        }

        $this->send_json($status, ['error' => $poruka]);
    }

    public function not_found()
    {
        $this->send_json(404, ['error' => 'Tražena API ruta ne postoji.']);
    }

    private function log($status, $poruka)
    {
        $request = Flight::request();
        $user = Flight::has('user') ? Flight::get('user') : null;

        Logger::error(sprintf(
            '%s %s %d user=%s role=%s %s',
            $request->method,
            parse_url($request->url, PHP_URL_PATH),
            $status,
            $user['id'] ?? '-',
            $user['uloga'] ?? '-',
            $poruka
        ));
    }

    private function send_json($status, $body)
    {
        Flight::response()
            ->clearBody()
            ->status($status)
            ->header('Content-Type', 'application/json')
            ->write(json_encode($body))
            ->send();
    }
}
