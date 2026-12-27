# Schnittbilder für „Trendschnitte“ (Schnittwerkstatt)

Die Bilder in `bilder/trend/` sind am Computer berechnet (3D), keine Fotos und keine echte Person.
Kopf, Hand und Augen: MakeHuman-Daten, CC0, aus dem npm-Paket `ara3d-data` 1.4.0.
Die Haarlängen im „Ergebnis“ werden aus der gehaltenen Passee berechnet, nicht frei gezeichnet.

Neu berechnen: `npm i three three-mesh-bvh`, `ara3d-data` nach `pk/ar/` entpacken, `tex` auf dessen
`assets/textures` verlinken. Dann `node mk.js` (Kopf), `node haar.js keine` (Hilfsdaten),
`node haar.js basis` (ebenso `oberkopf`, `gesicht`, `ergebnis`; Schnittgeometrie steht dort) und
`node r.js oberkopf:side` (Bild + Punkte für die Beschriftung).
