# Anatomie Delta

3D Körperatlas zum Lernen, Prototyp von Flavio Ritsch

## Am eigenen Computer ansehen
Im Ordner ein Terminal öffnen, `python -m http.server 8123` starten (Mac: `python3`) und `http://localhost:8123` öffnen.
Ein Doppelklick auf `index.html` reicht nicht, weil Browser das 3D Modell dann nicht laden dürfen.

## Auf Vercel stellen
**Wichtig: `index.html` muss auf GitHub direkt auf der ersten Seite des Repositorys zu sehen sein, nicht in einem Unterordner.** Sonst zeigt Vercel `404: NOT_FOUND`.

1. ZIP entpacken und den entpackten Ordner öffnen.
2. Auf GitHub ein neues Repository `anatomie-delta` anlegen, dann „uploading an existing file“ wählen.
3. **Alle Dateien** markieren und hochladen, nicht den Ordner und nicht die ZIP. Unten auf „Commit changes“.
4. Auf vercel.com/new das Repository importieren und auf „Deploy“ klicken. Es gibt nichts einzustellen, `vercel.json` regelt das.

**Kommt doch ein 404?** Dann liegt alles in einem Unterordner. In Vercel unter Settings, Build and Deployment, Root Directory den Namen dieses Ordners eintragen und neu deployen.

## So ist die Seite aufgebaut
- **Entdecken:** Körper drehen, antippen, suchen, Muskeln Schicht für Schicht abtragen.
- **Gruppen:** Muskelgruppen (auch Nacken), Themen und Hals: Faszien im Querschnitt, Punctum nervosum, N. phrenicus, Mm. scaleni, A. transversa colli.
- **Bewegen:** Gelenke bewegen, mit Muskeln und Nerven. Unter „Gelenke“ Typ, Gelenkkörper, Bänder und Bewegungen vom Atlas bis zur Zehe.
- **Nerven:** Hautnerven und Dermatome am Körper, die vier Plexus mit Segmenten, Muskeln, Hautgebiet und Ausfall.
- **Üben:** Finden, Benennen, Wissen (Kernwissen, Nerven und Plexus, klinische Fälle).
- **Prüfung:** 20 Fragen mit Punkten.

Die Leiste „Ganz, Kopf, Rumpf, Arm, Hand, Bein, Fuß“ am Körper stellt den Bereich für alles ein. „Das Wichtigste“ zeigt nur, was in `wichtig.js` als Kern steht.

## Wo ändere ich was?
| Was | Datei |
|---|---|
| Lerntexte, Ursprung, Ansatz, Innervation | `teile.js` |
| Knochenpunkte wie SIAS oder Angulus: Name, Ort, Muskeln | `punkte.js` |
| Teile der Muskeln (Partes): Ursprung, Funktion, Nerv | `partes.js` |
| Punkte und Partes am 3D Modell | `punkte3d.js` |
| Themen, neue Themen | `themen.js` |
| Bewegungen, beteiligte Muskeln, funktionelle Gruppen | `bewegungen.js` |
| Bewegungssimulator | `bewegen.js` |
| Kartenarten für Wissen und „Frag mich dazu“ | `karten.js` |
| Klinische Fälle, neue Fälle | `faelle.js` |
| Kernwissen, neue Fragen | `wissen.js` |
| Hautnerven, Dermatome, Plexus und die Fragen dazu | `nerven.js` |
| Texte und Fragen zu den Gelenken | `gelenkwissen.js` |
| Texte und Fragen zum Hals | `halswissen.js` |
| Seite Gelenke, Seite Hals | `gelenkseite.js`, `halsseite.js` |
| Querschnitt am Hals, aus dem 3D Modell gerechnet | `halsquer.js` |
| Seite Nerven, Schema des Plexus brachialis | `nervenseite.js` |
| Farben und Namen der Hautgebiete am Körper | `haut.js` (`HF`) |
| Was zu „Das Wichtigste“ gehört | `wichtig.js` |
| Aufbau der Navigation, Bereichsleiste | `navigation.js` |
| Seite Gruppen | `gruppen.js` |
| Prüfung, Anzahl der Fragen (`PRN`), Fragearten, Punkte | `pruefung.js` |
| Handy: Lernblatt zum Hochziehen | `handy.js` |
| Laden mit Fortschritt und Neuversuch | `netz.js` |
| Farben der Seite, Abstände, Handy Ansicht | `stil.css` (Farben ganz oben) |
| Farben der Gewebe (`NATUR`, `ORGF`), Fasern, Knochen, Licht | `material.js` |
| Weiche Schatten im Stillstand | `fein.js` |
| Feine Netze beim Heranzoomen | `feinnetz.js`, Daten in `fein.dat` |
| Kamera, Bildtempo | `buehne.js` |
| Beste Blickrichtung je Muskel in Fragen | `sicht.js` |
| Was wann sichtbar ist | `sichtbar.js` |
| Zoom, Tippen, Steuerknöpfe | `antippen.js` |
| Kleine Körperkarte zum Springen | `karte.js` |
| Suche und Infokarte | `entdecken.js` |
| Feedbackschleife, Rundenlänge, Abstände | `ueben.js`, Tage in `lernstand.js` (`INT`) |
| Prüft alle Inhalte auf Fehler | `selbsttest.html` |
| 3D Modell | `koerper.dat`, `fasern.dat` (Faserverlauf) und `fein.dat` gehören fest zu `NETZE` in `teile.js`, nie einzeln tauschen |
| Hautfläche mit allen Gebieten (neutrale Figur) | `haut.dat` und `hautlage.js`, automatisch berechnet, nur zusammen tauschen |
| Drehpunkte und Gewichte der Gelenke | `gelenke.js` und `gelenke.dat`, automatisch berechnet, nur zusammen tauschen |

## Nach jeder Änderung: Selbsttest
Seite mit `/selbsttest.html` am Ende öffnen. Alles grün heißt: Keine Datei fehlt, kein Kürzel ist falsch. Rote Zeilen sagen genau, wo der Fehler steckt.

**Einen Fall oder eine Frage ergänzen:** in `faelle.js`, `wissen.js` oder `nerven.js` (`NFRAGEN`) eine Zeile kopieren, Texte ändern und ein neues, eigenes Kürzel vergeben. Alte Kürzel nie ändern, daran hängt der Lernstand.

## So wiederholt die App
- Was sitzt, kommt nach 1, 3, 7, 16, 35 und 80 Tagen wieder. „Unsicher“ geht eine Stufe zurück, „Nicht gewusst“ zurück auf Anfang.
- In jeder Runde kommt zuerst, was fällig ist oder nicht gewusst wurde, dann Neues.

## Wenn das Bild ruckelt
Beim Drehen zeichnet die Seite schnell und ohne Schatten. Steht der Körper still, werden die weichen Schatten einmal ausgerechnet und eingeblendet. Auf sehr langsamen Geräten lässt sie das von selbst weg. Ganz ausschalten: in `fein.js` ganz oben `an:true` auf `an:false` stellen.

## Bei Google gefunden werden
- Die Seiten `muskeln-*.html`, `gelenke.html`, `halsfaszien.html`, `nerven-plexus.html`, `anatomie-fragen.html`, `anatomie-lernen-kostenlos.html` und `free-3d-anatomy-atlas.html` enthalten dieselben Texte wie der Atlas, aber ohne 3D lesbar. Sie sind aus den Daten erzeugt: Fehler in `teile.js` und Co. ändern und die Seiten neu erzeugen lassen.
- `sitemap.xml` und `robots.txt` sagen Google, welche Seiten es gibt. `llms.txt` ist eine Kurzfassung für KI Assistenten. `vorschau.jpg` ist das Bild in WhatsApp und Discord.
- Alle Adressen zeigen auf `https://anatomie-delta.vercel.app/`. Mit eigener Domain in allen `.html` Dateien, `sitemap.xml` und `robots.txt` ersetzen.
- Direktlink zu einer Struktur: `/#s=bibr` öffnet den M. biceps brachii. Die Kürzel stehen in `teile.js`.

## Besucher zählen
In Vercel beim Projekt unter „Analytics“ auf „Enable“ klicken, dann neu deployen. `npm` und React braucht man nicht, das erledigt `statistik.js`. Abschalten: die Datei leeren.

## Gut zu wissen
- Als App aufs Handy: iPhone in Safari „Teilen“, „Zum Home Bildschirm“. Android in Chrome Menü, „App installieren“.
- Der Lernstand liegt im Browser, also pro Gerät. Umziehen geht mit „Lernstand sichern“ und „Lernstand laden“ unter „Über diese Seite und Sicherung“ (Entdecken, ganz unten). Die Datei enthält auch die Prüfungen.
- Beim Aktualisieren immer alle Dateien zusammen hochladen. Hat ein Browser noch ein altes Modell gespeichert, holt die Seite es von selbst neu.
- `offline.js` macht den Atlas nach dem ersten Besuch auch ohne Internet nutzbar. Das wirkt nur auf der Website (https).
- Der Quellenhinweis zu BodyParts3D und Z Anatomy muss sichtbar bleiben, das verlangen die Lizenzen. Die Schrift Archivo steht unter der SIL Open Font License.
