# Neemia Transport · v8

Aplicație pentru transportul grupului de tineret la Neemia Brateiu. Interfața se publică din rădăcina proiectului pe GitHub Pages și folosește proiectul Supabase Neemia Transport. Nu necesită compilare.

## Înscriere

- **Pasager** — completează numele și alege stația. Dacă nu sunt șoferi, poți salva cererea. Când primești un loc, verifică ora și confirmă că vei fi în stație.
- **Șofer** — salvează numele, mașina, locurile oferite și ora plecării. Alege apoi stațiile și orele de preluare. Din „Traseul meu” poți oferi un loc și vedea cine a confirmat. Pasagerii repartizați de administrator trebuie acceptați și de șofer.
- **Administrator** — intră pe pagina `admin.html` cu contul verificat de organizator. Selectează evenimentul, gestionează repartizările, aprobă propunerile de stații și copiază linkul evenimentului pentru grup.

Păstrează același browser pentru a reveni la înscriere. Codul privat de editare rămâne acolo. Fiecare browser poate avea un singur rol la un eveniment. Pentru un test în două roluri folosește două browsere separate. Dacă ai găsit alt transport, apasă „Am găsit alt transport” și confirmă anularea. „Caut alt șofer” păstrează cererea în stație.

Actualizările apar în aplicație cât timp aceasta este deschisă. Înscrierea doar cu numele nu verifică identitatea. Numele prescurtat al șoferului, mașina și ora sunt vizibile celor care selectează stația. Nu introduce adrese de domiciliu, numere de telefon sau alte date sensibile în câmpurile publice.

## Actualizarea de la v7

1. În proiectul Supabase al aplicației v7, verifică evenimentele, înregistrările și utilizatorul de administrare. Pregătește `_database/01_transport_v8.sql` în aceeași tranzacție cu `set local neemia.admin_email = 'organizator@example.org'`, folosind în locul exemplului adresa contului confirmat. Păstrează adresa reală în afara depozitului public. Migrarea se aplică o singură dată. Ea păstrează înscrierile, mută stația șoferului în traseul său și reconstituie locurile vechi în ordine numerică.
2. Rulează `_database/check_transport.sql` ca bloc complet în proiectul cu „Eveniment de test”, Vitro și Moșnei. Testul creează date fictive și încheie tranzacția cu `rollback`. Verifică și faptul că accesul anonim la administrare este refuzat.
3. Publică interfața din rădăcină după ce apelurile `nt_read` și `nt_write` funcționează. Verifică `index.html`, `admin.html` și resursele din `v8/` pe adresa publică.
4. După publicare aplică `_database/02_retire_pilot.sql` pentru a închide accesul direct la date și funcțiile vechi. Verifică din nou înscrierea și anularea. Un browser rămas pe v7 trebuie reîncărcat.

Exemple de rute pentru evenimentul cu identificatorul 2 sunt `?eveniment=2#pasager` și `?eveniment=2#sofer`. Linkul pentru grup se copiază din ecranul evenimentelor. Fontul Outfit este inclus cu licența din `v8/OFL.txt`.
