# Winter Diorama

![Das Winter Diorama bei Nacht: Blockhütte, Tannen, Rentiere und Namensschild unter der Glasglocke](diorama_winter_2026.jpeg)

Eine verschneite Alpenlandschaft unter einer Glasglocke, in 3D im Browser: Blockhütte, Tannenwald, Teich mit Steg, Rentiere, Enten und auf Wunsch ein roter Doppeldecker mit Weihnachtsgruß. Alle Modelle, Texturen und Klänge werden im Code erzeugt. Es gibt keine Bild- oder Audiodateien. Zum Ansehen ist kein Build-Schritt nötig.

## Starten

`diorama_winter_2026.html` in einem aktuellen Browser mit WebGL öffnen. Für die 3D-Bibliothek (three.js 0.188.0, per CDN) wird eine Internetverbindung benötigt. Bis die Szene bereit ist, erscheint eine Ladeanzeige.

**Zum Ton:** „Ambient Sound“ ist eingeschaltet, Browser erlauben Audio aber erst nach einer Aktion. Der Ton startet mit dem ersten Klick, Tippen oder Tastendruck. Bis dahin steht oben ein Hinweis.

### Minifizierte Variante

```sh
npm run minify
```

Erzeugt `diorama_winter_2026.min.html` im Hauptordner und kopiert sie nach `index.html`. Die Datei verhält sich wie die Quelle und lädt three.js ebenfalls per CDN. `npm run build` erzeugt sie mit.

### Eine Datei zum Verschicken

```sh
npm install     # einmalig
npm run build
```

Das Ergebnis liegt unter `dist/diorama_winter_2026.html` (rund 260 KB). Darin stecken die Szene und three.js, minifiziert und komprimiert. Die Datei braucht keine Internetverbindung und entpackt sich beim Öffnen selbst im Browser. Dafür ist `DecompressionStream` nötig (ab iOS 16.4 und in aktuellen Versionen von Chrome, Edge und Firefox).

Geändert wird immer nur `diorama_winter_2026.html`, danach neu bauen. Die Dateien in `dist/`, `diorama_winter_2026.min.html` und `index.html` nicht von Hand bearbeiten. Für die Skripte in `scripts/` muss Node.js installiert sein.

## Bedienung

### Kamera

| Aktion | Maus / Touch | Tastatur* |
|---|---|---|
| Drehen und neigen | Ziehen | Pfeiltasten (mit `Shift` in größeren Schritten) |
| Zoomen | Mausrad / zwei Finger | `+` und `-` |
| Ansicht zurücksetzen (Blick auf die Mitte des Namensschilds, von dort dreht die Auto-Rotation weiter) | Doppelklick | `Home` oder `0` |

\* Die Tasten wirken, wenn die 3D-Ansicht den Fokus hat (anklicken oder mit `Tab` anwählen).

### Bedienfeld

| Element | Standard | Wirkung |
|---|---|---|
| **Auto-Rotation** | ein | Dreht das Diorama langsam. |
| **Biplane** | aus | Zeigt den Doppeldecker mit Banner. Sein Motor ist zu hören, wenn auch „Ambient Sound“ eingeschaltet ist. |
| **Snowfall** | ein | Schneefall unter der Glocke. |
| **Ambient Sound** | ein | Wind, Schneefall, Kaminfeuer, Tiere und Motor. |
| **Music Box** | aus | Spieluhr mit „Stille Nacht“. |
| **Volume** | 100 % | Gesamtlautstärke. |
| **Night · Dusk · Day** | Nacht | Stufenloser Übergang von Nacht über Abenddämmerung zum Tag. |

Die Schalter lassen sich auch über ihren Namen betätigen. Schalter und Lautstärke bleiben bis zum nächsten Besuch gespeichert, die Tageszeit nicht. Das Bedienfeld lässt sich jederzeit über den Pfeil neben der Überschrift ein- und ausklappen. Auf schmalen oder flachen Bildschirmen (Handy) ist der Knopf mit „Controls“ bzw. „Hide“ beschriftet, und das Feld ist anfangs eingeklappt.

## Was es zu sehen gibt

### Die Szene

- **Blockhütte** aus Rundstämmen mit Steinsockel, Schneedach, Eiszapfen, warm leuchtenden Fenstern, flackernder Laterne, Holzstapel und Rauch aus dem Kamin
- **Weihnachtsschmuck:** funkelnde weiße Lichter an der Hütte, Türkranz mit silberner Schleife und eine geschmückte Tanne mit sich drehendem Stern
- **Tannenwald** mit Schnee auf den Ästen
- **Teich** mit Eisrand, Holzsteg und Schilf
- **Stockenten:** ein Erpel und eine Ente schaukeln zwischen dem Schilf
- **Rentierfamilie:** ein Männchen mit großem Geweih, ein Weibchen mit kleinerem Geweih und ein Kalb
- **Spuren im Schnee:** ein Weg von der Hütte zum Steg und Tierfährten, dazu Steine und Äste
- **Sockel aus dunklem Holz** im Ton des Stegs mit Silberringen, Glasglocke mit Silberknauf und Namensschild „Winter Diorama · 2026“ (an der Sockelwand gegenüber der Hüttentür)

### Extras und kleine Überraschungen

- **Sternschnuppen:** von Nacht bis Abenddämmerung etwa alle 6 bis 14 Sekunden, jeweils nur knapp eine Sekunde lang
- **Polarlicht:** ein zartes grün-blaues Band, das langsam auftaucht, seine Form ändert und wieder verschwindet (vor allem nachts)
- **Funkelnde Sterne** und glitzernde Kristalle auf dem Schnee
- **Mond und Sonne:** Sie wandern langsam über den Himmel, die Schatten wandern mit. Beim Schieben Richtung Tag geht der Mond unter und die Sonne auf.
- **Lebendige Rentiere:** Sie schauen sich um, senken den Kopf zum Grasen, scharren mit dem Huf und schnauben manchmal.
- **Doppeldecker:** fliegt mit drehendem Propeller und Pilot Runden unter der Glocke und zieht ein flatterndes Banner mit „Merry Christmas“ (Schalter „Biplane“)
- **Schneeflocken**, die bis auf Dächer, Bäume und Boden fallen
- **Miniatur-Look:** Unschärfe oben und unten (Tilt-Shift), Leuchtschein um Lichter, leichte Randabdunklung und Filmkorn

## Was es zu hören gibt

Alle Klänge werden live synthetisiert. Die Geräusche aus der Szene sind räumlich: Beim Drehen und Zoomen ändern sich Richtung und Lautstärke.

### Dauerklänge

| Klang | Beschreibung |
|---|---|
| **Wind** | unregelmäßige Böen in Stereo, nachts etwas kräftiger |
| **Pfeifen** | nur bei starken Böen |
| **Grollen** | tiefer Bergwind, vor allem nachts |
| **Schneefall** | ganz leises Flüstern, mit eingeschaltetem Schneefall deutlicher |
| **Kaminfeuer** | Prasseln, Knistern und Knacken an der Hütte; beim Heranzoomen lauter |
| **Doppeldecker** | Sternmotor mit Propellerschlag; näher ist er lauter und heller, die Tonhöhe ändert sich beim Vorbeiflug leicht (nur mit „Biplane“ und „Ambient Sound“) |

### Einzelne Ereignisse

Tierstimmen und Knarzen kommen zufällig und mit Pausen. Welche zu hören sind, hängt von der Tageszeit ab.

| Klang | Nacht | Dämmerung | Tag |
|---|:-:|:-:|:-:|
| Waldkauz | ✓ | | |
| Fuchs (Bellen) | ✓ | ✓ | |
| Krähe | | ✓ | ✓ |
| Enten (vom Teich) | | ✓ | ✓ |
| Kohlmeise und Gimpel | | | ✓ |
| Specht (Trommeln) | | | ✓ |
| Ast knarzt unter Schnee, etwas Schnee rutscht ab | ✓ | ✓ | ✓ |

Dazu kommt das **Schnauben der Rentiere**, passend zu ihrer Bewegung.

### Spieluhr

„Stille Nacht“ (F. X. Gruber, 1818) mit metallischem Zungenklang. Sie hat einen eigenen Schalter und läuft auch ohne „Ambient Sound“.

## Komfort und Technik

- **Automatische Qualität:** Läuft die Darstellung dauerhaft zu langsam, werden Auflösung, Schatten, Effekte und Flockenzahl reduziert.
- **Hintergrund-Tab:** Der Ton pausiert.
- **Bildrate:** Auf Displays mit mehr als etwa 115 Hz wird höchstens mit rund 60 Bildern pro Sekunde gerendert, um Akku zu sparen. Bei 90 Hz bleibt die volle Rate erhalten.
- **Ton-Vorbereitung:** Die Klänge werden nach dem Laden im Leerlauf vorbereitet, damit der erste Klick sie ohne Verzögerung startet.
- **Weniger Bewegung:** Ist im System „Bewegung reduzieren“ eingestellt, laufen die Animationen stark verlangsamt, und die Auto-Rotation ist anfangs aus.
- **Fehlerfälle:** Fehlt WebGL, lädt die 3D-Bibliothek nicht, scheitert der Aufbau der Szene oder geht der Grafikkontext verloren, erscheint eine Meldung.

### Optionen in der Adresszeile

| Option | Wirkung |
|---|---|
| `?seed=123` | andere Anordnung der zufällig verteilten Bäume, Steine und Äste; Hütte, Teich und von Hand gesetzte Tannen bleiben (Standard: 24) |
| `?quality=0` / `1` / `2` | Start mit hoher, mittlerer oder niedriger Qualität |
| `?debug` | zeigt die Bildrate (FPS) an |

Mehrere Optionen werden mit `&` verbunden, zum Beispiel `diorama_winter_2026.html?seed=7&debug`.

Der Block `CONFIG` in `diorama_winter_2026.html` sammelt die wichtigsten Stellschrauben: Texte auf Banner und Namensschild, Anzahlen (etwa Bäume und Schneeflocken), die Positionen von Hütte, Herde und Teich, die Qualitätsstufen sowie die Farben und Lichtstärken für Nacht, Dämmerung und Tag.

## Dateien

| Datei / Ordner | Inhalt |
|---|---|
| `diorama_winter_2026.html` | die Anwendung (Quelle) |
| `diorama_winter_2026.min.html` | minifizierte Variante (erzeugt) |
| `index.html` | Kopie der minifizierten Variante als Startseite (erzeugt) |
| `scripts/build.mjs` | Bau der Einzeldatei zum Verschicken |
| `scripts/minify.mjs` | Bau der minifizierten Variante |
| `package.json`, `package-lock.json` | Abhängigkeiten und Befehle der Skripte |
| `dist/` | Ergebnis von `scripts/build.mjs` |
| `LICENSE` | Nutzungsbedingungen |
| `diorama_winter_2026.jpeg` | Vorschaubild dieser README |
| `docs/PLAN.md` | Aufgabenliste der Überarbeitung |

three.js steht unter der MIT-Lizenz (© three.js authors).
