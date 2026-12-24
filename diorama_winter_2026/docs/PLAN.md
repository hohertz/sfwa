# Verbesserungsplan: Winter-Diorama (`alpine-diorama.html`)

Analyse vom 21.12.2026. Phase 1 bis 3 wurden am 22.12.2026 umgesetzt; Befunde und Zeilenangaben beschreiben den Stand davor.

## 1. Ausgangslage

Eine einzelne HTML-Datei (ca. 2.600 Zeilen) mit three.js r160 vom CDN. Alle Modelle, Texturen und Klänge werden im Code erzeugt. Enthalten sind Glasglocke mit Sockel, Hütte, Tannen, Teich, Rentiere, Doppeldecker mit Banner, Schneefall, Tag/Nacht-Regler, Nachthimmel und eine Klanglandschaft.

**Stärken:** keine Asset-Dateien, zusammengefasste Geometrie bei Tannen und Schilf, eigene Kamerasteuerung mit Touch und Tastatur, Rücksicht auf `prefers-reduced-motion`, liebevolle Details (Schattenzweige, Eiszapfen, Wetterdynamik im Klang).

**Messwerte** (Testfenster 295×685, DPR 2, eingebauter Browser): 60 FPS, **658 Draw Calls**, ca. 184.000 Dreiecke, 349 Mesh-/Sprite-/Punkt-Objekte, 305 Geometrien.

**Nicht geprüft:** Querformat/Desktop, schwache und mobile Geräte, andere Browser. Der Klang wurde nur anhand des Codes beurteilt, nicht angehört.

## 2. Befunde

Zeilenangaben beziehen sich auf den aktuellen Stand.

### 2.1 Fehler

| # | Befund | Stelle | Nachweis |
|---|---|---|---|
| F1 | **Rentiere, Rauch und Laternenflackern stehen praktisch still.** Die Schleife ruft `u(dt, t)` auf, diese drei Updater erwarten aber `(t)` und rechnen deshalb mit der Frame-Dauer statt mit der Zeit. | 1062, 1092, 1559, 2582 | Im Browser gemessen |
| F2 | **Tone Mapping und Belichtung sind wirkungslos.** Die Szene wird in ein Render-Target gezeichnet, dort wendet three.js kein Tone Mapping an. `ACESFilmic`, Belichtung 1.7 und die Tag/Nacht-Belichtung tun nichts. | 237–238, 1979, 2441–2494 | Belichtung 0.1 und 5 ergeben das gleiche Bild |
| F3 | **Farbraum am Ende falsch:** Der Post-Shader gibt lineare Werte ohne sRGB-Umwandlung aus. Das Bild ist dadurch in den Schatten viel zu dunkel. Der Himmel kompensiert das zufällig durch eigene Kodierung (Z. 425). | 2455–2493 | three.js-Quellcode, passt zu den Screenshots |
| F4 | **Banner-Schrift ist von einer Seite spiegelverkehrt** (`DoubleSide` mit nur einer Textur). | 1743–1753 | Im Screenshot sichtbar |
| F5 | Das Licht des Dachfensters wird tagsüber nicht gedimmt (bleibt 2.4 statt 0.3). Das Laternenlicht ebenfalls nicht. | 990, 1063 | Dachfenster gemessen |
| F6 | Punktgrößen von Sternen und Glitzern ignorieren die Pixeldichte. Sie wirken auf Retina halb so groß und springen beim Qualitätswechsel. | 458, 811 | Code |
| F7 | Die Nickbewegung des Flugzeugs kippt um die Weltachse statt um die Flugzeugachse (Euler-Reihenfolge). | 1711–1713 | Code |
| F8 | Schneeflocken fallen durch Hüttendach und Bäume und tauchen mitten in der Luft neu auf. | 1796, 1835 | Code |
| F9 | Scheitert das Laden vom CDN, erscheint „WebGL unavailable“. | 185–190, 215–218 | Im Browser beobachtet |

### 2.2 Technik: Codequalität und Performance

- **Struktur:** `initDiorama` ist eine einzige Funktion mit rund 2.300 Zeilen. Module hängen über gemeinsame Variablen und `window.__post` zusammen.
- **Uneinheitliche Updater-Signatur** (Ursache von F1).
- **Debug-Haken** (`__viewState`, `__stats`, `__audioLevel`, `__audioState`, `__natureEvents`) sind immer aktiv. Die FPS-Anzeige ist immer sichtbar.
- **Magische Zahlen** für Positionen, Farben und Zeiten sind über die Datei verteilt.
- **Aufräumen:** zwei Holzstapel an der Hütte (1010 und 1040), doppeltes Messing-Material (571/657), veraltete Kommentare (231, 501, 1105), CSS-Klasse `hud__card--collapsed` ohne Regel.
- **Zufall ohne Seed:** Die Landschaft sieht bei jedem Laden anders aus, gute Kompositionen und Fehler sind nicht reproduzierbar.
- **Draw Calls:** Hütte, Flugzeug, Steine, Äste und Steg bestehen aus vielen Einzel-Meshes. `logMat()` erzeugt bei jedem Aufruf ein neues Material.
- **Lichter:** 6 Punktlichter plus 4 weitere Lichtquellen belasten jeden Pixel.
- **Schatten:** 4096er-Map wird in jedem Frame neu berechnet. `shadow.radius` wirkt bei `PCFSoftShadowMap` nicht.
- **Doppeltes Antialiasing:** MSAA am Canvas und am Render-Target, nur letzteres bringt etwas.
- **Schneefall** (1.800 Flocken) läuft auf der CPU.
- **Qualitätsanpassung** senkt nur die Pixeldichte, nur einmal. Bei DPR 1 bewirkt sie nichts.
- **Robustheit:** keine Behandlung von `webglcontextlost`, Tab-Wechsel oder geänderter Pixeldichte. Der Ton läuft im Hintergrund-Tab weiter.
- **CDN:** kein Integritäts-Check (SRI). Der genutzte `three.min.js`-Build wird in neueren Versionen nicht mehr angeboten.

### 2.3 Optik

- Sockel, Hüttenwände und Rentiere versinken fast in Schwarz (vor allem Folge von F2/F3).
- Die Fenster sind nachts flaches, grelles Gelb ohne Glühen.
- Der Tilt-Shift-Filter hat zu wenige Abtastpunkte: Sterne und Flocken zerfallen in Punktmuster. Das Fokusband ist bildschirmfest und folgt dem Motiv nicht.
- Tannen wirken wie gestapelte Kegel, die grauen Spitzen wie Hütchen.
- Der Rauch ist tagsüber dunkel und schmutzig.
- Der Teich ist eine flache blaue Fläche mit wenig Uferzeichnung, das Schilf wirkt wie dunkle Stäbe.
- Im Hochformat bleibt viel leere Fläche über und unter der Glocke.
- Es gibt keine Dämmerung: Der Regler blendet linear zwischen Nacht und Tag, die Sonne verändert dabei ihren Stand nicht.
- Weihnachtlich ist fast nur das Banner. Lichterkette, geschmückter Baum o. Ä. fehlen.

### 2.4 Akustik

- Gute Basis: Wind in Stereo, Grollen, Heulen, Schneerauschen, Motor, Tierstimmen mit Hall.
- Rausch-Schleifen sind nur 2,3–3,1 s lang: hörbare Wiederholung und mögliches Knacken an der Nahtstelle sind zu erwarten.
- Kein Lautstärkeregler, kein Limiter.
- Der Klang reagiert nicht auf den Zoom. Nur das Flugzeug ist räumlich mit der Szene verbunden.
- Der Motor liegt sehr tief (43–86 Hz, Tiefpass 250 Hz) und dürfte auf Laptop- und Handylautsprechern kaum hörbar sein.
- Es fehlen Klänge zur Hütte (Kaminfeuer), zu den Rentieren (Glöckchen, Schnauben) und optional Musik.
- Die Wahl von „Ambient Sound“ wird nicht gespeichert.

## 3. Vorgehen

1. **Phase 1, Fehler:** kleine, klar abgegrenzte Korrekturen.
2. **Phase 2, Rendering-Pipeline:** muss vor jeder Farb- oder Lichtarbeit kommen, weil sich das Bild dabei deutlich ändert.
3. **Phase 3, Technik:** Aufräumen und Performance, ohne sichtbare Änderung.
4. **Phase 4, Optik.**
5. **Phase 5, Akustik.**
6. **Phase 6, Abschlussprüfung.**

Annahmen: Es bleibt bei **einer** HTML-Datei ohne Build-Schritt und ohne Asset-Dateien. Vor Phase 1 wird eine Sicherungskopie oder ein Git-Repository angelegt (derzeit keines vorhanden).

## 4. Aufgabenliste

Priorität: **P1** wichtig, **P2** sinnvoll, **P3** Kür. Aufwand: **S** klein, **M** mittel, **L** groß.

### Phase 0: Vorbereitung

- [ ] **0.1** (P1, S) Git-Repository anlegen und Ausgangsstand committen. *(Repository angelegt, Ausgangsstand nur vorgemerkt: Git-Name/E-Mail fehlen.)*
- [ ] **0.2** (P1, S) Referenz-Screenshots erstellen: Nacht, Tag, Nahansicht, Hoch- und Querformat.

### Phase 1: Fehlerbehebung

- [x] **1.1** (P1, S) Updater für Laterne, Rauch und Herde auf `(dt, t)` umstellen (F1).
  *Fertig, wenn:* Rauch steigt, Rentiere bewegen sich, Laterne flackert.
- [x] **1.2** (P1, M) Danach die Rentier-Animation überarbeiten: Die Beine schwingen im Stand. Stattdessen ruhiges Stehen, Kopf zum Grasen senken, gelegentliches Scharren.
- [x] **1.3** (P1, S) Banner aus zwei Flächen (Vorder- und Rückseite) aufbauen, Schrift beidseitig lesbar (F4). Normalen beim Flattern mitrechnen.
- [x] **1.4** (P1, S) Dachfenster- und Laternenlicht an den Tag/Nacht-Regler anschließen (F5).
- [x] **1.5** (P2, S) Punktgrößen mit der Pixeldichte skalieren (F6).
- [x] **1.6** (P2, S) Rotationsreihenfolge des Flugzeugs auf `YXZ` setzen und Schräglage prüfen (F7).
- [x] **1.7** (P2, S) Eigene Fehlermeldung für CDN-Ausfall mit „Erneut laden“ (F9).
- [x] **1.8** (P2, M) Schnee: Neustart am oberen Glockenrand, Auftreffen auf Dach und Bäume über eine einmalig berechnete Höhenkarte (F8).

### Phase 2: Rendering-Pipeline

- [x] **2.1** (P1, M) In linearem HDR-Target rendern (`HalfFloatType`), im Post-Shader Tone Mapping und sRGB-Ausgabe anwenden (F2, F3).
  *Fertig, wenn:* Die Belichtung sichtbar wirkt. *(Umgesetzt mit eigener Tonkurve statt ACES, damit die Himmelsfarben unverändert bleiben.)*
- [x] **2.2** (P1, S) Die manuelle Gamma-Korrektur im Himmel-Shader entfernen. Alle eigenen Shader (Sterne, Aurora, Glocke, Glitzern) auf den Farbraum prüfen.
- [x] **2.3** (P1, L) Lichter, Belichtung, Nebel und Materialfarben für Tag und Nacht neu abstimmen (mit 0.2 vergleichen).
- [x] **2.4** (P2, S) `antialias` am Canvas abschalten, MSAA nur im Render-Target.

### Phase 3: Codequalität und Performance

- [x] **3.1** (P1, S) Einheitliche Updater-Signatur, per kurzem Kommentar festgehalten.
- [x] **3.2** (P2, M) Tote und doppelte Teile entfernen: zweiter Holzstapel, doppeltes Material, alte Kommentare, ungenutzte Klasse.
- [x] **3.3** (P2, M) Zentrales Konfigurationsobjekt (Bannertext, Farben, Positionen, Mengen).
- [x] **3.4** (P2, L) `initDiorama` in Funktionen je Modul aufteilen (`createCabin(ctx)`, `createTrees(ctx)`, …), `window.__post` durch normale Referenz ersetzen.
- [x] **3.5** (P2, S) Zufallsgenerator mit Seed (optional per URL, `?seed=24`).
- [x] **3.6** (P2, S) Debug-Haken und FPS-Anzeige nur mit `?debug`.
- [x] **3.7** (P1, M) Statische Meshes mit `mergeParts` zusammenfassen (Hütte, Steine, Äste, Steg, Flugzeugkörper), Materialien wiederverwenden.
  *Ziel:* unter 150 Draw Calls. *(Erreicht: 118, in Frames ohne Schattenberechnung 69.)*
- [x] **3.8** (P2, M) Punktlichter von 6 auf 2–3 reduzieren, Fensterschein über Emissive und Lichtflecken im Schnee.
- [x] **3.9** (P2, M) Schatten seltener aktualisieren und Auflösung je Gerät wählen (2048 mobil).
- [x] **3.10** (P3, M) Schneefall in den Vertex-Shader verlegen (mit 1.8 abstimmen).
- [x] **3.11** (P2, M) Qualitätsstufen (Pixeldichte, Schatten, Unschärfe, Flockenzahl) statt einmaliger Absenkung.
- [x] **3.12** (P2, S) `visibilitychange` (Ton und Ereignisse pausieren), `webglcontextlost`, Wechsel der Pixeldichte behandeln.
- [x] **3.13** (P3, M) three.js auf eine aktuelle Version als ES-Modul mit Import Map und Integritätsprüfung heben.

### Phase 4: Optik und Ästhetik

- [x] **4.1** (P1, M) Tilt-Shift verbessern (mehr Abtastpunkte oder zweistufige Unschärfe), Fokus auf die Bildschirmposition der Szenenmitte legen. Keine Punktmuster mehr.
- [x] **4.2** (P1, M) Dezentes Bloom für Fenster, Laterne, Mond und Lichterkette, warme Fensterfarbe mit leichtem Verlauf.
- [x] **4.3** (P1, S) Kamera und Bildausschnitt: im Hochformat Glocke größer und mittiger, im Querformat (16:10) wird sie oben und unten angeschnitten.
- [x] **4.4** (P2, S) Sockel und Namensschild aufhellen: helle Eichenmaserung, Metallteile mit Umgebungsspiegelung (auf Wunsch silbern statt Messing).
- [x] **4.5** (P2, M) Weihnachtsdetails: weiße Lichterkette am Dach, Baum nur mit weißen Lichtern und weiß leuchtendem Stern, Kranz mit silbernem Schmuck an der Tür (Schneemann auf Wunsch entfernt).
- [x] **4.6** (P2, M) Dämmerung als dritte Stützstelle im Regler (orange/rosa), Sonne und Mond auf Bahnen.
- [x] **4.7** (P2, M) Tannen natürlicher: unregelmäßigere Äste, weichere Schneeauflage, keine Hütchenspitzen.
- [x] **4.8** (P2, S) Rauch: Farbe je Tageszeit, weichere Puffs.
- [x] **4.9** (P2, M) Teich: Eisrand, Spiegelung oder sanfte Wellen, Schilf heller und buschiger.
- [x] **4.10** (P3, M) Spuren im Schnee und ein Weg von der Tür zum Steg.
- [x] **4.11** (P3, M) Schneekugel-Effekt: Doppeltipp oder Button wirbelt den Schnee auf (Geste mit dem Kamera-Reset abstimmen). *(Auf Wunsch wieder entfernt; dafür Schalter „Biplane“.)*

### Phase 5: Akustik

- [x] **5.1** (P1, S) Lautstärkeregler und `DynamicsCompressor` als Limiter.
- [x] **5.2** (P1, S) Rauschpuffer auf 10 s oder mehr verlängern und Nahtstelle überblenden.
- [x] **5.3** (P2, S) Motor mit Obertönen (150–600 Hz) ergänzen, Lautstärke nach Abstand zur Kamera.
- [x] **5.4** (P2, M) Kaminfeuer-Knistern an der Hütte, räumlich über `PannerNode`, lauter beim Heranzoomen.
- [x] **5.5** (P2, M) Schnauben der Rentiere, an die Animation gekoppelt (Glöckchen auf Wunsch entfernt).
- [x] **5.6** (P2, S) Tag- und Nachtklang stärker trennen (Vögel nur am Tag, Eule nur nachts).
- [x] **5.7** (P3, L) Optionale synthetische Spieluhr-Melodie (gemeinfreies Weihnachtslied), eigener Schalter.
- [x] **5.8** (P3, S) Lautstärke und Schalterstellungen in `localStorage` merken. Ton startet weiterhin erst nach einer Nutzeraktion.
- [ ] **5.9** (P1, S) Alle Klänge anhören und die Pegel auf Kopfhörer, Laptop und Handy abstimmen. *(Offen: Pegel sind nur gemessen und grob abgeglichen, das Probehören steht aus.)*

### Phase 6: Abschlussprüfung

- [x] **6.1** (P1, S) Vorher/Nachher-Screenshots mit 0.2 vergleichen. *(Aus `stand-original` erzeugt, da 0.2 offen blieb.)*
- [ ] **6.2** (P1, M) Test in Chrome, Safari, Firefox und auf mindestens einem Smartphone. *(Offen: geprüft sind Chromium, WebKit, Firefox und emulierte Smartphones; echtes Chrome, Safari und ein echtes Handy fehlen.)*
- [x] **6.3** (P2, S) FPS und Draw Calls erneut messen (Ziel: stabile 60 FPS auf Mittelklassegeräten). *(Sichtbares Fenster, 2880×1600 Pixel, MacBook Air M5: 60 FPS. Draw Calls nach der Optimierung 57–81 (vorher 109–202), Ziel von 150 aus 3.7 eingehalten. Kein Mittelklassegerät getestet.)* *Zusätzlich optimiert: Schattenkarte 2048 statt 4096, ein Fensterlicht statt zwei, Ambient-Quellen pausieren bei reiner Spieluhr, Bildratenbegrenzung auf Hochfrequenzdisplays.*
- [x] **6.4** (P2, S) Barrierefreiheit: Tastaturbedienung, reduzierte Bewegung, Kontraste, Sprachauszeichnung (`lang`) passend zum deutschen Bannertext. *(Tastatur, reduzierte Bewegung, Kontrast (mind. 5:1 im Bedienfeld am Tag) geprüft; Banner-Text mit `lang="de"` beschrieben.)*

## 5. Empfehlung für den schnellsten Gewinn

Aufgaben **1.1, 1.3, 1.4** sind klein und beheben deutlich sichtbare Fehler. Danach **2.1–2.3**: Das ist der größte Hebel für die Bildqualität.
