# GD Level Hub — poprawiona wersja

Statyczna aplikacja do Geometry Dash. Otwórz `index.html` w przeglądarce albo opublikuj pliki w GitHub Pages.

## Ważna poprawka
Zakładki **Fajne levele** i **Progression** mają teraz osobne flagi przynależności (`inFajne` oraz `inProgression`).
- Dodanie levela zapisuje go tylko w aktualnie otwartej zakładce.
- Usunięcie usuwa go tylko z aktualnej zakładki.
- Jeśli level jest na obu listach, usunięcie z jednej nie usuwa go z drugiej.
- Po usunięciu z obu list level znika z kolekcji.
- Completed pozostaje oddzielną listą.

## Publikacja
Wgraj `index.html`, `style.css`, `app.js`, `README.md` do repozytorium. GitHub → Settings → Pages → Deploy from a branch → `main` → `/ (root)` → Save.

Dane są przechowywane lokalnie w przeglądarce. Używaj eksportu JSON do tworzenia kopii zapasowej.
