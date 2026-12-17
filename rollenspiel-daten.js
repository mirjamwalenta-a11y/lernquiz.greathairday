// Kundinnen-Rollenspiel: die Gespräche (Grundtexte) und die Änderungen der Meisterin.
// Gelesen von kundinnen-rollenspiel.html (Lehrlinge) und rollenspiel-pruefen.js
// (Meisterin-Bereich im Lernquiz, „Kundengespräche“).
//
// Felder je Gespräch: id (fest, nie ändern), lj = Lehrjahr, th = Thema im Kompetenzstand,
// t = Titel, kurz = Satz für die Übersicht, szene = Situation am Anfang, start = Stimmung
// am Anfang (0–100), merk = Merksatz, s = Schritte.
// Schritt: k = was die Kundin sagt (Text in Klammern am Anfang = Szenenbeschreibung),
// o = genau 3 Antworten [Text, Wert (2 = am besten, 1 = geht so, 0 = ungünstig),
//     Stimmung ±, Reaktion der Kundin, Rückmeldung].
// Keine Namen echter Personen eintragen (CLAUDE.md, Regel 2).
//
// Änderungen der Meisterin liegen in public.lerntool_daten (typ 'rollenspiel',
// schluessel = id des Gesprächs oder 'neu:<Zeit>', wert = Gespräch als JSON oder
// {geloescht:true}). Rechte (CLAUDE.md, Regeln 1 und 3): lesen alle Angemeldeten
// (lerntool_daten_lesen), schreiben nur die Meisterin, serverseitig über ist_meisterin()
// (lerntool_daten_meisterin). Keine neue Tabelle. Ohne Anmeldung oder offline gilt der
// zuletzt geladene Stand (localStorage), sonst die Grundtexte.
window.ROLLENSPIEL = [
 {id:'spitzen',lj:'1. Lehrjahr',th:'Beratungsgespräch & Kundenkommunikation',t:'„Nur die Spitzen, bitte“',
  kurz:'Ein Wunsch, der nach wenig klingt und viel Nachfragen braucht.',
  szene:'Die Kundin setzt sich. Ihr Haar ist schulterlang, die Spitzen sind etwas trocken.',start:55,
  merk:'„Nur die Spitzen“ heißt für jede Kundin etwas anderes. Zeigen lassen, Haar prüfen, ehrlich empfehlen, sie entscheiden lassen.',
  s:[
   {k:'Grüß Gott! Nur die Spitzen, bitte. Ich will die Länge behalten.',o:[
    ['Gerne! Wie viel ist für Sie „die Spitzen“? Zeigen Sie mir am besten mit den Fingern, wo das Haar nachher enden soll.',2,10,'Ah, gute Frage. Ungefähr so, also höchstens ein, zwei Zentimeter.','Genau. Zeigen lassen ist eindeutig, Zentimeter versteht jede anders.'],
    ['Alles klar, dann schneide ich zwei Zentimeter.',1,0,'Hm, zwei Zentimeter … ja, ich glaub, das passt.','Eine konkrete Zahl ist gut, aber du entscheidest für sie. Besser: zeigen lassen, wo das Haar enden soll.'],
    ['Okay! (Du sprühst das Haar gleich nass.)',0,-15,'Äh … wollen Sie gar nicht wissen, wie viel?','Ohne Nachfrage schneidest du nach deiner Vorstellung. Das ist der häufigste Grund für unzufriedene Kundinnen.']]},
   {k:'Wobei, die Spitzen sind in letzter Zeit schon recht trocken.',o:[
    ['Darf ich mir das kurz anschauen? … Unten sind einige gespaltene Spitzen. Wenn wir die mitnehmen, fühlt sich das Haar gleich weicher an. Das wären etwa drei Zentimeter. Ist das für Sie in Ordnung?',2,10,'Drei Zentimeter … wenn es dann wieder schön ist, ja. Danke, dass Sie fragen.','Haar prüfen, ehrlich empfehlen, begründen, und die Kundin entscheidet.'],
    ['Das liegt bestimmt am Glätteisen. Das sollten Sie weniger benutzen.',1,-5,'Ich benutz gar kein Glätteisen …','Vermuten statt fragen. Frag zuerst nach Pflege und Styling und schau dir das Haar an.'],
    ['Dann schneide ich einfach mehr, dann ist das weg.',0,-20,'Mehr? Ich hab doch gesagt, ich will die Länge behalten!','Du gehst über ihren Wunsch hinweg. Erst erklären, warum, und dann fragen.']]},
   {k:'Und was kann ich zu Hause machen, damit es nicht so schnell wieder trocken wird?',o:[
    ['Wie pflegen und stylen Sie Ihr Haar denn zu Hause?',2,5,'Nur Shampoo. Und ich föhne jeden Tag, ziemlich heiß.','Erst den Alltag erfragen, dann passend empfehlen.'],
    ['Eine Kur einmal pro Woche ist immer gut.',1,0,'Okay, kann ich probieren.','Nicht falsch, aber allgemein. Mit einer Frage nach ihrer Pflege wird die Empfehlung persönlich.'],
    ['Nehmen Sie einfach unser teuerstes Pflegeset.',0,-15,'Hm … das wirkt jetzt sehr nach Verkaufen.','Eine Empfehlung ohne Grund wirkt wie Verkaufsdruck.']]},
   {k:'(Der Schnitt ist fertig.) Oh, das fühlt sich wirklich besser an.',o:[
    ['Das freut mich! Schauen Sie mit dem Handspiegel auch hinten. Passt die Länge so? Mein Tipp: Spülung in die Längen und beim Föhnen Hitzeschutz, etwas weniger heiß.',2,15,'Hinten ist es super. Das mit dem Hitzeschutz probier ich. Bis zum nächsten Mal!','Handspiegel, Bestätigung, persönlicher Pflegetipp: ein runder Abschluss.'],
    ['Ja, gell? Wollen Sie gleich einen neuen Termin ausmachen?',1,0,'Hm, vielleicht später.','Termin anbieten ist gut, aber zuerst das Ergebnis zeigen und fragen, ob alles passt.'],
    ['Gut, dann wär’s das.',0,-15,'Ah … okay. Tschüss.','Ohne Kontrolle im Spiegel und ohne Tipp endet das Gespräch kühl.']]}
  ]},
 {id:'eilig',lj:'1. Lehrjahr',th:'Beratungsgespräch & Kundenkommunikation',t:'Die Kundin hat es eilig',
  kurz:'Nur eine halbe Stunde Zeit für einen Termin, der eine Stunde dauert.',
  szene:'Die Kundin kommt herein und schaut auf die Uhr. Eingeplant ist Waschen, Schneiden, Föhnen.',start:45,
  merk:'Ehrlich sagen, was in der Zeit gut geht, zwei Möglichkeiten anbieten und die Kundin entscheiden lassen.',
  s:[
   {k:'Ich hab nur eine halbe Stunde, dann muss ich zu einem Termin. Geht das?',o:[
    ['Danke, dass Sie es gleich sagen. Ich schau kurz, was wir in 30 Minuten gut schaffen, und sag Ihnen dann ehrlich, was geht.',2,10,'Okay, gut.','Ruhig bleiben und ehrlich prüfen. Kein Versprechen, das du nicht halten kannst.'],
    ['Nein, das geht nicht. Sie müssen einen neuen Termin ausmachen.',1,-15,'Ach so … schade, ich hab mich extra beeilt.','Ehrlich, aber ohne Lösung. Frag, was ihr heute am wichtigsten ist.'],
    ['Klar, das geht schon irgendwie.',0,10,'Super! (Ein Blick in den Plan zeigt: Bei ihr dauern Waschen, Schneiden und Föhnen eine Stunde.)','„Irgendwie“ hält nicht. Am Ende ist sie zu spät oder das Ergebnis ist schlecht.']]},
   {k:'Was wäre denn in der halben Stunde möglich?',o:[
    ['Wir können heute schneiden und das Haar nur trockenföhnen, ohne aufwendiges Styling. Oder heute nur die Spitzen und alles andere beim nächsten Termin. Was ist Ihnen heute wichtiger?',2,10,'Schneiden ist mir wichtiger, das Styling ist mir heute egal.','Zwei echte Möglichkeiten, die Kundin entscheidet.'],
    ['Ich frag die Meisterin, ob eine Kollegin mithelfen kann.',1,5,'Ah, okay, wenn das geht.','Kann helfen. Sag der Kundin aber zuerst, was in der Zeit sicher möglich ist.'],
    ['Ich schneide einfach schneller als sonst.',0,-10,'Schneller? Wird das dann auch ordentlich?','Hektik geht auf Kosten der Qualität. Lieber weniger, dafür sauber.']]},
   {k:'(Nach 20 Minuten.) Schaffen wir das noch?',o:[
    ['Ja, wir liegen gut in der Zeit. Noch etwa zehn Minuten fürs Trockenföhnen, dann sind Sie pünktlich fertig.',2,10,'Perfekt, danke!','Zwischendurch Bescheid geben nimmt der Kundin den Stress.'],
    ['Weiß ich nicht genau.',0,-10,'Oh je, jetzt werd ich nervös.','Unsicherheit steckt an. Behalte die Uhr im Blick und sag konkret, wie lange es noch dauert.'],
    ['Bitte nicht reden, sonst brauch ich länger.',0,-20,'Oh … Entschuldigung.','Unfreundlich. Die Kundin darf fragen. Antworte kurz und konkret.']]},
   {k:'(Pünktlich fertig.) Danke, das war super. Das Föhnen hol ich nächstes Mal nach.',o:[
    ['Sehr gern! Soll ich Ihnen gleich einen Termin mit genug Zeit eintragen? Dann föhnen wir in Ruhe.',2,10,'Ja, das machen wir. Bis dann!','Folgetermin mit passender Zeit: Die Kundin geht zufrieden.'],
    ['Bitte, tschüss!',1,0,'Tschüss!','Freundlich, aber ein neuer Termin mit genug Zeit fehlt.'],
    ['Gerne. Nächstes Mal bitte mehr Zeit mitbringen.',0,-15,'Ich hab es ja gleich gesagt … na gut.','Ein Vorwurf zum Abschied. Sie war ehrlich und pünktlich.']]}
  ]},
 {id:'allergie',lj:'1. Lehrjahr',th:'Beratungsgespräch & Kundenkommunikation',t:'Jucken nach dem letzten Färben',
  kurz:'Eine Stammkundin möchte den Ansatz färben und erwähnt eine Reaktion.',
  szene:'Stammkundin, Termin für die Ansatzfarbe. Zuletzt wurde sie in einem anderen Salon gefärbt.',start:60,
  merk:'Immer nach Allergien und früheren Reaktionen fragen. Gab es eine Reaktion, kommt der Allergietest 48 Stunden vorher, und die Meisterin wird dazugeholt.',
  s:[
   {k:'Hallo! Heute bitte wieder den Ansatz, so wie immer.',o:[
    ['Gerne! Bevor wir anfangen: Hatten Sie seit der letzten Farbe Probleme, zum Beispiel Jucken, Rötungen oder Brennen? Und haben Sie Allergien?',2,5,'Jetzt wo Sie fragen: Nach dem letzten Färben hat die Kopfhaut zwei Tage lang gejuckt und war rot.','Immer nach Allergien und früheren Reaktionen fragen, auch bei Stammkundinnen.'],
    ['Gleiche Farbe wie letztes Mal?',1,0,'Ja. Wobei, beim letzten Mal hat es danach ziemlich gejuckt.','Nach der Farbe fragen ist gut, aber die Frage nach Allergien und Reaktionen fehlt.'],
    ['Gerne, ich misch gleich die Farbe an.',0,0,'(Während du anmischst.) Ach übrigens, beim letzten Mal hat es danach ziemlich gejuckt.','Zuerst fragen, dann anmischen. Zum Glück erzählt sie es noch.']]},
   {k:'Das war sicher nur, weil der andere Salon eine andere Farbe hatte. Können wir trotzdem färben?',o:[
    ['Ich verstehe, dass Sie heute gern färben möchten. Aber nach einer Reaktion machen wir zuerst einen Allergietest, 48 Stunden vor dem Färben. Ich hole kurz meine Meisterin dazu.',2,-5,'Hm. Schade, aber wenn das sicherer ist …','Salon-Regel: Nach einer Reaktion kommt zuerst der Allergietest, 48 Stunden vorher. Und die Meisterin wird dazugeholt.'],
    ['Ich trage die Farbe heute einfach nicht direkt auf die Kopfhaut auf.',0,5,'Ah, das geht? Dann machen wir das.','Auch so kann die Kopfhaut reagieren. Erst der Allergietest, dann entscheidet die Meisterin.'],
    ['Ja, wir nehmen einfach eine andere Marke.',0,10,'Super, dann los!','Gefährlich: Eine andere Marke kann denselben Stoff enthalten. Nach einer Reaktion wird nicht ohne Allergietest gefärbt.']]},
   {k:'Und was mach ich jetzt mit meinem grauen Ansatz? Ich hab am Samstag eine Feier.',o:[
    ['Heute machen wir den Allergietest und föhnen Ihr Haar schön. Für Samstag frage ich die Meisterin nach einem Ansatzspray, das sich wieder auswäscht. Die Farbe machen wir, wenn das Testergebnis da ist.',2,15,'Das mit dem Spray ist eine gute Idee. Dann sieht man am Samstag nichts.','Eine Lösung für Samstag, ohne Risiko und mit der Meisterin abgestimmt.'],
    ['Dann kommen Sie nach der Feier wieder.',1,-5,'Hm, ja, muss ich wohl.','Richtig, dass erst nach dem Test gefärbt wird. Aber eine Lösung für Samstag fehlt.'],
    ['Da kann ich leider nichts machen.',0,-15,'Na toll. Dann geh ich mit grauem Ansatz zur Feier.','Ehrlich, aber ohne Lösung. Biete etwas an, das heute ohne Risiko geht.']]},
   {k:'Und was ist, wenn der Test auch juckt?',o:[
    ['Dann färben wir nicht mit dieser Farbe, Ihre Gesundheit geht vor. Die Meisterin bespricht mit Ihnen, welche Möglichkeiten es gibt. Bitte melden Sie sich gleich, wenn die Teststelle juckt oder rot wird.',2,10,'Gut, dass Sie so genau sind. Da fühl ich mich sicher.','Klar und ehrlich, ohne Diagnose. Die Meisterin entscheidet.'],
    ['Das passiert sicher nicht.',0,0,'Na hoffentlich.','Ein Versprechen, das du nicht geben kannst. Erklär lieber, was dann passiert.'],
    ['Dann haben Sie eine Allergie gegen Haarfarbe und dürfen nie mehr färben.',0,-15,'Nie mehr?! Das ist ja furchtbar!','Das ist eine Diagnose, die stellt nur eine Ärztin oder ein Arzt. Bleib bei dem, was im Salon passiert.']]}
  ]},
 {id:'machwas',lj:'2. Lehrjahr',th:'Kundenberatung',t:'„Machen Sie einfach was“',
  kurz:'Eine unsichere Kundin ohne klaren Wunsch.',
  szene:'Die Kundin, etwa 25, hat langes, glattes Haar ohne Form. Sie wirkt unsicher.',start:50,
  merk:'„Machen Sie was“ heißt fast nie „alles egal“. Offen fragen, Alltag klären, Vorschlag zeigen und vor dem Schneiden zusammenfassen.',
  s:[
   {k:'Ich weiß nicht so recht … machen Sie einfach was Schönes.',o:[
    ['Gerne helfe ich Ihnen! Was stört Sie im Moment an Ihren Haaren, und was gefällt Ihnen?',2,10,'Hm, sie hängen so platt runter. Die Länge mag ich aber.','Offene Fragen bringen die Kundin ins Reden.'],
    ['Wollen Sie es kürzer?',1,0,'Kürzer … eher nicht, glaub ich.','Eine Ja-Nein-Frage bringt wenig. Offene Fragen (was, wie, warum) helfen mehr.'],
    ['Super, dann schneide ich einen Bob, das ist gerade modern.',0,-20,'Einen Bob? Nein, so kurz wollte ich nicht!','Ein Trend ist kein Wunsch der Kundin. Erst fragen.']]},
   {k:'Und morgens hab ich eigentlich nur fünf Minuten für die Haare.',o:[
    ['Danke, das ist wichtig! Mein Vorschlag: Die Länge bleibt, und ich schneide weiche Stufen ins Deckhaar. Das gibt Bewegung und fällt auch luftgetrocknet gut.',2,10,'Das klingt gut. Und das muss ich nicht jeden Tag föhnen?','Vorschlag passend zum Alltag und mit Begründung.'],
    ['Dann lassen wir lieber alles, wie es ist.',1,-5,'Hm, aber ich wollte ja was ändern …','Vorsichtig ist gut, aber sie wünscht sich eine Veränderung. Mach einen passenden Vorschlag.'],
    ['Kein Problem, mit Rundbürste und Glätteisen dauert das nur 20 Minuten.',0,-15,'Zwanzig Minuten? Ich hab doch gesagt, ich hab nur fünf.','Nicht zugehört. Der Alltag der Kundin bestimmt den Schnitt.']]},
   {k:'Ich kann mir das gar nicht richtig vorstellen.',o:[
    ['Ich zeige Ihnen ein paar Bilder. Welches gefällt Ihnen am besten? Und ich zeige Ihnen am Kopf, wo die Stufen anfangen würden.',2,10,'Das hier! Und die Stufen erst ab dem Kinn, das ist gut.','Bilder und Zeigen am Kopf machen den Vorschlag sichtbar.'],
    ['Stufen sind gestufte Partien mit Elevation, dadurch entsteht Volumen.',1,-5,'… Elevation? Ich versteh nur Bahnhof.','Fachlich richtig, aber Fachsprache. Erklär es in Alltagssprache oder mit Bildern.'],
    ['Vertrauen Sie mir, das wird super.',0,-10,'Hm … ich hab schon mal jemandem vertraut, das war dann nicht so super.','„Vertrauen Sie mir“ ersetzt keine Erklärung.']]},
   {k:'Okay, dann machen wir das so.',o:[
    ['Super. Ich fasse kurz zusammen: Die Länge bleibt, Stufen ab Kinnhöhe, und am Ende zeige ich Ihnen, wie Sie es in fünf Minuten stylen. Passt das?',2,15,'Ja, genau so. Jetzt freu ich mich richtig!','Zusammenfassen vor dem ersten Schnitt: Beide wissen genau, was passiert.'],
    ['Gut, los geht’s. (Du fängst sofort an.)',1,0,'Okay … hoffentlich wird es so, wie wir besprochen haben.','Ohne Zusammenfassung bleibt Unsicherheit.'],
    ['Dann schneide ich noch einen Pony dazu, der passt sicher auch.',0,-20,'Einen Pony? Davon war doch gar nicht die Rede!','Nichts dazuerfinden, was nicht besprochen ist.']]}
  ]},
 {id:'platin',lj:'2. Lehrjahr',th:'Kundenberatung',t:'Heute noch Platinblond',
  kurz:'Dunkel gefärbtes Haar und ein Foto aus dem Internet.',
  szene:'Die Kundin, etwa 30, hat dunkelbraun gefärbtes, schulterlanges Haar. Sie zeigt ein Foto auf dem Handy.',start:65,
  merk:'Erst Haar und Vorgeschichte prüfen, dann ehrlich sagen, was geht. Eine Alternative für heute anbieten und den Plan mit der Meisterin machen.',
  s:[
   {k:'Genau so will ich es! Platinblond. Geht das heute noch?',o:[
    ['Ein schöner Look! Darf ich mir zuerst Ihr Haar anschauen? Wann wurde es zuletzt gefärbt, und womit?',2,5,'Vor zwei Monaten, dunkelbraun, in einem anderen Salon. Und davor auch schon öfter.','Erst Haar und Vorgeschichte klären, dann etwas versprechen.'],
    ['Nein, das geht bei Ihren Haaren nicht.',1,-15,'Woher wollen Sie das wissen? Sie haben ja noch gar nicht geschaut.','Vielleicht stimmt es, aber du hast nichts geprüft. Erst anschauen und fragen.'],
    ['Klar, das kriegen wir hin!',0,10,'Super, ich freu mich so!','Ein Versprechen ohne Haaranalyse. Von gefärbtem Dunkelbraun zu Platin ist es ein weiter Weg.']]},
   {k:'Und? Geht’s?',o:[
    ['Ehrlich gesagt: In einem Termin nicht, ohne Ihr Haar stark zu schädigen. Farbe hellt Farbe nicht auf. Wir müssten blondieren, in mehreren Schritten mit Pausen dazwischen.',2,-5,'Mehrere Termine? Oh. Das hab ich mir einfacher vorgestellt.','Ehrlich und mit Grund. Enttäuschung jetzt ist besser als kaputtes Haar später.'],
    ['Das muss die Meisterin entscheiden.',1,0,'Okay … und was meinen Sie?','Die Meisterin einzubeziehen ist richtig. Erklär aber auch selbst ehrlich, warum es nicht in einem Termin geht.'],
    ['Wir versuchen es einfach, im schlimmsten Fall wird es halt orange.',0,-20,'Orange?! Nein danke!','Nie „einfach versuchen“. Orange und kaputtes Haar sind kein Risiko, das man eingeht.']]},
   {k:'Gibt es nicht irgendwas, damit ich heute schon heller bin?',o:[
    ['Ja: Wir könnten heute mit feinen Strähnen starten. Das macht es sichtbar heller, und das Haar bleibt gesünder. Den Plan bis Platin bespricht die Meisterin mit Ihnen, vorher mit einer Teststrähne.',2,15,'Strähnen klingt gut. Dann seh ich schon mal einen Unterschied.','Eine Alternative mit sichtbarem Ergebnis heute und ein sicherer Plan für später.'],
    ['Ich kann eine helle Tönung drübergeben.',0,5,'Oh ja, super!','Eine Tönung hellt gefärbtes Haar nicht auf. Das Ergebnis würde sie enttäuschen.'],
    ['Nein, heute geht gar nichts.',0,-15,'Dann hätt ich mir den Termin sparen können.','Es gibt fast immer einen ersten Schritt. Biete eine Alternative an.']]},
   {k:'Okay, dann machen wir heute die Strähnen.',o:[
    ['Gerne! Ich hole kurz die Meisterin für den Plan und die Teststrähne. Und ich erkläre Ihnen, wie Sie blondiertes Haar pflegen, damit es für die nächsten Schritte gesund bleibt.',2,10,'Danke, dass Sie so ehrlich waren.','Meisterin dabei, Pflege erklärt: Die Kundin fühlt sich gut beraten.'],
    ['Okay, ich misch an.',1,0,'Okay.','Teststrähne und Meisterin fehlen. Bei so einem großen Farbwechsel plant die Meisterin mit.'],
    ['Gut, dann blondiere ich gleich alles, dann geht es schneller.',0,-15,'Ich dachte, wir machen nur Strähnen?','Nicht das Besprochene, und viel zu viel auf einmal fürs Haar.']]}
  ]},
 {id:'preis',lj:'2. Lehrjahr',th:'Kundenberatung',t:'„Ist das nicht zu teuer?“',
  kurz:'Die Kundin zögert beim Preis für Farbe und Schnitt.',
  szene:'Nach der Beratung für Farbe und Schnitt nennst du den Preis laut Preisliste. Die Kundin zögert.',start:45,
  merk:'Verständnis zeigen, die Leistung konkret erklären und eine Alternative laut Preisliste anbieten. Rabatte entscheidet nur die Meisterin.',
  s:[
   {k:'Oh, so viel? Das ist mir eigentlich zu teuer.',o:[
    ['Danke, dass Sie das offen sagen. Darf ich kurz erklären, was alles dabei ist? Dann schauen wir gemeinsam, was für Sie passt.',2,10,'Ja, bitte.','Ruhig bleiben, Verständnis zeigen, Leistung erklären.'],
    ['Ich kann Ihnen 20 Prozent Rabatt geben.',0,10,'Oh, wirklich? Super!','Rabatte entscheidet nur die Meisterin. Versprich nichts, was du nicht entscheiden darfst.'],
    ['Wir sind halt ein guter Salon, das hat seinen Preis.',0,-15,'Hm. Klingt ein bisschen überheblich.','Klingt abwertend. Erklär lieber, was sie für ihr Geld bekommt.']]},
   {k:'Was ist denn da alles dabei?',o:[
    ['Die Farbe wird genau für Ihr Haar und Ihren Grauanteil gemischt, dazu Pflege, ein Schnitt passend zur neuen Farbe und Föhnen. Und Sie bekommen Tipps, damit die Farbe lange hält.',2,10,'Ah, so genau wusste ich das nicht. Das ist ja mehr, als ich dachte.','Konkret und verständlich: Die Kundin sieht, was sie bekommt.'],
    ['Die Farbe allein kostet uns im Einkauf schon so viel.',1,-5,'Das ist ja nicht mein Problem.','Über eigene Kosten reden überzeugt selten. Sprich über den Nutzen für die Kundin.'],
    ['Halt Farbe und Schnitt.',0,-10,'Das weiß ich eh. Und warum kostet das so viel?','Zu knapp. Zähl auf, was sie bekommt und warum es ihr nützt.']]},
   {k:'Trotzdem, so viel wollte ich heute nicht ausgeben.',o:[
    ['Das verstehe ich. Eine Möglichkeit: heute nur die Farbe und den Schnitt beim nächsten Mal. Dann ist es heute günstiger, und Sie haben trotzdem frische Farbe.',2,15,'Das ist fair. So machen wir das.','Eine echte Alternative laut Preisliste, ohne Druck und ohne Rabatt.'],
    ['Andere Salons sind viel teurer.',1,-5,'Mag sein, aber ich bin halt hier.','Vergleiche helfen ihr nicht. Biete eine Lösung für ihr Budget.'],
    ['Dann geht es halt nicht.',0,-20,'Dann geh ich wohl woanders hin.','So verlierst du die Kundin. Biete eine Alternative an.']]},
   {k:'Danke, dass Sie mir das so erklärt haben.',o:[
    ['Sehr gern! Dann trage ich Ihnen gleich den Termin für den Schnitt ein. Und ich gebe Ihnen heute noch einen Pflegetipp für die Farbe.',2,10,'Perfekt, so machen wir es.','Freundlicher Abschluss mit Folgetermin.'],
    ['Bitte.',1,0,'Okay, tschüss.','Freundlich, aber der Folgetermin für den Schnitt fehlt.'],
    ['Nächstes Mal schauen Sie vorher auf die Preisliste.',0,-15,'Oh … okay.','Ein Vorwurf am Ende macht das gute Gespräch kaputt.']]}
  ]},
 {id:'beschwerde',lj:'3. Lehrjahr',th:'Kundenkommunikation Fortgeschritten',t:'Beschwerde: Farbe zu dunkel',
  kurz:'Eine verärgerte Kundin kommt drei Tage nach dem Färben zurück.',
  szene:'Die Kundin kommt drei Tage nach dem Färben zurück. Sie ist sichtlich verärgert.',start:20,
  merk:'Bei einer Beschwerde: zuhören statt rechtfertigen, genau anschauen, Meisterin holen, nichts versprechen, was du nicht entscheiden darfst, und am Ende danken.',
  s:[
   {k:'Schauen Sie sich das an! Das ist viel zu dunkel, so wollte ich das nie!',o:[
    ['Das tut mir leid, dass Sie nicht zufrieden sind. Bitte setzen Sie sich. Erzählen Sie mir genau, was Sie stört.',2,15,'Es ist fast schwarz. Ich wollte doch nur ein bisschen satter.','Zuhören, Verständnis zeigen, ernst nehmen. Noch nicht rechtfertigen.'],
    ['Das war nicht ich, das war meine Kollegin.',0,-10,'Das ist mir doch egal, wer das war!','Schuld abschieben hilft niemandem. Für die Kundin ist der Salon ein Team.'],
    ['Das kann nicht sein, die Farbe war genau nach Rezept.',0,-15,'Also lüge ich jetzt?!','Rechtfertigen macht die Kundin wütender. Erst zuhören.']]},
   {k:'Also, was machen Sie jetzt?',o:[
    ['Ich schaue es mir zuerst bei Tageslicht am Fenster genau an, damit wir es richtig beurteilen. Und ich hole gleich die Meisterin dazu.',2,10,'Gut, beim Fenster sieht man es noch besser.','Genau anschauen, Licht beachten, Meisterin holen.'],
    ['Die Farbe wäscht sich in ein paar Wochen raus.',1,-10,'Ein paar Wochen?! So lange kann ich nicht warten.','Teilweise richtig, aber du lässt sie allein. Schau es mit der Meisterin an.'],
    ['Ich färbe es gleich nochmal heller.',0,5,'Heute noch? Geht das denn?','Farbe hellt Farbe nicht auf. Eine Korrektur plant die Meisterin.']]},
   {k:'(Die Meisterin schlägt eine sanfte Farbkorrektur vor.) Und das muss ich jetzt auch noch bezahlen?',o:[
    ['Das bespricht die Meisterin gleich mit Ihnen. Uns ist wichtig, dass Sie zufrieden aus dem Salon gehen.',2,10,'Okay, das klingt fair.','Über Kosten und Kulanz entscheidet die Meisterin. Sag das ehrlich.'],
    ['Nein, das machen wir sicher gratis.',0,15,'Gut, das will ich auch hoffen.','Gut gemeint, aber das darfst du nicht versprechen. Das entscheidet die Meisterin.'],
    ['Ja, natürlich, das ist ja eine neue Leistung.',0,-20,'Das ist ja wohl eine Frechheit!','Das entscheidest nicht du, und so klingt es wie ein Vorwurf.']]},
   {k:'(Nach der Korrektur.) Ja, so passt es jetzt.',o:[
    ['Das freut mich sehr. Danke, dass Sie gleich zu uns gekommen sind. Ich trage alles in Ihre Kundenkarte ein, damit es nächstes Mal sofort passt.',2,15,'Danke. Ich komm wieder.','Danken und die Kundenkarte ergänzen: So wird aus einer Beschwerde eine treue Kundin.'],
    ['Gut. Tschüss.',1,0,'Tschüss.','In Ordnung, aber Dank und Kundenkarte fehlen.'],
    ['Na sehen Sie, war ja gar nicht so schlimm.',0,-15,'Für mich schon.','Das spielt ihren Ärger herunter.']]}
  ]}
];

(function () {
  var SB_URL = 'https://wrxlaltgtgkdomklgrlj.supabase.co';
  var SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndyeGxhbHRndGdrZG9ta2xncmxqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQyNDYwMzYsImV4cCI6MjA5OTgyMjAzNn0.Bw8ch-EJb_cLYTwxHdpjUJWgoCjje3Jc32pB0yiBS8g'; // öffentlicher anon-Schlüssel
  var KEY = 'ghd-rollenspiel', TYP = 'rollenspiel';
  var LJ = ['1. Lehrjahr', '2. Lehrjahr', '3. Lehrjahr'];
  var THEMEN = ['Beratungsgespräch & Kundenkommunikation', 'Kundenberatung', 'Kundenkommunikation Fortgeschritten'];
  var L = window.ROLLENSPIEL;
  var ORIG = JSON.parse(JSON.stringify(L));
  var stand = lesen();

  function lesen() { try { var d = JSON.parse(localStorage.getItem(KEY) || 'null'); return d && typeof d === 'object' ? d : {}; } catch (e) { return {}; } }
  function merken() { try { localStorage.setItem(KEY, JSON.stringify(stand)); } catch (e) {} }
  function client() {
    try { return window.sb2 || window.__ghdSb || (window.supabase && (window.__ghdSb = window.supabase.createClient(SB_URL, SB_KEY))); } catch (e) { return null; }
  }
  function txt(x) { return typeof x === 'string' && x.trim() !== ''; }
  function zahl(x, a, b) { return typeof x === 'number' && isFinite(x) && x >= a && x <= b; }
  // Nur vollständige Gespräche anzeigen; alles andere wird ignoriert.
  function gueltig(w) {
    if (!w || typeof w !== 'object') return false;
    if (!txt(w.t) || !txt(w.kurz) || !txt(w.szene) || !txt(w.merk)) return false;
    if (LJ.indexOf(w.lj) < 0 || THEMEN.indexOf(w.th) < 0 || !zahl(w.start, 0, 100)) return false;
    if (!Array.isArray(w.s) || w.s.length < 2 || w.s.length > 8) return false;
    return w.s.every(function (S) {
      return S && txt(S.k) && Array.isArray(S.o) && S.o.length === 3 &&
        S.o.some(function (o) { return o && o[1] === 2; }) &&
        S.o.every(function (o) { return Array.isArray(o) && o.length === 5 && txt(o[0]) && [0, 1, 2].indexOf(o[1]) >= 0 && zahl(o[2], -50, 50) && txt(o[3]) && txt(o[4]); });
    });
  }
  function sauber(id, w, extra) {
    return Object.assign({ id: id, lj: w.lj, th: w.th, t: w.t, kurz: w.kurz, szene: w.szene, start: w.start, merk: w.merk,
      s: w.s.map(function (S) { return { k: S.k, o: S.o.map(function (o) { return o.slice(0, 5); }) }; }) }, extra);
  }

  function anwenden() {
    var neu = [];
    ORIG.forEach(function (g) {
      var w = stand[g.id];
      if (w && w.geloescht) return;
      if (gueltig(w)) { neu.push(sauber(g.id, w, { geaendert: true })); return; }
      neu.push(JSON.parse(JSON.stringify(g)));
    });
    Object.keys(stand).sort().forEach(function (k) {
      var w = stand[k];
      if (k.indexOf('neu:') === 0 && w && !w.geloescht && gueltig(w)) neu.push(sauber(k, w, { neu: true }));
    });
    L.length = 0;
    neu.forEach(function (g) { L.push(g); });
  }

  // Nur mit Anmeldung laden: ohne Sitzung liefert die Tabelle nichts, der gemerkte Stand bleibt.
  function laden(fertig) {
    var c = client();
    if (!c || !c.from || !c.auth) { if (fertig) fertig(false); return; }
    c.auth.getSession().then(function (r) {
      if (!r || !r.data || !r.data.session) { if (fertig) fertig(false); return; }
      return c.from('lerntool_daten').select('schluessel,wert').eq('typ', TYP).then(function (r2) {
        if (!r2 || r2.error || !r2.data) { if (fertig) fertig(false); return; }
        var n = {};
        r2.data.forEach(function (z) { try { n[z.schluessel] = JSON.parse(z.wert); } catch (e) {} });
        var vorher = JSON.stringify(stand);
        stand = n; merken(); anwenden();
        if (vorher !== JSON.stringify(stand)) {
          try { if (typeof window.rollenspielGeaendert === 'function') window.rollenspielGeaendert(); } catch (e) {}
        }
        if (fertig) fertig(true);
      });
    }).catch(function () { if (fertig) fertig(false); });
  }

  // Speichern (nur Meisterin, RLS prüft serverseitig). wert = Gespräch, {geloescht:true} oder null (= Änderung entfernen)
  function speichern(schluessel, wert) {
    var c = client();
    if (!c || !c.from) return Promise.reject(new Error('Keine Verbindung'));
    if (wert && !wert.geloescht && !gueltig(wert)) return Promise.reject(new Error('Gespräch unvollständig'));
    var tab = c.from('lerntool_daten');
    var weiter = function (r) {
      if (r && r.error) throw r.error;
      if (wert === null) delete stand[schluessel]; else stand[schluessel] = wert;
      merken(); anwenden();
      return true;
    };
    if (wert === null) return tab.delete().eq('typ', TYP).eq('schluessel', schluessel).then(weiter);
    var text = JSON.stringify(wert);
    return tab.select('schluessel').eq('typ', TYP).eq('schluessel', schluessel).limit(1).then(function (r) {
      if (r && r.error) throw r.error;
      var da = r && r.data && r.data.length;
      if (!da) return tab.insert({ typ: TYP, schluessel: schluessel, wert: text }).then(weiter);
      // Ohne Meisterin-Recht ändert RLS still keine Zeile: das als Fehler melden
      return tab.update({ wert: text }).eq('typ', TYP).eq('schluessel', schluessel).select('schluessel').then(function (r2) {
        if (r2 && !r2.error && !(r2.data && r2.data.length)) throw new Error('Keine Berechtigung');
        return weiter(r2);
      });
    });
  }

  window.ROLLENSPIEL_DATEN = {
    LJ: LJ, THEMEN: THEMEN,
    laden: laden, speichern: speichern, gueltig: gueltig,
    stand: function () { return stand; },
    original: function (id) { var o = ORIG.filter(function (g) { return g.id === id; })[0]; return o ? JSON.parse(JSON.stringify(o)) : null; }
  };

  anwenden();   // zuerst den gemerkten Stand
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { laden(); });
  else laden();
})();
