# Karriereveiledning ved Hamar katedralskole

Prototype til halvårsprøven i 2INF H26, laget av Yurii Linetskyi. Bruk fiktive elevopplysninger i skjemaet. På skolen bestilles reelle timer gjennom resepsjonen.

## Kjør lokalt

Bruk Node.js 24 og npm.

```bash
npm ci
npm run dev
```

Åpne [forsiden](http://127.0.0.1:5173/) på adressen Vite viser. På [rådgiveroversikten](http://127.0.0.1:5173/admin/foresporsler) kan du bruke `radgiver` for å se alle forespørsler. Logg inn med en av rådgivernes demokontoer for å se bare forespørslene til den rådgiveren. Brukernavnene og de midlertidige passordene vises i terminalen ved oppstart. Demoen lagrer forespørsler i `backend/.data/veiledning.sqlite`. Lagrede forespørsler blir liggende mellom omstarter.

Kjør `npm run format` fra prosjektmappen for å formatere koden med Prettier. Bruk `npm run format:check` for å kontrollere formateringen uten å endre filer.

```bash
npm run format:check
npm run check
npm run build
```

| Mappe                                        | Innhold                                                             |
| -------------------------------------------- | ------------------------------------------------------------------- |
| `frontend/src/main.tsx` og `app/`            | Oppstart av React, ruter, sidetitler og navigering til ankerlenker  |
| `frontend/src/layout`                        | Topptekst, navigasjon, mobilmeny og bunntekst                       |
| `frontend/src/pages`                         | Én side per rute, inkludert feilsiden                               |
| `frontend/src/features/advisors`             | Rådgiverkatalog, søk, kort og kontaktinformasjon                    |
| `frontend/src/features/requests`             | Skjema, valg av rådgiver og bekreftelse                             |
| `frontend/src/features/office`               | Innlogging, øktstatus og liste over forespørsler                    |
| `frontend/src/shared`                        | API-klient, animasjoner og lenker til skolen                        |
| `frontend/src/styles`                        | Felles stiler og import av CSS fra de enkelte mappene               |
| `frontend/public/brand`                      | Skolens logo og felles profilfarger                                 |
| `frontend/public/photos`                     | Portretter fra skolens rådgivningsside                              |
| `frontend/public/velkommen`                  | Den statiske velkomstsiden                                          |
| `backend/src/server.mjs` og `app.mjs`        | Oppstart og avslutning av serveren, Express-ruter og feilbehandling |
| `backend/src/accounts.mjs` og `auth.mjs`     | Innlasting av kontoer, innlogging og økter                          |
| `backend/src/requests.mjs` og `database.mjs` | Validering av forespørsler og lagring i SQLite eller MariaDB        |
| `shared/advisors.json`                       | Felles rådgiverkatalog for frontend og API                          |
| `shared/requestRules.json`                   | Kategorier og lengdegrenser som brukes av både skjemaet og API-et   |
| `database`                                   | MariaDB-skjema og migrering                                         |
| `deploy`                                     | Konfigurasjon for Apache og systemd                                 |

Logoen er hentet fra [Hamar katedralskoles nettsted](https://www.hamar-katedral.vgs.no/). Grønn (`#009D4F`), mørk grønn (`#005850`) og gråtonene følger [Innlandet fylkeskommunes designmanual, side 16](https://innlandetfylke.no/_f/p1/i48f516d6-f358-428c-a673-9c67c1f4ee0c/designmanual_innlandet_fylkeskommune_august_2022_lav_opplosning.pdf#page=16).

## Datamodell

| Felt i `timeforesporsel` | Type i MariaDB            | Innhold                                                      |
| ------------------------ | ------------------------- | ------------------------------------------------------------ |
| `id`                     | `INT`                     | Primærnøkkel som tildeles automatisk                         |
| `navn`                   | `VARCHAR(100)`            | Elevens navn                                                 |
| `epost`                  | `VARCHAR(254)`            | Elevens e-post                                               |
| `kategori`               | `VARCHAR(40)`             | Valgt emne                                                   |
| `opprettet_tid`          | `DATETIME`                | Tidspunktet forespørselen ble lagret                         |
| `radgiver_id`            | `VARCHAR(64)`, valgfritt  | ID fra rådgiverkatalogen. `NULL` betyr generell forespørsel. |
| `melding`                | `VARCHAR(500)`, valgfritt | Melding som eleven kan legge ved                             |

Én rådgiver kan motta flere forespørsler. API-et validerer mottakeren mot katalogen og bruker et databasefilter for rådgiverens innboks. Administratoren ser alle forespørsler, inkludert generelle. Forespørslene vises i innboksen i løsningen.

## Installer på den nye Ubuntu-VM-en

Installer Apache, MariaDB og Node.js 24. Plasser prosjektet i `/opt/yrkesveiledning`, og kjør `npm ci` og `npm run build` i prosjektmappen som brukeren som bygger løsningen. Sørg for at systemd-tjenesten kan lese prosjektfilene. Systemd-filen bruker `/usr/bin/node`. Endre stien hvis Node er installert et annet sted.

Åpne MariaDB administrativt med `sudo mariadb`. Velg et eget passord til databasebrukeren før du kjører SQL.

```sql
CREATE DATABASE veiledning CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'veiledning_app'@'127.0.0.1' IDENTIFIED BY 'BYTT_TIL_EGET_PASSORD';
GRANT SELECT, INSERT ON veiledning.* TO 'veiledning_app'@'127.0.0.1';
```

Last inn skjemaet og opprett miljøfilen som root fra prosjektmappen.

```bash
sudo mariadb veiledning < database/schema.sql
sudo install -m 600 backend/.env.example /etc/veiledning.env
```

Sett `APP_ORIGIN` til den nøyaktige nettadressen som brukes i nettleseren, og fyll inn `DB_PASSWORD` i miljøfilen. Bruk et eget passord for hver konto og generer hashene i Bash.

```bash
read -rs -p 'Nytt rådgiverpassord: ' veiledning_password
printf '\n'
printf '%s' "$veiledning_password" | npm run --silent hash-password
unset veiledning_password
```

Sett administratorens hash i `ADVISOR_PASSWORD_HASH`. `ADVISOR_USERNAME` er administratorens brukernavn. Sett de fem demokontoene på én linje i `ADVISOR_ACCOUNTS_JSON` i `/etc/veiledning.env`. Bruk én oppføring med eget brukernavn og egen hash for hver ID i katalogen. Eksempelet viser formatet for én oppføring.

```dotenv
ADVISOR_ACCOUNTS_JSON='[{"radgiverId":"thomas-borthne-skattum","username":"demo-thomas","passwordHash":"<hash>"}]'
```

Ved HTTPS setter API-et `Secure` på øktinformasjonskapselen basert på `APP_ORIGIN`.

```bash
sudo install -d /var/www/veiledning
sudo cp -a frontend/dist/. /var/www/veiledning/
sudo chmod -R a+rX /var/www/veiledning
sudo install -m 644 deploy/veiledning.service /etc/systemd/system/veiledning.service
sudo systemctl daemon-reload
sudo systemctl enable --now veiledning
sudo install -m 644 deploy/veiledning.conf /etc/apache2/sites-available/veiledning.conf
sudo a2enmod proxy proxy_http headers
sudo a2dissite 000-default
sudo a2ensite veiledning
sudo apache2ctl configtest
sudo systemctl reload apache2
```

Apache leverer de bygde sidene og sender `/api/` til Express på 127.0.0.1. Velkomstsiden viser IP-adressen når den åpnes via serverens IP. Hvis den åpnes via et DNS-navn, kan du skrive VM-ens IP i `frontend/public/velkommen/server.js` før bygging.

### Oppgrader en eksisterende VM

Ta en sikkerhetskopi av databasen før migrering. Kjør migreringen som MariaDB-administrator, og legg demokontoene til i den eksisterende miljøfilen. Appens databasebruker beholder `SELECT` og `INSERT`. Migreringen bevarer tidligere forespørsler som generelle.

```bash
sudo sh -c 'umask 077; mariadb-dump --single-transaction veiledning > "/root/veiledning-før-rådgivere-$(date +%Y%m%d-%H%M%S).sql"'
sudo mariadb veiledning < database/migrations/001_advisor_requests.sql
```

Bygg og kopier frontend som ovenfor, og start `veiledning` på nytt etter at kildefilene og miljøfilen er på plass. Bruk `systemctl is-active veiledning` og `/api/health` for å kontrollere tjenesten. Send en generell og to adresserte testforespørsler med fiktive data. Kontroller at hver rådgiver ser sitt eget innhold, at administratoren ser alle, og at utlogging skjuler innboksen.

Portrettene og rådgivernes kontaktinformasjon kommer fra [skolens rådgivningsside](https://www.hamar-katedral.vgs.no/hovedmeny/for-elever/elevtjenesten-og-ppt/utdannings-og-yrkesradgiver/). Åpningstidene kommer fra [resepsjonens side](https://www.hamar-katedral.vgs.no/hovedmeny/skolen-var/resepsjonen/). [Apache mod_dir](https://httpd.apache.org/docs/2.4/mod/mod_dir.html) og [Apache mod_proxy](https://httpd.apache.org/docs/2.4/mod/mod_proxy.html) beskriver rutingen.
