<?php
use OpenApi\Attributes as OA;

/*
 * OpenAPI dokumentacija za rest/routes/AuthRoutes.php.
 * Po uzoru na Campus Events App; metode klase služe samo kao nosioci atributa.
 */
class AuthPaths
{
    #[OA\Post(
        path: '/prijava',
        tags: ['autentikacija'],
        summary: 'Prijava korisnika i izdavanje JWT tokena',
        security: [],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['email', 'lozinka'],
                properties: [
                    new OA\Property(property: 'email', type: 'string', format: 'email', example: 'korisnik@primjer.ba'),
                    new OA\Property(property: 'lozinka', type: 'string', format: 'password', example: 'PrimjerLozinka123')
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: 'Korisnik i JWT token',
                content: new OA\JsonContent(ref: '#/components/schemas/AuthResponse')),
            new OA\Response(response: 400, description: 'Nedostaju ili nisu ispravnog oblika podaci za prijavu',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 401, description: 'Neispravan email ili lozinka',
                content: new OA\JsonContent(ref: '#/components/schemas/Error'))
        ]
    )]
    public function postPrijava() {}

    #[OA\Get(
        path: '/auth/me',
        tags: ['autentikacija'],
        summary: 'Dohvat trenutno prijavljenog korisnika',
        security: [['bearerAuth' => []]],
        responses: [
            new OA\Response(response: 200, description: 'Korisnik bez hasha lozinke',
                content: new OA\JsonContent(ref: '#/components/schemas/Korisnik')),
            new OA\Response(response: 401, description: 'Nedostajući, neispravan ili istekao JWT token',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 404, description: 'Korisnik više ne postoji',
                content: new OA\JsonContent(ref: '#/components/schemas/Error'))
        ]
    )]
    public function getAuthMe() {}

    #[OA\Put(
        path: '/promjena-lozinke',
        tags: ['autentikacija'],
        summary: 'Promjena vlastite lozinke',
        description: 'Potreban je ispravan JWT. ID računa se određuje iz tokena; provjeravaju se stara lozinka, nova lozinka i njena potvrda.',
        security: [['bearerAuth' => []]],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['stara_lozinka', 'nova_lozinka', 'potvrda_lozinke'],
                properties: [
                    new OA\Property(property: 'stara_lozinka', type: 'string', format: 'password'),
                    new OA\Property(property: 'nova_lozinka', type: 'string', format: 'password'),
                    new OA\Property(property: 'potvrda_lozinke', type: 'string', format: 'password')
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: 'Korisnički račun bez hasha',
                content: new OA\JsonContent(ref: '#/components/schemas/Korisnik')),
            new OA\Response(response: 400, description: 'Neispravni podaci ili lozinka',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 401, description: 'Nedostajući, neispravan ili istekao JWT token',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 404, description: 'Korisnik nije pronađen',
                content: new OA\JsonContent(ref: '#/components/schemas/Error'))
        ]
    )]
    public function putPromjenaLozinke() {}

}
