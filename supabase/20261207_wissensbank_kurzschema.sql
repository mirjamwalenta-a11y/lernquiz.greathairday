-- ════════════════════════════════════════════════════════════════════════
-- Wissensbank für Lehrlinge: Kurzschema statt langer Texte
-- (Supabase-Projekt wrxlaltgtgkdomklgrlj)
--
-- Wunsch der Inhaberin vom 2026-12-07: so übersichtlich wie „Häufige
-- Situationen“ im Mitarbeiterhandbuch (Sofort tun / Nicht tun / …).
-- Für Lehrlinge gibt es kein „Selbst entscheiden“: es heißt immer
-- „Meisterin holen“.
--
-- 1. Die fünf Artikel Reklamation, Kasse, Hygiene, Telefon, Termine werden
--    gekürzt. Ihr Status bleibt, wie er ist.
-- 2. Die 14 Situationen aus „Häufige Situationen“ des Handbuchs kommen als
--    freigegebene Artikel in der Kategorie „Häufige Situationen“ dazu
--    (Inhalt aus dem Handbuch, Kapitelverweise weggelassen).
--
-- wissensbank.html hebt die Stichwörter am Zeilenanfang hervor.
-- Keine neue Tabelle, keine Änderung an Rechten. Ersteller ist die aktive
-- Inhaberin aus teamapp_persons (keine E-Mail im Code, CLAUDE.md Regel 2).
-- Im Supabase SQL-Editor ausführen. Mehrfach ausführbar.
-- ════════════════════════════════════════════════════════════════════════

BEGIN;

-- 1. Bestehende Artikel kürzen
update public.wissensbank_artikel w set inhalt = v.inhalt
from (values
('Reklamation: Wenn ein Gast unzufrieden ist', $t$Sofort tun: Ruhig bleiben, zuhören, nicht unterbrechen. Bedauern zeigen: „Das tut mir leid. Zeigen Sie mir bitte, was Sie stört.“

Nicht tun: Nicht rechtfertigen, nicht diskutieren, nicht vor anderen Gästen streiten. Keine Korrektur, kein Geld zurück und keinen Nachlass selbst zusagen.

Meisterin holen: Immer, gleich nach dem Zuhören.$t$),
('Kasse: Bezahlen und Beleg', $t$Sofort tun: Alles eingeben, was gemacht und gekauft wurde. Wechselgeld laut vorzählen. Jedem Gast den Beleg geben, das ist in Österreich Pflicht.

Nicht tun: Nie nach dem PIN fragen. Die Kasse nie offen oder allein lassen. Einen Tippfehler nicht selbst „irgendwie“ ausbessern.

Trinkgeld: behält, wer es vom Gast bekommen hat.

Meisterin holen: Bei jedem Fehler, Storno, Gutschein und bei Fragen zum Preis.$t$),
('Hygiene im Salon', $t$Sofort tun: Nach jedem Gast Kämme, Bürsten, Clips und Scheren reinigen und desinfizieren. Frische Handtücher und Umhang. Hände waschen. Bei Farbe und Chemie Handschuhe tragen.

Nicht tun: Nie mit ungereinigtem Werkzeug beim nächsten Gast weiterarbeiten.

Meisterin holen: Sofort bei Läusen, offenen Stellen auf der Kopfhaut, Hautreaktion oder Verletzung.$t$),
('Telefon: Anrufe freundlich annehmen', $t$Sofort tun: Lächeln, dann melden: „A Great Hair Day, hier spricht [dein Vorname], guten Tag!“ Name, Telefonnummer und Anliegen notieren.

Nicht tun: Keine Preise, Termine oder Ferndiagnosen zusagen. Keine Auskunft über andere Gäste.

Meisterin holen: Wenn du nicht weiterweißt: „Einen Moment bitte, ich verbinde Sie.“ Oder einen Rückruf anbieten und den Zettel gleich weitergeben.

Auf Englisch: „A Great Hair Day, this is … speaking. How can I help you?“$t$),
('Termine: vergeben, verschieben, absagen', $t$Sofort tun: Vor dem Eintragen klären: welche Behandlung, wer, wie lange. Vor- und Nachname und Telefonnummer notieren. Den Termin dem Gast zum Schluss wiederholen.

Nicht tun: Nichts eintragen oder verschieben, was nicht geklärt ist. Bei einer Absage keine Stornogebühr verlangen, die gibt es bei uns nicht.

Meisterin holen: Bevor du selbst einen Termin vergibst oder verschiebst, und wenn ein Gast zu spät kommt.$t$)
) as v(titel, inhalt)
where w.titel = v.titel;

-- 2. Häufige Situationen für Lehrlinge
insert into public.wissensbank_artikel
  (titel, kategorie, inhalt, status, ersteller_email, ersteller_name, freigegeben_von, freigegeben_am)
select v.titel, 'Häufige Situationen', v.inhalt, 'freigegeben',
       coalesce(i.email, 'katalog-import'), 'Häufige Situationen (Handbuch)',
       coalesce(i.email, 'katalog-import'), now()
from (values
('Gast ist mit dem Ergebnis nicht zufrieden', $t$Sofort tun: Zuhören, nicht unterbrechen, Bedauern äußern.

Nicht tun: Keine Korrektur, kein Geld zurück und keinen Nachlass selbst zusagen.

Meisterin holen: Immer.$t$),
('Gast beschwert sich über den Preis', $t$Sofort tun: Ruhig bleiben, zuhören. Die verrechneten Leistungen freundlich erklären.

Nicht tun: Den Preis nicht spontan rechtfertigen oder reduzieren. Nie selbst einen Nachlass oder Geld zurück zusagen.

Meisterin holen: Immer.$t$),
('Termin wurde falsch eingetragen', $t$Sofort tun: Den Fehler gleich melden, nicht liegen lassen.

Nicht tun: Nicht selbst andere Termine verschieben.

Meisterin holen: Immer.$t$),
('Gast möchte einen Termin absagen', $t$Sofort tun: Die Absage freundlich entgegennehmen, bedauern und für die Rückmeldung danken. Einen Ersatztermin anbieten.

Nicht tun: Keine Stornogebühr verlangen, die gibt es bei uns nicht.

Meisterin holen: Immer, bevor der neue Termin fix eingetragen wird.$t$),
('Gast möchte spontan eine Zusatzleistung', $t$Sofort tun: Freundlich sagen, dass du kurz nachfragst.

Nicht tun: Nichts zusagen, bevor klar ist, ob es sich zeitlich ausgeht, ohne den nächsten Gast warten zu lassen.

Meisterin holen: Immer.$t$),
('Produkt ist nicht lagernd', $t$Sofort tun: Freundlich sagen, dass du eine passende Alternative suchst.

Nicht tun: Nicht nur sagen, dass es fehlt.

Meisterin holen: Immer. Sie zeigt dir das gleichwertige Salonprodukt.$t$),
('Reizung oder allergische Reaktion während der Behandlung', $t$Sofort tun: Produkt sofort abwaschen, Behandlung abbrechen. Bei starker Reaktion Erste Hilfe, Rettung unter 144.

Nicht tun: Nicht weiterarbeiten. Gar nicht erst anfangen bei offenen Wunden, starker Reizung der Kopfhaut, einer bekannten Allergie auf der Karteikarte oder stark vorbehandeltem Haar.

Meisterin holen: Immer und sofort.$t$),
('Gast bringt eigenes Produkt mit', $t$Sofort tun: Freundlich danken und sagen, dass du kurz nachfragst.

Nicht tun: Chemische Produkte des Gastes (Farbe, Dauerwelle) nie verwenden. Wir arbeiten nur mit Salonprodukten nach Herstelleranweisung.

Meisterin holen: Immer.$t$),
('Neukund:in ist unsicher und kann den Wunsch nicht gut ausdrücken', $t$Sofort tun: Neukundenzettel ausfüllen lassen. Die Frisurenmappe mit den zwei Lesezeichen-Farben geben: Was gefällt, was gefällt nicht?

Nicht tun: Nicht anfangen, solange der Wunsch unklar ist.

Meisterin holen: Immer.$t$),
('Spannung oder Streit im Team vor Gästen', $t$Sofort tun: Den Streit sofort stoppen. Vor dem Gast ruhig bleiben, später unter vier Augen klären.

Nicht tun: Nicht vor Gästen weiterstreiten, Gäste nicht hineinziehen.

Meisterin holen: Immer.$t$),
('Gerät fällt während der Behandlung aus', $t$Sofort tun: Ruhe bewahren. Wenn vorhanden, ein Ersatzgerät aus dem Lager holen.

Nicht tun: Das defekte Gerät nicht weiterverwenden und nicht selbst reparieren.

Meisterin holen: Immer, damit das Gerät ersetzt wird.$t$),
('Beschwerde kommt telefonisch rein', $t$Sofort tun: Verständnis zeigen, zuhören, nicht unterbrechen. Name und Telefonnummer notieren.

Nicht tun: Nichts versprechen und nichts zusagen.

Meisterin holen: Immer.$t$),
('Gast möchte am Telefon eine fachliche Einschätzung', $t$Sofort tun: Freundlich auf eine Beratung im Salon verweisen und einen Termin anbieten.

Nicht tun: Keine Ferndiagnose und keine fachliche Zusage am Telefon.

Meisterin holen: Immer, wenn der Gast mehr wissen will.$t$),
('Gast kommt zu spät', $t$Sofort tun: Den Gast freundlich empfangen.

Nicht tun: Nicht selbst entscheiden, ob es sich noch ausgeht.

Meisterin holen: Immer. Sie entscheidet, wie es weitergeht.$t$)
) as v(titel, inhalt)
left join lateral (
  select t.email from public.teamapp_persons t
  where t.rolle = 'inhaberin' and t.aktiv = true
  order by t.email limit 1
) i on true
where not exists (select 1 from public.wissensbank_artikel w where w.titel = v.titel);

COMMIT;

-- Kontrolle:
--   select kategorie, titel, status from public.wissensbank_artikel order by kategorie, titel;
