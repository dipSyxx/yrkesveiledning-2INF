# Karriereveiledning ved Hamar katedralskole

Prototype til halvårsprøven i 2INF H26, laget av Yurii Linetskyi. Bruk fiktive elevopplysninger i skjemaet. På skolen bestilles reelle timer gjennom resepsjonen.

## Kjør lokalt

Bruk Node.js 24 og npm.

```bash
npm ci
npm run dev
```

Åpne [forsiden](http://127.0.0.1:5173/) på adressen Vite viser. På [rådgiveroversikten](http://127.0.0.1:5173/admin/foresporsler) bruker du brukernavnet og det midlertidige passordet fra terminalen. Demoen lagrer forespørsler i `backend/.data/veiledning.sqlite`. Start av demoen oppretter et nytt rådgiverpassord. Lagrede forespørsler blir liggende mellom omstarter.

```bash
npm run check
npm run build
```

| Mappe | Innhold |
|---|---|
| `frontend/src` | React-sider, TypeScript og CSS |
| `frontend/public/brand` | Skolens logo og felles profilfarger |
| `frontend/public/velkommen` | Den statiske velkomstsiden |
| `backend/src` | Express, økter for rådgivere og tilgang til databasen |
| `database` | MariaDB-skjema |
| `deploy` | Konfigurasjon for Apache og systemd |

Logoen er hentet fra [Hamar katedralskoles nettsted](https://www.hamar-katedral.vgs.no/). Grønn (`#009D4F`), mørk grønn (`#005850`) og gråtonene følger [Innlandet fylkeskommunes designmanual, side 16](https://innlandetfylke.no/_f/p1/i48f516d6-f358-428c-a673-9c67c1f4ee0c/designmanual_innlandet_fylkeskommune_august_2022_lav_opplosning.pdf#page=16).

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

Sett `APP_ORIGIN` til den nøyaktige nettadressen som brukes i nettleseren, og fyll inn `DB_PASSWORD` i miljøfilen. Velg et eget passord til rådgiverkontoen og generer hashen i Bash.

```bash
read -rs -p 'Nytt rådgiverpassord: ' veiledning_password
printf '\n'
printf '%s' "$veiledning_password" | npm run --silent hash-password
unset veiledning_password
```

Sett utskriften inn som `ADVISOR_PASSWORD_HASH` i `/etc/veiledning.env`. Bruk passordet du valgte når du logger inn. Ved HTTPS setter API-et `Secure` på øktinformasjonskapselen basert på `APP_ORIGIN`.

```bash
sudo install -d /var/www/veiledning
sudo cp -a frontend/dist/. /var/www/veiledning/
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

Åpne `/velkommen/`, `/veiledning` og `/admin/foresporsler` fra en annen klient i skolens nett. Send inn en testforespørsel, sjekk at den vises etter innlogging, og logg ut.

Kilder til kontaktinformasjon og åpningstider er [skolens rådgivningsside](https://www.hamar-katedral.vgs.no/hovedmeny/for-elever/elevtjenesten-og-ppt/utdannings-og-yrkesradgiver/) og [resepsjonens side](https://www.hamar-katedral.vgs.no/hovedmeny/skolen-var/resepsjonen/). [Apache mod_dir](https://httpd.apache.org/docs/2.4/mod/mod_dir.html) og [Apache mod_proxy](https://httpd.apache.org/docs/2.4/mod/mod_proxy.html) beskriver rutingen.
