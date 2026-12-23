// Fachbegriff-Wörterbuch: einfache Erklärung + Übersetzung in 7 Sprachen.
// Für Lehrlinge mit Deutsch als Zweitsprache (Barrierefreiheit).
//
// Zwei Teile:
//  1. Daten (window.FACHBEGRIFFE) – auch für fachbegriffe.html
//  2. Antippen im Quiz: Mit data-ziele eingebunden, werden Fachbegriffe in
//     Fragen und Erklärungen dünn gepunktet unterstrichen. Antippen zeigt
//     Erklärung und Übersetzung.
//       <script src="fachbegriffe.js?v=…" data-ziele="#q-txt ; #q-feedback" defer></script>
//     data-ziele: CSS-Selektoren, getrennt durch „;“. Antwort-Knöpfe NICHT
//     angeben (Antippen würde sonst die Antwort wählen).
//     data-gruppe (optional): CSS-Selektor eines Abschnitts. Ein Begriff wird
//       pro Abschnitt nur einmal unterstrichen (für lange Lern-Seiten).
//     data-max (optional): höchstens so viele Begriffe pro Feld (Standard 5).
//     data-unter (optional): CSS-Selektoren der Fragen, getrennt durch „;“.
//       Ist eine Sprache gewählt, steht unter der Frage eine Zeile mit den
//       Fachbegriffen und ihrer Übersetzung („Oxidant = oksidan · …“).
//       Für Lern-Seiten mit Abschnitten: „anker | bereich“, z. B.
//       „section.block > header > p | section.block“ – die Zeile steht nach
//       dem Anker und zeigt die Begriffe aus dem ganzen Abschnitt.
//       Ohne gewählte Sprache steht dort „🌐 Sprache für Fachbegriffe wählen“.
//     data-nur-uebersetzung (optional): nur Übersetzung zeigen, keine deutsche
//       Erklärung – für Tests (Schnuppertag), damit nichts verraten wird.
//     Nie markiert wird Text in Knöpfen, Links, Chips, Formularfeldern und in
//     allem, was antippbar ist (onclick, data-a, data-act, role=button, tabindex).
//
// Keine Daten am Server. Gemerkt wird nur die gewählte Sprache, im Browser
// (localStorage „fb_sprache“), als Bequemlichkeit.
//
// ÜBERSETZUNGEN: KI-Entwurf (2026-11-16), Korrekturen aus der Durchsicht vom
// 2026-11-16 eingearbeitet (26 Begriffe). Alle 7 Sprachen sind geprüft
// (Auskunft der Inhaberin, 2026-12-23). Kommt eine neue, noch ungeprüfte
// Sprache dazu, hier in GEPRUEFT auf false setzen – dann erscheint für sie
// der Hinweis „noch nicht geprüft“.
// Abschnitt „Schnitttechnik“, „Werkzeuge & Salon“ und „Frisur, Styling &
// Gesicht“ (2026-11-18): Begriffe aus „Das kleine Wörterbuch der
// Fachausdrücke FriseurInnen“ (AK/vida Wien). en/tr/BKS/ar daran angelehnt,
// fa/uk/ro KI-Entwurf; Erklärungen in einfachem Deutsch neu geschrieben.
// Neue Begriffe: [Begriff, 'Formen|im|Text' (für das Erkennen, ohne Endungen
// wie -e/-en/-s), Erklärung in einfachem Deutsch, [en, tr, bks, ar, fa, uk, ro]]
(function () {
  var SPRACHEN = [
    {k: 'en', n: 'Englisch', e: 'English'},
    {k: 'tr', n: 'Türkisch', e: 'Türkçe'},
    {k: 'bs', n: 'BKS', e: 'Bosanski / Hrvatski / Srpski'},
    {k: 'ar', n: 'Arabisch', e: 'العربية', rtl: true},
    {k: 'fa', n: 'Dari / Farsi', e: 'دری / فارسی', rtl: true},
    {k: 'uk', n: 'Ukrainisch', e: 'Українська'},
    {k: 'ro', n: 'Rumänisch', e: 'Română'}
  ];
  var GEPRUEFT = {en: true, tr: true, bs: true, ar: true, fa: true, uk: true, ro: true};

  var B = [
    // ── Haar ──
    ['Haarschaft', 'Haarschaft', 'Der Teil des Haares, den man sieht. Er ist außerhalb der Kopfhaut.',
      ['hair shaft', 'saç gövdesi', 'stablo vlasi', 'ساق الشعرة', 'ساقه مو', 'стрижень волосини', 'tija firului de păr']],
    ['Haarwurzel', 'Haarwurzel', 'Der Teil des Haares, der in der Haut steckt. Dort wächst das Haar.',
      ['hair root', 'saç kökü', 'korijen vlasi', 'جذر الشعرة', 'ریشه مو', 'корінь волосини', 'rădăcina firului de păr']],
    ['Haarfollikel', 'Haarfollikel|Follikel', 'Eine kleine Hülle in der Haut. Darin wächst das Haar.',
      ['hair follicle', 'saç folikülü', 'folikul dlake', 'جريب الشعرة', 'فولیکول مو', 'волосяний фолікул', 'folicul de păr']],
    ['Papille', 'Papille|Haarpapille', 'Sitzt ganz unten in der Haarwurzel. Sie versorgt das Haar mit Nährstoffen aus dem Blut.',
      ['papilla (dermal papilla)', 'papilla (saç papillası)', 'papila', 'الحليمة الجلدية', 'پاپیلای مو', 'сосочок волосини', 'papila']],
    ['Schuppenschicht', 'Schuppenschicht|Kutikula|Cuticula', 'Die äußerste Schicht des Haares. Sie liegt wie Dachziegel übereinander und schützt das Haar.',
      ['cuticle', 'kütikül (pul tabakası)', 'kutikula (vanjski sloj)', 'الطبقة الحرشفية (الكيوتيكل)', 'کوتیکول (لایه فلسی)', 'кутикула', 'cuticula']],
    ['Faserschicht', 'Faserschicht|Kortex|Cortex|Rindenschicht', 'Die mittlere, dickste Schicht des Haares. Hier sitzen die Farbpigmente. Sie macht das Haar fest und elastisch.',
      ['cortex', 'korteks', 'korteks', 'القشرة (الكورتكس)', 'کورتکس', 'кортекс', 'cortex']],
    ['Markschicht', 'Markschicht|Medulla|Haarmark', 'Die innerste Schicht des Haares. Feines Haar hat oft keine.',
      ['medulla', 'medulla (öz)', 'medula (srž)', 'النخاع', 'مدولا (مغز مو)', 'медула (серцевина)', 'medulara']],
    ['Keratin', 'Keratin', 'Ein Eiweiß. Haare und Nägel bestehen hauptsächlich daraus.',
      ['keratin', 'keratin', 'keratin', 'الكيراتين', 'کراتین', 'кератин', 'keratina']],
    ['Melanin', 'Melanin|Eumelanin|Phäomelanin', 'Der natürliche Farbstoff im Haar. Eumelanin macht braun bis schwarz, Phäomelanin rötlich bis gelb.',
      ['melanin', 'melanin', 'melanin', 'الميلانين', 'ملانین', 'меланін', 'melanina']],
    ['Porosität', 'Porosität|porös', 'Wie stark das Haar Wasser und Farbe aufnimmt. Poröses Haar ist geschädigt, die Schuppenschicht steht offen.',
      ['porosity', 'gözeneklilik', 'poroznost', 'المسامية', 'تخلخل مو', 'пористість', 'porozitate']],
    ['Elastizität', 'Elastizität|elastisch', 'Wie weit sich ein nasses Haar dehnen lässt und wieder zurückgeht. Gesundes Haar ist elastisch.',
      ['elasticity', 'esneklik', 'elastičnost', 'المرونة', 'کشسانی', 'еластичність', 'elasticitate']],
    ['Haarstruktur', 'Haarstruktur', 'Wie das Haar beschaffen ist: fein, mittel oder dick, glatt, wellig oder lockig.',
      ['hair texture', 'saç yapısı', 'struktura kose', 'بنية الشعر', 'ساختار مو', 'структура волосся', 'structura părului']],
    ['Wirbel', 'Wirbel|Haarwirbel', 'Eine Stelle, an der die Haare im Kreis wachsen. Wichtig beim Schneiden.',
      ['cowlick (whorl)', 'saç dönmesi (girdap)', 'vrtlog (kose)', 'دوامة الشعر', 'چرخش مو', 'вихор (волосся)', 'vârtej (de păr)']],
    ['Haarausfall', 'Haarausfall|Alopezie', 'Wenn mehr Haare ausfallen als nachwachsen. Fachwort: Alopezie.',
      ['hair loss (alopecia)', 'saç dökülmesi (alopesi)', 'opadanje kose (alopecija)', 'تساقط الشعر', 'ریزش مو', 'випадіння волосся (алопеція)', 'căderea părului (alopecie)']],

    // ── Haut & Kopfhaut ──
    ['Kopfhaut', 'Kopfhaut', 'Die Haut auf dem Kopf, auf der die Haare wachsen.',
      ['scalp', 'saçlı deri', 'vlasište', 'فروة الرأس', 'پوست سر', 'шкіра голови', 'scalp']],
    ['Oberhaut', 'Oberhaut|Epidermis', 'Die oberste Schicht der Haut. Fachwort: Epidermis.',
      ['epidermis', 'epidermis (üst deri)', 'epiderma (pokožica)', 'البشرة', 'اپیدرم (روپوست)', 'епідерміс', 'epiderma']],
    ['Lederhaut', 'Lederhaut|Dermis', 'Die Schicht unter der Oberhaut. Dort sitzen Haarwurzeln, Talgdrüsen und Blutgefäße.',
      ['dermis', 'dermis', 'dermis (koža)', 'الأدمة', 'درم', 'дерма', 'derm']],
    ['Talg', 'Talg|Talgdrüse|Sebum', 'Das natürliche Fett der Haut. Es kommt aus den Talgdrüsen und schützt Haut und Haar.',
      ['sebum', 'sebum (cilt yağı)', 'sebum (loj)', 'الزهم (دهون البشرة)', 'چربی پوست (سبوم)', 'шкірне сало (себум)', 'sebum']],
    ['Seborrhoe', 'Seborrhoe|Seborrhö', 'Die Haut bildet zu viel Talg. Haare und Kopfhaut werden schnell fettig.',
      ['seborrhoea (oily skin)', 'sebore (yağlı deri)', 'seboreja', 'الزهام (دهون زائدة)', 'سبوره (چربی زیاد پوست)', 'себорея', 'seboree']],
    ['Schuppen', 'Kopfschuppen|Schuppen', 'Kleine weiße Hautteilchen von der Kopfhaut, trocken oder fettig.',
      ['dandruff', 'kepek', 'perut', 'قشرة الرأس', 'شوره', 'лупа', 'mătreață']],
    ['Ekzem', 'Ekzem|Kontaktekzem', 'Eine entzündete, rote, juckende Haut. Bei Friseur:innen oft an den Händen, z. B. durch Wasser oder Chemie.',
      ['eczema', 'egzama', 'ekcem', 'الإكزيما', 'اگزما', 'екзема', 'eczemă']],
    ['Läuse', 'Läuse|Kopfläuse|Nissen', 'Kleine Insekten im Haar. Nissen sind ihre Eier. Dann wird nicht behandelt.',
      ['lice', 'bit', 'uši (vaši)', 'القمل', 'شپش', 'воші', 'păduchi']],

    // ── Sicherheit & Hygiene ──
    ['Allergietest', 'Allergietest|Epikutantest|Hauttest', 'Ein Test vor der Farbe: etwas Farbe auf die Haut, 48 Stunden warten. Wird die Haut rot oder juckt, keine Farbe.',
      ['allergy test (patch test)', 'alerji testi (yama testi)', 'test na alergiju (epikutani test)', 'اختبار الحساسية (اختبار الرقعة)', 'تست حساسیت (تست پچ)', 'алерготест (аплікаційна проба)', 'test de alergie (test epicutanat)']],
    ['Kontraindikation', 'Kontraindikation', 'Ein Grund, eine Behandlung NICHT zu machen, z. B. offene Wunden oder eine Allergie.',
      ['contraindication', 'kontrendikasyon', 'kontraindikacija', 'مانع استعمال', 'منع انجام کار (کنترااندیکاسیون)', 'протипоказання', 'contraindicație']],
    ['Desinfektion', 'Desinfektion|desinfizieren|Desinfektionsmittel', 'Krankheitserreger abtöten, z. B. auf Kämmen, Scheren und Händen.',
      ['disinfection', 'dezenfeksiyon', 'dezinfekcija', 'التطهير', 'ضدعفونی', 'дезінфекція', 'dezinfectare']],
    ['Sterilisation', 'Sterilisation|sterilisieren|steril', 'ALLE Keime abtöten, stärker als Desinfektion. Nötig bei Werkzeug, das mit Blut in Kontakt war.',
      ['sterilisation', 'sterilizasyon', 'sterilizacija', 'التعقيم', 'استریل کردن', 'стерилізація', 'sterilizare']],
    ['Hygiene', 'Hygiene|hygienisch', 'Alles, was Sauberkeit und Gesundheit schützt: Hände waschen, Werkzeug reinigen, frische Handtücher.',
      ['hygiene', 'hijyen', 'higijena', 'النظافة الصحية', 'بهداشت', 'гігієна', 'igienă']],
    ['Schutzhandschuhe', 'Schutzhandschuhe|Handschuhe', 'Handschuhe zum Schutz der Haut bei Farbe, Dauerwelle und Nassarbeit.',
      ['protective gloves', 'koruyucu eldiven', 'zaštitne rukavice', 'قفازات واقية', 'دستکش محافظ', 'захисні рукавички', 'mănuși de protecție']],

    // ── Farbe ──
    ['Oxidant', 'Oxidant|Oxidationsmittel|Entwickler|Wasserstoffperoxid|H2O2', 'Die Flüssigkeit, die mit der Farbe gemischt wird. Sie öffnet das Haar und entwickelt die Farbe. Je mehr Prozent, desto stärker.',
      ['developer (hydrogen peroxide)', 'oksidan (hidrojen peroksit)', 'oksidant (hidrogen)', 'المؤكسد (بيروكسيد الهيدروجين)', 'اکسیدان (آب اکسیژنه)', 'окисник (перекис водню)', 'oxidant (apă oxigenată)']],
    ['Oxidationsfarbe', 'Oxidationsfarbe|Coloration', 'Dauerhafte Haarfarbe. Sie wird mit Oxidant gemischt und wäscht sich nicht aus.',
      ['permanent hair colour', 'kalıcı saç boyası', 'trajna boja za kosu', 'صبغة شعر دائمة', 'رنگ موی دائمی', 'стійка фарба для волосся', 'vopsea permanentă']],
    ['Tönung', 'Tönung|Intensivtönung|Toner', 'Farbe, die nicht dauerhaft ist. Sie wäscht sich nach einigen Wochen aus.',
      ['semi-permanent colour (toner)', 'yarı kalıcı boya (ton)', 'preliv (polutrajna boja)', 'صبغة شبه دائمة', 'رنگ نیمه‌دائمی (تونر)', 'тонування', 'nuanțare (vopsea semipermanentă)']],
    ['Farbtiefe', 'Farbtiefe|Tonhöhe|Helligkeitsstufe|Grundton', 'Wie hell oder dunkel eine Farbe ist, von 1 (schwarz) bis 10 (hellstes Blond). Die erste Zahl der Farbnummer.',
      ['level (depth)', 'renk seviyesi (ton derinliği)', 'nivo (dubina) boje', 'درجة اللون (العمق)', 'درجه روشنی رنگ', 'рівень тону (глибина)', 'nivel (profunzime) de culoare']],
    ['Farbrichtung', 'Farbrichtung|Reflex|Nuance', 'Der Farbton, z. B. kupfer, gold oder asch. Die Zahlen nach dem Punkt in der Farbnummer.',
      ['tone (reflect)', 'ton yansıması (nüans)', 'nijansa (refleks)', 'انعكاس اللون', 'ته‌رنگ (انعکاس رنگ)', 'відтінок (рефлекс)', 'reflex (nuanță)']],
    ['Farbkreis', 'Farbkreis', 'Ein Kreis mit allen Farben. Farben, die sich gegenüberliegen, heben sich auf.',
      ['colour wheel', 'renk çemberi', 'krug boja', 'عجلة الألوان', 'چرخه رنگ', 'колірне коло', 'cercul culorilor']],
    ['Komplementärfarbe', 'Komplementärfarbe|Gegenfarbe', 'Die Farbe, die im Farbkreis gegenüber liegt, z. B. Blau zu Orange, Violett zu Gelb.',
      ['complementary colour', 'tamamlayıcı renk', 'komplementarna boja', 'اللون المكمل', 'رنگ مکمل', 'додатковий (комплементарний) колір', 'culoare complementară']],
    ['Neutralisieren', 'neutralisieren|Neutralisation', 'Einen ungewollten Farbton aufheben, mit seiner Gegenfarbe. Z. B. Gelbstich mit Violett.',
      ['neutralise', 'nötrleştirmek', 'neutralizirati', 'معادلة اللون', 'خنثی کردن رنگ', 'нейтралізувати', 'a neutraliza']],
    ['Pigment', 'Pigment|Farbpigment|Naturpigment', 'Kleinste Farbteilchen. Im Haar natürliche (Melanin) oder künstliche aus der Farbe.',
      ['pigment', 'pigment', 'pigment', 'الصباغ (الصبغة)', 'رنگدانه', 'пігмент', 'pigment']],
    ['Blondierung', 'Blondierung|blondieren|Blondiermittel|Bleiche', 'Das Haar stark aufhellen. Dabei werden die natürlichen Pigmente zerstört.',
      ['bleaching (lightening)', 'saç açma (açıcı)', 'blajhanje (posvjetljivanje)', 'تفتيح الشعر (سحب اللون)', 'دکلره (رنگ‌بری مو)', 'блондування (знебарвлення)', 'decolorare']],
    ['Aufhellen', 'aufhellen|Aufhellung', 'Das Haar heller machen, mit Farbe oder Blondierung.',
      ['lightening', 'açmak (renk açma)', 'posvjetljivanje', 'التفتيح', 'روشن کردن', 'освітлення', 'deschiderea culorii']],
    ['Grauabdeckung', 'Grauabdeckung|Grauanteil', 'Wie gut die Farbe graue oder weiße Haare färbt.',
      ['grey coverage', 'beyaz kapatma', 'pokrivanje sijedih', 'تغطية الشيب', 'پوشش موهای سفید', 'зафарбовування сивини', 'acoperirea firelor albe']],
    ['Ansatz', 'Ansatz|Ansatzfarbe|Nachwuchs', 'Das nachgewachsene Haar an der Kopfhaut, noch ohne Farbe.',
      ['roots (regrowth)', 'dip (saç dibi)', 'izrast (korijen)', 'منابت الشعر (الجذور)', 'ریشه (موی تازه)', 'відрослі корені', 'rădăcini (creștere)']],
    ['Längen und Spitzen', 'Längen und Spitzen|Spitzen|Haarspitzen', 'Das Haar ab dem Ansatz bis zum Ende. Die Spitzen sind die Enden, oft am trockensten.',
      ['lengths and ends', 'boylar ve uçlar', 'dužine i vrhovi', 'الأطوال والأطراف', 'ساقه و نوک مو', 'довжина і кінчики', 'lungimi și vârfuri']],
    ['Einwirkzeit', 'Einwirkzeit|Einwirkungszeit', 'Wie lange ein Mittel im Haar bleiben muss, damit es wirkt. Genau einhalten.',
      ['processing time', 'bekleme süresi', 'vrijeme djelovanja', 'مدة التفاعل', 'زمان اثر', 'час витримки', 'timp de acțiune']],
    ['Mischungsverhältnis', 'Mischungsverhältnis', 'Wie viel Farbe und wie viel Oxidant zusammenkommen, z. B. 1 : 1 oder 1 : 2.',
      ['mixing ratio', 'karışım oranı', 'omjer miješanja', 'نسبة الخلط', 'نسبت ترکیب', 'пропорція змішування', 'raport de amestec']],
    ['Vorpigmentieren', 'vorpigmentieren|Vorpigmentierung|Pre-Pigmentation', 'Fehlende Pigmente zuerst ins Haar geben, bevor man dunkler färbt. Sonst wird die Farbe grünlich oder fahl.',
      ['pre-pigmentation', 'ön pigmentleme', 'predpigmentacija', 'التصبيغ المسبق', 'پیش‌رنگ‌دهی', 'препігментація', 'prepigmentare']],
    ['Strähnen', 'Strähnen|Foliensträhnen|Highlights', 'Einzelne Haarpartien, die heller oder anders gefärbt werden, oft mit Folie.',
      ['highlights', 'röfle', 'pramenovi', 'خصل ملونة (هايلايت)', 'هایلایت', 'пасма (мелірування)', 'șuvițe']],
    ['Balayage', 'Balayage', 'Eine Strähnentechnik: Die Farbe wird frei mit dem Pinsel aufgestrichen, für einen weichen, natürlichen Verlauf.',
      ['balayage', 'balyaj', 'balayage', 'البالياج', 'بالیاژ', 'балаяж', 'balayage']],
    ['pH-Wert', 'pH-Wert|pH', 'Zeigt, ob etwas sauer (unter 7) oder alkalisch (über 7) ist. Haut und Haar mögen etwa 4,5 bis 5,5.',
      ['pH value', 'pH değeri', 'pH vrijednost', 'الرقم الهيدروجيني', 'پی‌اچ', 'рівень pH', 'valoarea pH']],
    ['alkalisch', 'alkalisch|Alkali', 'Das Gegenteil von sauer (pH über 7). Alkalische Mittel öffnen die Schuppenschicht.',
      ['alkaline', 'alkali (bazik)', 'alkalno (lužnato)', 'قلوي', 'قلیایی', 'лужний', 'alcalin']],

    // ── Umformung ──
    ['Dauerwelle', 'Dauerwelle|Dauerwellen', 'Das Haar wird dauerhaft gewellt oder gelockt: wickeln, Wellmittel, fixieren.',
      ['perm', 'perma', 'trajna ondulacija', 'التمويج الدائم (البيرم)', 'فر دائم (پرم)', 'хімічна завивка', 'permanent']],
    ['Wickler', 'Wickler|Dauerwellwickler', 'Kleine Rollen, auf die das Haar bei der Dauerwelle gewickelt wird. Die Größe bestimmt die Locke.',
      ['perm rod (curler)', 'bigudi', 'vikleri (uvijači)', 'لفافة الشعر (البكرة)', 'بیگودی', 'бігуді (коклюшка)', 'bigudiu']],
    ['Wellmittel', 'Wellmittel|Umformungsmittel|Dauerwellflüssigkeit', 'Die Flüssigkeit, die das Haar weich macht, damit es die Form der Wickler annimmt.',
      ['perm lotion (waving lotion)', 'perma losyonu', 'sredstvo za trajnu', 'محلول التمويج', 'محلول فر', 'завивальний склад', 'soluție de permanent']],
    ['Fixierung', 'Fixierung|fixieren|Fixiermittel|Fixierer', 'Der letzte Schritt der Dauerwelle. Er macht die neue Form im Haar fest.',
      ['neutralising (fixing)', 'sabitleme (nötralizasyon)', 'fiksiranje', 'التثبيت (المثبت)', 'فیکساتور (تثبیت)', 'фіксація (фіксаж)', 'fixare (neutralizare)']],
    ['Disulfidbrücke', 'Disulfidbrücke|Schwefelbrücke|Doppelschwefelbrücke', 'Feste Verbindungen im Haar. Sie geben die Form. Die Dauerwelle öffnet und schließt sie neu.',
      ['disulphide bond', 'disülfit bağı', 'disulfidna veza', 'الرابطة ثنائية الكبريتيد', 'پیوند دی‌سولفید', 'дисульфідний зв’язок', 'legătură disulfurică']],
    ['Glättung', 'Glättung|glätten|Haarglättung', 'Lockiges oder welliges Haar glatt machen, mit Chemie oder Hitze.',
      ['straightening', 'düzleştirme', 'ravnanje kose', 'فرد الشعر', 'صاف کردن مو', 'випрямлення', 'îndreptare']],
    ['Wasserwelle', 'Wasserwelle|Wasserwellen', 'Wellen, die mit Kamm und Fingern ins nasse Haar gelegt werden.',
      ['finger waves', 'su dalgası (parmak dalgası)', 'vodeni val', 'موجات الأصابع (التمويج المائي)', 'موج انگشتی', 'холодна хвиля', 'ondulație cu apă (valuri cu degetele)']],

    // ── Schnitt & Form ──
    ['Abteilung', 'Abteilung|abteilen|Abteilungen', 'Das Haar in Bereiche teilen, damit man sauber und Schritt für Schritt arbeitet.',
      ['section (sectioning)', 'ayırma (bölme)', 'dijeljenje na sekcije', 'تقسيم الشعر (قسم)', 'بخش‌بندی مو', 'сектор (поділ на зони)', 'secțiune (secționare)']],
    ['Scheitel', 'Scheitel|Mittelscheitel|Seitenscheitel', 'Die Linie, an der das Haar nach zwei Seiten fällt.',
      ['parting', 'saç ayrımı', 'razdjeljak', 'فرق الشعر', 'فرق سر', 'проділ', 'cărare']],
    ['Kontur', 'Kontur|Konturen|Konturenschnitt', 'Der äußere Rand der Frisur, z. B. an Stirn, Ohren und Nacken.',
      ['outline (perimeter)', 'kontür', 'kontura', 'الحدود الخارجية للقصة', 'خط دور (کانتور)', 'контур', 'contur']],
    ['Stufenschnitt', 'Stufenschnitt|Stufenhaarschnitt|Stufung', 'Ein Schnitt, bei dem die Haare oben kürzer und unten länger sind. Gibt Volumen und Bewegung.',
      ['layered cut', 'katlı kesim', 'stepenasto šišanje (slojevi)', 'قصة متدرجة (طبقات)', 'کوتاهی لایه‌ای', 'каскадна стрижка', 'tunsoare în straturi']],
    ['Graduierung', 'Graduierung|graduiert|Graduation', 'Die Haare werden schräg geschnitten, so dass sie aufeinander liegen. Gibt Fülle, z. B. im Nacken beim Bob.',
      ['graduation', 'degrade (gradasyon)', 'graduacija', 'التدرج', 'گرادوئه (تدریجی)', 'градуювання', 'graduare']],
    ['Effilieren', 'effilieren|Effilierschere|Effilation', 'Das Haar ausdünnen, damit es leichter und weicher fällt. Mit Effilierschere oder Messer.',
      ['thinning (texturising)', 'efile (inceltme)', 'stanjivanje (efiliranje)', 'ترقيق الشعر', 'پیتاژ کردن (کم‌پشت کردن مو)', 'філірування', 'efilare']],
    ['Fallrichtung', 'Fallrichtung|Wuchsrichtung', 'In welche Richtung das Haar natürlich fällt oder wächst.',
      ['direction of fall (growth)', 'saçın düşüş (çıkış) yönü', 'smjer pada (rasta) kose', 'اتجاه نمو الشعر', 'جهت ریزش (رشد) مو', 'напрям росту волосся', 'direcția de creștere']],
    ['Oberkopf', 'Oberkopf', 'Der obere Bereich des Kopfes.',
      ['top of the head', 'tepe', 'tjeme', 'أعلى الرأس', 'بالای سر', 'тім’яна зона', 'creștet']],
    ['Hinterkopf', 'Hinterkopf', 'Der hintere, gewölbte Bereich des Kopfes.',
      ['back of the head', 'arka kafa', 'potiljak', 'مؤخرة الرأس', 'پشت سر', 'потилиця', 'partea din spate a capului']],
    ['Nacken', 'Nacken|Nackenbereich|Nackenlinie', 'Der Bereich am Hals unter dem Hinterkopf.',
      ['nape', 'ense', 'zatiljak', 'مؤخرة العنق', 'پس گردن', 'шия (зона шиї)', 'ceafă']],
    ['Gesichtsform', 'Gesichtsform', 'Die Form des Gesichts, z. B. oval, rund, eckig. Der Schnitt soll dazu passen.',
      ['face shape', 'yüz şekli', 'oblik lica', 'شكل الوجه', 'فرم صورت', 'форма обличчя', 'forma feței']],
    ['Hochsteckfrisur', 'Hochsteckfrisur|Hochstecken', 'Eine Frisur, bei der das Haar nach oben genommen und festgesteckt wird.',
      ['updo', 'topuz (toplama saç)', 'podignuta frizura (punđa)', 'تسريحة مرفوعة', 'شینیون', 'зачіска з підібраним волоссям', 'coafură prinsă (coc)']],
    ['Rundbürste', 'Rundbürste', 'Eine runde Bürste zum Föhnen. Gibt Volumen und Schwung.',
      ['round brush', 'yuvarlak fön fırçası', 'okrugla četka', 'فرشاة دائرية', 'برس گرد', 'кругла щітка (брашинг)', 'perie rotundă']],
    ['Föhnen', 'föhnen|Föhnfrisur', 'Das Haar mit dem Föhn trocknen und in Form bringen.',
      ['blow-drying', 'fön çekmek', 'feniranje', 'تجفيف الشعر بالسشوار', 'سشوار کشیدن', 'укладання феном', 'coafat cu foehnul']],
    ['Rasiermesser', 'Rasiermesser|Rasur', 'Ein sehr scharfes Messer für Rasur und Konturen. Nach jedem Gast neue Klinge.',
      ['straight razor (shaving)', 'ustura (tıraş)', 'britva (brijanje)', 'موس الحلاقة (الحلاقة)', 'تیغ (اصلاح صورت)', 'небезпечна бритва (гоління)', 'brici (bărbierit)']],

    // ── Pflege & Produkte ──
    ['Spülung', 'Spülung|Conditioner', 'Pflege nach dem Shampoo. Sie schließt die Schuppenschicht, das Haar lässt sich leichter kämmen.',
      ['conditioner', 'saç kremi', 'regenerator', 'البلسم', 'نرم‌کننده مو', 'кондиціонер', 'balsam']],
    ['Haarkur', 'Haarkur|Kur|Haarmaske', 'Intensive Pflege für trockenes oder geschädigtes Haar. Wirkt länger ein als eine Spülung.',
      ['hair treatment (mask)', 'saç bakım maskesi', 'maska (tretman) za kosu', 'ماسك الشعر', 'ماسک مو', 'маска для волосся', 'mască (tratament) de păr']],
    ['Tenside', 'Tensid|Tenside', 'Die waschaktiven Stoffe im Shampoo. Sie lösen Fett und Schmutz.',
      ['surfactants', 'yüzey aktif maddeler', 'tenzidi', 'المواد الخافضة للتوتر السطحي', 'مواد شوینده (سورفکتانت)', 'ПАР (поверхнево-активні речовини)', 'agenți tensioactivi']],

    // ── Beratung ──
    ['Beratungsgespräch', 'Beratungsgespräch|Beratung', 'Das Gespräch vor der Arbeit: Was wünscht die Kundin, was passt zu ihr, was ist möglich?',
      ['consultation', 'danışmanlık görüşmesi', 'konsultacija (savjetovanje)', 'جلسة الاستشارة', 'مشاوره', 'консультація', 'consultație']],
    ['Haardiagnose', 'Haardiagnose|Diagnose|Haaranalyse', 'Haar und Kopfhaut genau ansehen und prüfen, bevor man arbeitet.',
      ['hair analysis', 'saç analizi', 'analiza kose', 'تحليل الشعر', 'بررسی مو', 'діагностика волосся', 'diagnosticul părului']],
    ['Kundenkartei', 'Kundenkartei|Kundenkarte', 'Hier steht, was bei einer Kundin gemacht wurde, z. B. die Farbrezeptur.',
      ['client record card', 'müşteri kartı', 'karton klijenta', 'بطاقة العميل', 'پرونده مشتری', 'картка клієнта', 'fișa clientului']],
    ['Rezeptur', 'Rezeptur|Farbrezeptur', 'Die genaue Mischung: welche Farbe, wie viel, welcher Oxidant, wie lange.',
      ['formula (colour formula)', 'formül (renk formülü)', 'receptura (formula boje)', 'التركيبة (وصفة اللون)', 'فرمول رنگ', 'рецептура (формула фарбування)', 'rețetă (formula culorii)']],

    // ── Hände & Nägel ──
    ['Maniküre', 'Maniküre', 'Pflege der Hände und Fingernägel.',
      ['manicure', 'manikür', 'manikura', 'المانيكير (العناية بالأظافر)', 'مانیکور', 'манікюр', 'manichiură']],
    ['Nagelhaut', 'Nagelhaut', 'Die dünne Haut am Rand des Nagels. Sie schützt vor Keimen.',
      ['cuticle (nail)', 'tırnak eti', 'zanoktica', 'جلدة الظفر', 'کوتیکول ناخن', 'кутикула нігтя', 'cuticula unghiei']],
    ['Nagelmöndchen', 'Nagelmöndchen|Lunula', 'Der helle Halbmond unten am Nagel. Fachwort: Lunula.',
      ['lunula', 'tırnak ayı (lunula)', 'lunula (polumjesec)', 'هلال الظفر', 'هلال ناخن', 'лунка нігтя', 'lunula']],

    // ── Schnitttechnik (aus „Das kleine Wörterbuch der Fachausdrücke“, AK/vida Wien) ──
    ['Zonen', 'Kopfzone|Zoneneinteilung|Haarzone', 'Vor dem Schneiden wird der Kopf in große Bereiche geteilt, z. B. Oberkopf, Seiten, Hinterkopf und Nacken.',
      ['sections (head zones)', 'ayırma (saç bölgeleri)', 'zone (sekcije)', 'أقسام الرأس', 'نواحی سر', 'зони голови', 'zonele capului']],
    ['Passé', 'Passé|Passée|Passee', 'Eine dünne, abgeteilte Haarpartie. Man schneidet, wickelt oder färbt Passé für Passé.',
      ['subsection (slice)', 'ince ayırım (tutam)', 'pramen (tanka sekcija)', 'خصلة مقسومة', 'تار جداشده (پاسه)', 'тонке пасмо (зріз)', 'șuviță (secțiune subțire)']],
    ['Schnittlinie', 'Schnittlinie|Design Line', 'Die Linie, an der man das Haar schneidet. Der zuerst geschnittene Passé gibt die Linie vor.',
      ['design line', 'saç kesim çizgisi', 'linija rezanja', 'خط القص', 'خط برش', 'лінія зрізу', 'linia de tăiere']],
    ['Führungslinie', 'Führungslinie|Leitsträhne|Leitlinie', 'Die zuerst geschnittene Linie. Nach ihr werden alle weiteren Passés geschnitten.',
      ['guide (visible design line)', 'öncü çizgi', 'linija vodilja / vodeća linija', 'الخط الدليلي', 'خط راهنما', 'контрольне пасмо', 'șuviță-ghid (linie de ghidaj)']],
    ['Basislinie', 'Basislinie|Basis-Linie', 'Ein Passé wird geschnitten und gilt dann als Längen-Vorgabe für eine ganze Zone.',
      ['guideline (base line)', 'temel çizgi', 'osnovna linija', 'الخط الأساسي', 'خط پایه', 'базова лінія', 'linie de bază']],
    ['Schnittwinkel', 'Schnittwinkel|Erhebungswinkel|Elevation|Abhebewinkel', 'Wie weit man das Haar beim Schneiden vom Kopf abhebt, z. B. 0°, 45° oder 90°.',
      ['projection angle (elevation)', 'kesim açısı', 'ugao rezanja / kut rezanja', 'زاوية القص', 'زاویه برش', 'кут відтягування', 'unghi de tăiere (elevație)']],
    ['Schnittwinkel öffnen', 'Schnittwinkel öffnen|Winkel öffnen', 'Jeden neuen Passé etwas höher heben als den vorigen. So entsteht eine gleichmäßige Stufung.',
      ['projection increase', 'kesim açısını açmak', 'otvoriti ugao rezanja / povećati kut', 'فتح زاوية القص', 'باز کردن زاویه برش', 'збільшити кут відтягування', 'deschiderea unghiului de tăiere']],
    ['Schnittwinkel schließen', 'Schnittwinkel schließen|Schnittwinkel schliessen|Winkel schließen', 'Alle Passés werden zur ersten Schnittlinie gezogen. Das Haar wird nach außen länger, die Stufung sehr unterschiedlich.',
      ['stationary design line', 'kesim açısını kapatmak', 'zatvoriti ugao rezanja / smanjiti kut', 'إغلاق زاوية القص', 'بستن زاویه برش', 'зменшити кут (нерухома лінія)', 'închiderea unghiului de tăiere (linie fixă)']],
    ['Abstufen durch Anheben', 'Abstufen durch Anheben', 'Eine waagrecht abgeteilte Partie wird angehoben. Je höher, desto stärker die Stufung.',
      ['cutting with projection', 'kaldırarak kat kesimi', 'stepenovanje pod uglom / gradacija izdizanjem', 'القص بميل', 'پله‌ای کردن با بالا بردن مو', 'ступінчаста стрижка з відтягуванням', 'treptare prin ridicare']],
    ['Vertikal stufen', 'vertikal stufen|vertikale Stufung', 'Das Haar wird senkrecht abgeteilt, im rechten Winkel (90°) zum Kopf gehalten und waagrecht geschnitten.',
      ['cutting with vertical partings', 'dikey kat kesimi', 'vertikalno stepenovanje / okomita gradacija', 'تدريج رأسي', 'پله‌ای عمودی', 'вертикальна ступінчастість', 'treptare verticală']],
    ['Negativ stufen', 'negativ stufen|negative Stufung|Massivform|Solid Form', 'Das Haar wird im natürlichen Fall auf eine Länge geschnitten. Die Außenlinie bleibt kompakt, ohne sichtbare Stufen.',
      ['solid form', 'negatif kat kesimi', 'negativno stepenovanje / negativna gradacija', 'شكل متساوٍ', 'فرم یکپارچه (پله منفی)', 'суцільна форма', 'formă compactă (treptare negativă)']],
    ['Gleichmäßige Stufung', 'gleichmäßige Stufung|gleichmässige Stufung', 'Jeder Passé wird im gleichen Winkel angehoben und geschnitten. Die Stufen sind überall gleich.',
      ['consistent layering (graduation)', 'eşit şekilde kat kesimi', 'ravnomjerno stepenovanje / jednakomjerna gradacija', 'التدريج الموحد', 'پله‌ای یکنواخت', 'рівномірна ступінчастість', 'treptare uniformă']],
    ['Stufung durch Verschiebung', 'Stufung durch Verschiebung|Verschiebetechnik', 'Die Passés werden nacheinander verschoben, dadurch wird der Winkel wieder kleiner. Es entsteht eine gut strukturierte Form.',
      ['shifting technique', 'kaydırarak kat kesimi', 'stepenovanje pomicanjem / gradacija pomakom', 'التدريج بالترحيل', 'پله‌ای با جابه‌جایی', 'ступінчастість зі зміщенням', 'treptare prin deplasare']],
    ['Innere Stufung', 'innere Stufung', 'Die Seitenhaare werden zu einer Führungslinie in der Mitte gezogen und geschnitten. Die Form wölbt sich nach innen (konkav).',
      ['conversion layering', 'iç kat kesimi', 'unutrašnje stepenovanje / unutarnja gradacija', 'تدريج داخلي', 'پله‌ای داخلی', 'внутрішня ступінчастість', 'treptare interioară']],
    ['Fortschreitende Stufung', 'fortschreitende Stufung', 'Das Haar wird durchgehend geschnitten. Zum Hinterkopf hin wird die Stufung immer stärker.',
      ['increasing graduation', 'artan kat kesimi', 'rastuće stepenovanje / napredujuća gradacija', 'تدريج متزايد', 'پله‌ای فزاینده', 'наростаюча ступінчастість', 'treptare progresivă']],
    ['Abfallende Stufung', 'abfallende Stufung', 'Das Haar wird in schmalen Partien durchgehend geschnitten. Zum Hinterkopf hin wird die Stufung immer weniger.',
      ['decreasing graduation', 'azalan kat kesimi', 'opadajuće stepenovanje / padajuća gradacija', 'تدريج متناقص', 'پله‌ای کاهشی', 'спадна ступінчастість', 'treptare descrescătoare']],
    ['Normale Stufung', 'normale Stufung', 'Eine gleichmäßig schräge Stufung: hinten kürzer, oben länger.',
      ['graduation', 'normal kat kesimi', 'normalno stepenovanje / normalna gradacija', 'تدريج طبيعي', 'پله‌ای معمولی', 'звичайна ступінчастість (градуювання)', 'treptare normală']],
    ['Innere Umkehrstufung', 'innere Umkehrstufung|innere Umkehr-Stufung', 'Das Haar fällt nach innen. Innen ist es kürzer, nach außen wird es länger.',
      ['interior graduation', 'içe doğru ters kat kesimi', 'unutrašnje obrnuto stepenovanje / unutarnja inverzna gradacija', 'تدريج عكسي داخلي', 'پله‌ای معکوس داخلی', 'внутрішня зворотна ступінчастість', 'treptare inversă interioară']],
    ['Äußere Umkehrstufung', 'äußere Umkehrstufung|äußere Umkehr-Stufung|äussere Umkehrstufung', 'Das Haar fällt nach außen. Oben ist es kurz, nach unten wird es länger – mit vielen sichtbaren Stufen.',
      ['increase-layered', 'dışa doğru ters kat kesimi', 'vanjsko obrnuto stepenovanje / vanjska inverzna gradacija', 'تدريج عكسي خارجي', 'پله‌ای معکوس بیرونی', 'зовнішня зворотна ступінчастість', 'treptare inversă exterioară']],
    ['Doppel-Stufung', 'Doppel-Stufung|Doppelstufung', 'Zwei verschiedene Stufungen in einem Haarschnitt.',
      ['double combination (layering)', 'çift kat kesimi', 'dvostruko stepenovanje / dvostruka gradacija', 'تدريج مزدوج', 'پله‌ای دوگانه', 'подвійна ступінчастість', 'treptare dublă']],
    ['Dreier-Stufung', 'Dreier-Stufung|Dreierstufung', 'Drei verschiedene Stufungen in einem Haarschnitt.',
      ['triple combination (layering)', 'üçlü kat kesimi', 'trostruko stepenovanje / trostruka gradacija', 'تدريج ثلاثي', 'پله‌ای سه‌گانه', 'потрійна ступінчастість', 'treptare triplă']],
    ['Gleichlanger Schnitt', 'gleichlanger Schnitt|Uniform Layer', 'Alle Haare werden auf die gleiche Länge geschnitten (90° zur Kopfhaut).',
      ['uniform layering', 'aynı boy kesim', 'rez iste dužine / jednaka duljina šišanja', 'قصة متساوية', 'کوتاهی هم‌اندازه', 'стрижка однакової довжини', 'tunsoare cu lungime egală']],
    ['Verteilung', 'natürliche Verteilung|Haarverteilung', 'Die Richtung, in die das Haar gekämmt wird – ausgehend von einem Wirbel oder einer Abteilung.',
      ['distribution', 'dağılma', 'podjela (smjer padanja kose)', 'التوزيع', 'پخش مو (جهت شانه کردن)', 'розподіл волосся', 'distribuție (direcția pieptănării)']],
    ['Verbindung', 'verbundener Schnitt|verbundene Partien|Verbindung der Partien', 'Unterschiedlich lange Partien werden ausgeglichen und gehen weich ineinander über.',
      ['blending', 'kaynaştırma', 'povezivanje / spoj', 'الضم', 'پیوند (انتقال نرم)', 'з’єднання (плавний перехід)', 'îmbinare (tranziție)']],
    ['Ohne Verbindung', 'ohne Verbindung|Disconnection|disconnected|unverbunden', 'Lange und kurze Haare gehen ohne Übergang ineinander. Man sieht eine klare Kante, z. B. beim Undercut.',
      ['non-blending (disconnection)', 'kaynaştırmasız', 'bez povezivanja / bez spoja', 'دون ضم', 'بدون پیوند', 'без з’єднання (розрив)', 'fără îmbinare (deconectat)']],
    ['Carré', 'Carré|Carré-Schnitt|Carreé', 'Ein Schnitt mit negativer Stufung, meist ein Bob. Die Außenlinie ist kompakt.',
      ['blunt cut (bob)', 'küt kesim', 'kare-rez / bob frizura', 'قصة كاريه', 'مدل کاره (باب)', 'каре', 'tunsoare carré (bob)']],
    ['Bob', 'Bob|Pagenkopf', 'Ein kurzer bis kinnlanger Haarschnitt mit gerader, kompakter Außenlinie.',
      ['bob', 'küt kesim (bob)', 'bob / paž frizura', 'قصة بوب', 'مدل باب', 'боб (каре)', 'bob']],
    ['Bürstenhaarschnitt', 'Bürstenhaarschnitt|Bürstenschnitt|Crew Cut', 'Ein sehr kurzer Herrenschnitt. Oben stehen die Haare wie bei einer Bürste.',
      ['crew cut', 'amerikan tıraş', 'jež frizura', 'قصة قصيرة (كرو)', 'مدل کوتاه برسی', 'їжачок', 'tunsoare perie']],
    ['Mittellänge', 'Mittellänge|mittellang', 'Haar, das ungefähr bis zum Kinn oder bis zu den Schultern reicht.',
      ['mid-length', 'orta boy uzunluk', 'srednja dužina', 'طول متوسط', 'موی متوسط', 'середня довжина', 'lungime medie']],
    ['Schulterlänge', 'Schulterlänge|schulterlang', 'Das Haar reicht bis zu den Schultern.',
      ['shoulder length', 'omuz boyu', 'dužina do ramena', 'طول الكتف', 'تا سرشانه', 'довжина до плечей', 'lungime până la umeri']],

    // ── Werkzeuge & Salon ──
    ['Schneideklammer', 'Schneideklammer|Abteilklammer|Haarklammer', 'Eine Klammer, mit der man abgeteilte Haare feststeckt.',
      ['sectioning clip', 'saç pensi', 'štipaljka za kosu (šnala)', 'مشبك الشعر', 'گیره مو', 'затискач для волосся', 'clemă pentru păr']],
    ['Abstecken', 'abstecken', 'Abgeteilte Haare mit Klammern feststecken, damit sie beim Arbeiten nicht stören.',
      ['to pin up (to clip)', 'saçı tutturmak', 'pričvrstiti (šnalom ili klipsom)', 'تثبيت بالمشابك', 'با گیره بستن', 'заколоти затискачем', 'a prinde cu clame']],
    ['Haarschneidemaschine', 'Haarschneidemaschine|Schermaschine|Clipper', 'Ein elektrisches Gerät zum Kurzschneiden, z. B. im Nacken oder am Bart.',
      ['clippers', 'saç kesme makinesi', 'mašinica za šišanje', 'ماكينة قص الشعر', 'ماشین اصلاح مو', 'машинка для стрижки', 'mașină de tuns']],
    ['Modellierschere', 'Modellierschere', 'Eine Schere, mit der man den Haarschnitt formt (modelliert).',
      ['sculpting scissors', 'şekil verme makası', 'makaze za modeliranje', 'مقص التشكيل', 'قیچی مدل‌دهی', 'моделювальні ножиці', 'foarfecă de modelare']],
    ['Frisiermantel', 'Frisiermantel|Frisierumhang|Schneideumhang', 'Ein Umhang für die Kundin oder den Kunden. Er schützt die Kleidung beim Schneiden und Färben.',
      ['(hairdressing) gown (cape)', 'kuaför önlüğü (penuar)', 'ogrtač za šišanje', 'رداء المصفف', 'پیش‌بند آرایشگاه', 'пеньюар (накидка)', 'pelerină de coafor']],
    ['Färbepinsel', 'Färbepinsel|Farbpinsel', 'Ein breiter Pinsel, mit dem man die Farbe aufträgt.',
      ['tint brush', 'saç boyama fırçası', 'četkica za nanošenje boje', 'فرشاة الصباغة', 'قلم‌موی رنگ مو', 'пензлик для фарбування', 'pensulă pentru vopsit']],
    ['Farbkarte', 'Farbkarte', 'Eine Karte mit Haarsträhnen in allen Farben. Damit sucht man gemeinsam die Farbe aus.',
      ['colour chart', 'renk kataloğu', 'paleta boja', 'بطاقة الألوان', 'کارت رنگ مو', 'палітра кольорів', 'paletar de culori']],
    ['Lockenstab', 'Lockenstab|Lockeneisen', 'Ein heißer Stab. Man wickelt eine Strähne darum und bekommt Locken.',
      ['curling tongs (curling iron)', 'bukle maşası', 'uvijač za kosu (figaro)', 'مكواة التجعيد', 'فر کننده برقی مو', 'плойка', 'ondulator']],
    ['Trockenhaube', 'Trockenhaube', 'Eine Haube mit warmer Luft. Darunter trocknet das Haar, z. B. nach der Wasserwelle.',
      ['hood dryer', 'kask tipi saç kurutma makinesi', 'hauba za sušenje kose', 'مجفف الشعر (الخوذة)', 'سشوار کلاهی', 'сушуар (ковпак)', 'cască de uscat părul']],
    ['Papilloten', 'Papillote|Papilloten', 'Weiche, biegsame Wickler. Damit formt man Locken.',
      ['curlpapers (flexi rods)', 'yumuşak bigudi (papilot)', 'papilotne (vikleri)', 'بكرات لينة', 'بیگودی نرم (پاپیلوت)', 'папільйотки', 'papiote (bigudiuri moi)']],
    ['Blutstiller', 'Blutstiller|Alaunstein', 'Stoppt kleine Blutungen, z. B. nach einem kleinen Schnitt bei der Rasur.',
      ['styptic (pencil)', 'kanama durdurucu (şap)', 'hemostatik', 'مرقئ (موقف النزيف)', 'بندآورنده خون (زاج)', 'кровоспинний олівець', 'creion hemostatic']],
    ['Terminvereinbarung', 'Terminvereinbarung', 'Mit der Kundin oder dem Kunden einen Tag und eine Uhrzeit ausmachen.',
      ['appointment', 'randevu almak', 'dogovaranje termina', 'تحديد موعد', 'تعیین وقت', 'запис на прийом', 'programare']],

    // ── Frisur, Styling & Gesicht ──
    ['Toupieren', 'toupieren|toupiert|Toupage', 'Die Haare mit dem Kamm zum Ansatz hin schieben. So hält die Frisur besser und hat mehr Volumen.',
      ['backcombing', 'saçı kabartmak (tapir)', 'tapiranje', 'تمشيط عكسي', 'پوش دادن (شانه معکوس)', 'начісування', 'tapare']],
    ['Föhnwelle', 'Föhnwelle', 'Wellen, die man mit Föhn und Rundbürste formt.',
      ['blow-dry waves', 'fön dalgası', 'fenirani valovi', 'تمويج بالسشوار', 'موج با سشوار', 'хвилі феном', 'valuri cu föhnul']],
    ['Ansatzdauerwelle', 'Ansatzdauerwelle|Ansatz-Dauerwelle|Ansatzwelle', 'Nur der nachgewachsene Ansatz bekommt eine Dauerwelle.',
      ['root perm', 'dip perma', 'trajna od korijena (minival)', 'تجعيد من الجذر', 'فر ریشه', 'прикоренева хімзавивка', 'permanent la rădăcină']],
    ['Teildauerwelle', 'Teildauerwelle|Teilwelle', 'Nur ein Teil der Haare bekommt eine Dauerwelle, z. B. nur der Oberkopf.',
      ['partial perm', 'yarı perma', 'djelimična trajna (parcijalni minival)', 'تجعيد جزئي', 'فر قسمتی', 'часткова хімзавивка', 'permanent parțial']],
    ['Naturlocken', 'Naturlocke|Naturlocken', 'Locken, die von Natur aus da sind – ohne Dauerwelle.',
      ['natural curls', 'doğal kıvırcık saç', 'prirodne kovrdže', 'تجعيد طبيعي', 'موی فر طبیعی', 'природні локони', 'bucle naturale']],
    ['Haarknoten', 'Haarknoten|Chignon|Dutt', 'Das Haar wird zu einem Knoten gedreht und festgesteckt.',
      ['bun (chignon)', 'saç düğümü (topuz)', 'punđa', 'كعكة الشعر (شينيون)', 'گوجه مو (شینیون)', 'пучок (шиньйон)', 'coc (chignon)']],
    ['Zopf', 'Zopf|Flechtfrisur|flechten|geflochten', 'Drei oder mehr Strähnen werden ineinander gelegt (geflochten).',
      ['plait (braid)', 'saç örgüsü', 'pletenica', 'ضفيرة', 'بافت مو', 'коса (плетіння)', 'împletitură (coadă)']],
    ['Perücke', 'Perücke', 'Echtes oder künstliches Haar auf einer Kappe. Man setzt sie wie eine Mütze auf.',
      ['wig', 'peruk', 'perika', 'باروكة', 'کلاه‌گیس', 'перука', 'perucă']],
    ['Haarteil', 'Haarteil', 'Ein Stück Echt- oder Kunsthaar. Es macht die Frisur voller oder länger.',
      ['hairpiece', 'takma saç', 'dio kose (podložak)', 'شعر مستعار جزئي', 'تکه موی مصنوعی', 'накладне пасмо', 'postiș']],
    ['Spliss', 'Spliss|Haarspliss|gespaltene Spitzen', 'Die Haarspitzen sind kaputt und spalten sich auf.',
      ['split ends', 'kırık saç uçları', 'ispucali vrhovi', 'نهايات متقصفة', 'موخوره', 'посічені кінчики', 'vârfuri despicate']],
    ['Glanz', 'Glanz|glänzend', 'Das Haar spiegelt das Licht. Gesundes Haar mit glatter Schuppenschicht glänzt.',
      ['shine', 'parlaklık', 'sjaj', 'لمعان', 'براقی', 'блиск', 'luciu']],
    ['Volumen', 'Volumen|Haarfülle', 'Wie voll das Haar aussieht.',
      ['volume', 'hacim (gürlük)', 'volumen (punoća)', 'الحجم', 'حجم مو', 'об’єм', 'volum']],
    ['Koteletten', 'Koteletten', 'Die Haare vor den Ohren, die nach unten wachsen.',
      ['sideburns', 'favori', 'zulufi', 'سوالف', 'خط کنار گوش (ساید)', 'бакенбарди', 'perciuni']],
    ['Bart', 'Bart|Vollbart', 'Die Haare im Gesicht bei Männern: an Kinn, Wangen und Oberlippe.',
      ['beard', 'sakal', 'brada', 'لحية', 'ریش', 'борода', 'barbă']],
    ['Schnurrbart', 'Schnurrbart|Oberlippenbart', 'Der Bart über der Oberlippe.',
      ['moustache', 'bıyık', 'brkovi', 'شارب', 'سبیل', 'вуса', 'mustață']],
    ['Augenbrauen', 'Augenbraue|Augenbrauen', 'Die Haare über den Augen.',
      ['eyebrows', 'kaşlar', 'obrve', 'حواجب', 'ابرو', 'брови', 'sprâncene']],
    ['Wimpern', 'Wimper|Wimpern', 'Die kleinen Haare am Rand der Augenlider.',
      ['eyelashes', 'kirpikler', 'trepavice', 'رموش', 'مژه', 'вії', 'gene']]
  ];

  var LISTE = B.map(function (b, i) {
    var t = {};
    SPRACHEN.forEach(function (s, j) { t[s.k] = b[3][j]; });
    return {i: i, w: b[0], formen: b[1].split('|'), e: b[2], t: t};
  });
  window.FACHBEGRIFFE = {liste: LISTE, sprachen: SPRACHEN, geprueft: GEPRUEFT};

  // ── Sprache merken (nur Bequemlichkeit, im Browser) ─────────────────
  function spracheHolen() { try { return localStorage.getItem('fb_sprache') || ''; } catch (e) { return ''; } }
  function spracheSetzen(k) { try { localStorage.setItem('fb_sprache', k); } catch (e) {} }
  // ── Übersetzung vorlesen (Stimme des Geräts in der jeweiligen Sprache) ──
  var STIMM_LANG = {en: ['en-GB', 'en-US', 'en'], tr: ['tr'], bs: ['bs', 'hr', 'sr'], ar: ['ar'], fa: ['fa'], uk: ['uk'], ro: ['ro']};
  function stimmeFuer(k) {
    if (!('speechSynthesis' in window)) return null;
    var alle = speechSynthesis.getVoices() || [], pref = STIMM_LANG[k] || [k];
    for (var i = 0; i < pref.length; i++) {
      for (var j = 0; j < alle.length; j++) if (alle[j].lang.toLowerCase().replace('_', '-').indexOf(pref[i].toLowerCase()) === 0) return alle[j];
    }
    return null;
  }
  // Taste nur zeigen, wenn das Gerät die Sprache sprechen kann. Sind die
  // Stimmen noch nicht geladen (leere Liste), Taste zeigen und beim Antippen prüfen.
  function kannSprechen(k) {
    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') return false;
    return !(speechSynthesis.getVoices() || []).length || !!stimmeFuer(k);
  }
  function sprichFremd(text, k) {
    var v = stimmeFuer(k);
    if (!v) { alert('Dieses Handy hat keine Stimme für diese Sprache.'); return; }
    try { speechSynthesis.cancel(); } catch (e) {}
    var u = new SpeechSynthesisUtterance(String(text).replace(/[()]/g, ', '));
    u.lang = v.lang; u.rate = 0.9;
    try { u.voice = v; } catch (e) {}
    speechSynthesis.speak(u);
  }
  window.FACHBEGRIFFE.spracheHolen = spracheHolen;
  window.FACHBEGRIFFE.spracheSetzen = spracheSetzen;

  // ── Antippen im Quiz ───────────────────────────────────────────────
  var skript = document.currentScript;
  var ziele = ((skript && skript.getAttribute('data-ziele')) || '').split(';').map(function (s) { return s.trim(); }).filter(Boolean);
  if (!ziele.length) return;

  // Ein großer Ausdruck aus allen Formen, längste zuerst (z. B. „Haarwurzel“ vor „Wurzel“).
  // Endungen -e/-en/-n/-s/-es/-er/-ern sind erlaubt. Kein Buchstabe davor/danach.
  var FORM_ZU = {};
  var formen = [];
  LISTE.forEach(function (b) { b.formen.forEach(function (f) { FORM_ZU[f.toLowerCase()] = b; formen.push(f); }); });
  formen.sort(function (a, b) { return b.length - a.length; });
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  var RE = new RegExp('(^|[^\\p{L}\\d])(' + formen.map(esc).join('|') + ')(?:e|en|n|s|es|er|ern)?(?![\\p{L}\\d])', 'giu');
  var MAX_PRO_FELD = Number((skript && skript.getAttribute('data-max')) || 5) || 5;
  var GRUPPE = (skript && skript.getAttribute('data-gruppe')) || '';
  // Im Schnuppertag-Test (auch das eingebettete Mischlabor: ?von=schnuppertag) nur übersetzen
  var NUR_UE = !!(skript && skript.hasAttribute('data-nur-uebersetzung')) || /[?&]von=schnuppertag\b/.test(location.search);
  var NICHT = '.fb-w, button, a, label, summary, textarea, input, select, option, script, style, svg, .vl-btn, ' +
    '[contenteditable], [onclick], [data-a], [data-act], [role="button"], [tabindex]:not([tabindex="-1"]), .chip, .fb-blatt, .fb-begriffe';

  var css =
    '.fb-w{text-decoration:underline dotted #896C32;text-decoration-thickness:1.5px;text-underline-offset:3px;cursor:help}' +
    '.fb-w:focus-visible{outline:2px solid #896C32;outline-offset:1px;border-radius:2px}' +
    // Wie die vorhandenen Fenster der App (.mb-wahl / .mb-wahl-box): abgedunkelter
    // Hintergrund, beige Box #F8F4EA ohne Rand, unten
    '.fb-blatt{position:fixed;inset:0;z-index:990;background:rgba(33,29,23,.45);display:flex;align-items:flex-end;justify-content:center;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px))}' +
    '.fb-blatt[hidden]{display:none}' +
    '.fb-karte{width:100%;max-width:420px;max-height:70vh;overflow:auto;background:#F8F4EA;border-radius:14px;padding:16px;font-family:Poppins,system-ui,sans-serif;color:#211D17;text-align:left}' +
    '.fb-kopf{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}' +
    '.fb-kopf b{font-size:17px;line-height:1.3}' +
    '.fb-zu{border:none;background:none;font-size:22px;line-height:1;color:#6B6455;cursor:pointer;padding:0 2px;min-width:32px;min-height:32px}' +
    '.fb-e{font-size:14px;line-height:1.5;margin:6px 0 10px}' +
    '.fb-ue{background:#fff;border-radius:10px;padding:10px 12px;margin-bottom:8px}' +
    '.fb-ue small{display:block;font-size:10px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#6B6455;margin-bottom:2px}' +
    '.fb-ue span{font-size:16px;font-weight:600}' +
    '.fb-sag{border:1.5px solid #E4DBC5;background:#fff;color:#896C32;border-radius:50%;width:32px;height:32px;font-size:14px;line-height:1;cursor:pointer;padding:0;vertical-align:middle;margin-inline-start:8px;flex:none}' +
    '.fb-ue-in{display:flex;align-items:center;justify-content:space-between;gap:8px}' +
    '.fb-begriffe{font-size:12px;line-height:1.5;margin:2px 0 8px;font-weight:400}' +
    '.fb-begriffe b{font-weight:600}' +
    '.fb-wahl{background:none;border:none;padding:2px 0;font:inherit;color:inherit;text-decoration:underline;cursor:pointer}' +
    '.fb-zeile{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:12px;color:#6B6455}' +
    '.fb-zeile select{font:inherit;font-size:13px;padding:6px 8px;border:1px solid #E4DBC5;border-radius:6px;background:#fff;color:#211D17;width:auto}' +
    '.fb-alle{margin-top:8px;font-size:13px}' +
    '.fb-alle summary{cursor:pointer;color:#896C32;font-weight:600;font-size:12px}' +
    '.fb-alle dl{display:grid;grid-template-columns:auto 1fr;gap:4px 10px;margin-top:6px}' +
    '.fb-alle dt{color:#6B6455;font-size:12px}' +
    '.fb-alle dd{margin:0}' +
    '.fb-ue span[dir="rtl"],.fb-alle dd[dir="rtl"]{display:block;text-align:right}' +
    '.fb-hinweis{font-size:11px;color:var(--muted,#6B6455);margin-top:8px}' +
    '@media print{.fb-blatt{display:none}.fb-w{text-decoration:none}}';

  function markieren(el) {
    var gesamt = el.textContent;
    if (el.getAttribute('data-fb') === String(gesamt.length) + ':' + gesamt.slice(0, 40)) return;
    // Schon markierte Begriffe mitzählen (z. B. wenn die Seite nur etwas anhängt)
    var schon = {}, anzahl = 0;
    el.querySelectorAll('.fb-w').forEach(function (w) { schon[w.getAttribute('data-fb-i')] = true; anzahl++; });
    // Mit data-gruppe: im ganzen Abschnitt schon markierte Begriffe nicht nochmal
    var gr = GRUPPE && el.closest(GRUPPE);
    if (gr) gr.querySelectorAll('.fb-w').forEach(function (w) { schon[w.getAttribute('data-fb-i')] = true; });
    var gehen = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        if (!p || p.closest(NICHT)) return NodeFilter.FILTER_REJECT;
        return n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var knoten = [];
    while (gehen.nextNode()) knoten.push(gehen.currentNode);
    knoten.forEach(function (n) {
      if (anzahl >= MAX_PRO_FELD) return;
      var text = n.nodeValue, teile = [], zuletzt = 0, m;
      RE.lastIndex = 0;
      while ((m = RE.exec(text)) && anzahl < MAX_PRO_FELD) {
        var b = FORM_ZU[m[2].toLowerCase()];
        if (!b || schon[b.i]) continue;
        schon[b.i] = true; anzahl++;
        var start = m.index + m[1].length, wort = m[0].slice(m[1].length);
        teile.push(document.createTextNode(text.slice(zuletzt, start)));
        var s = document.createElement('span');
        s.className = 'fb-w'; s.textContent = wort;
        s.setAttribute('data-fb-i', String(b.i));
        s.setAttribute('role', 'button'); s.setAttribute('tabindex', '0');
        s.setAttribute('aria-label', wort + ': Fachbegriff erklären');
        teile.push(s);
        zuletzt = start + wort.length;
      }
      if (!teile.length) return;
      teile.push(document.createTextNode(text.slice(zuletzt)));
      var frag = document.createDocumentFragment();
      teile.forEach(function (t) { frag.appendChild(t); });
      n.parentNode.replaceChild(frag, n);
    });
    el.setAttribute('data-fb', String(el.textContent.length) + ':' + el.textContent.slice(0, 40));
  }
  // ── Begriffe-Zeile unter der Frage (nur mit gewählter Sprache) ──────
  var UNTER = ((skript && skript.getAttribute('data-unter')) || '').split(';').map(function (x) {
    var t = x.split('|'); return {a: t[0].trim(), b: (t[1] || '').trim()};
  }).filter(function (x) { return x.a; });
  function begriffeIn(text) {
    var gef = [], schon = {}, m;
    RE.lastIndex = 0;
    while ((m = RE.exec(text)) && gef.length < 6) {
      var b = FORM_ZU[m[2].toLowerCase()];
      // Das Wort so zeigen, wie es in der Frage steht („Handschuhe“, nicht „Schutzhandschuhe“)
      if (b && !schon[b.i]) { schon[b.i] = true; gef.push({b: b, wort: m[0].slice(m[1].length)}); }
    }
    return gef;
  }
  function zeileFuer(el, spr, bereich) {
    var nb = el.nextElementSibling, alt = nb && nb.classList.contains('fb-begriffe') ? nb : null;
    // Mit Bereich: Begriffe aus dem ganzen Abschnitt, Zeile trotzdem direkt nach dem Anker
    var k = ((bereich && el.closest(bereich)) || el).cloneNode(true);
    k.querySelectorAll('.vl-btn, button, .fb-begriffe, .fb-blatt, script, style, select, textarea, input').forEach(function (x) { x.remove(); });
    var liste = begriffeIn(k.textContent), html = '';
    if (liste.length && spr) {
      html = liste.map(function (x) {
        return '<b>' + escHtml(x.wort) + '</b> = <bdi lang="' + spr.k + '">' + escHtml(x.b.t[spr.k]) + '</bdi>';
      }).join(' · ') + ' · <button type="button" class="fb-wahl" aria-label="Sprache für Fachbegriffe ändern">ändern</button>';
    } else if (liste.length) {
      // Noch keine Sprache: sichtbar anbieten (sonst nur über das Fenster eines Begriffs)
      html = '🌐 <button type="button" class="fb-wahl">Sprache für Fachbegriffe wählen</button>';
    }
    if (html && bereich && spr) html = '🌐 ' + html;   // auf Lern-Seiten gut auffindbar
    if (!html) { if (alt) alt.remove(); return; }
    if (alt && alt.getAttribute('data-html') === html) return;   // nichts geändert: kein neuer Umbau
    var z = alt || document.createElement('div');
    z.className = 'fb-begriffe';
    z.style.color = getComputedStyle(el).color;   // Farbe der Frage (z. B. hell auf dunkler Karte)
    z.setAttribute('data-html', html);
    z.setAttribute('aria-label', spr ? (bereich ? 'Fachbegriffe in diesem Abschnitt, übersetzt' : 'Fachbegriffe in der Frage, übersetzt') : 'Sprache für Fachbegriffe');
    z.innerHTML = html;
    if (!alt) el.parentNode.insertBefore(z, el.nextSibling);
  }
  function alleZeilen() {
    if (!UNTER.length) return;
    var sp = spracheHolen(), spr = SPRACHEN.filter(function (x) { return x.k === sp; })[0] || null;
    UNTER.forEach(function (u) { try { document.querySelectorAll(u.a).forEach(function (el) { zeileFuer(el, spr, u.b); }); } catch (e) {} });
  }

  function alleMarkieren() {
    ziele.forEach(function (sel) {
      try { document.querySelectorAll(sel).forEach(markieren); } catch (e) {}
    });
  }

  // ── Erklär-Blatt unten ─────────────────────────────────────────────
  var blatt = null, aktiv = null, vorher = null;
  function escHtml(s) { return String(s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
  function zeigen(b) {
    aktiv = b;
    if (!blatt) {
      blatt = document.createElement('div');
      blatt.className = 'fb-blatt'; blatt.hidden = true;
      blatt.setAttribute('role', 'dialog'); blatt.setAttribute('aria-label', 'Fachbegriff');
      blatt.addEventListener('click', function (ev) {
        ev.stopPropagation();
        if (ev.target === blatt || ev.target.closest('.fb-zu')) zu();
        var sag = ev.target.closest('.fb-sag');
        if (sag && aktiv) sprichFremd(aktiv.t[sag.getAttribute('data-sag')], sag.getAttribute('data-sag'));
      });
      blatt.addEventListener('change', function (ev) {
        if (ev.target.classList.contains('fb-sprache')) {
          spracheSetzen(ev.target.value); alleZeilen();
          if (aktiv) zeigen(aktiv); else zu();   // reine Sprachauswahl: nach der Wahl schließen
        }
      });
      document.body.appendChild(blatt);
    }
    var sp = spracheHolen(), spr = SPRACHEN.filter(function (s) { return s.k === sp; })[0];
    if (!b) {
      // Nur die Sprachauswahl (aus der Zeile unter der Frage)
      blatt.innerHTML = '<div class="fb-karte"><div class="fb-kopf"><b>Sprache für Fachbegriffe</b><button type="button" class="fb-zu" aria-label="Schließen">×</button></div>' +
        '<p class="fb-e">Wähle deine Sprache. Dann stehen die Fachbegriffe übersetzt unter den Fragen und Abschnitten. Ein unterstrichenes Wort antippen zeigt mehr.</p>' +
        '<div class="fb-zeile"><label>Meine Sprache: <select class="fb-sprache"><option value="">– keine, nur Deutsch –</option>' +
        SPRACHEN.map(function (s) { return '<option value="' + s.k + '"' + (s.k === sp ? ' selected' : '') + '>' + escHtml(s.n + ' · ' + s.e) + '</option>'; }).join('') +
        '</select></label></div></div>';
      blatt.hidden = false;
      blatt.querySelector('.fb-sprache').focus();
      return;
    }
    var h = '<div class="fb-karte"><div class="fb-kopf"><b>' + escHtml(b.w) + '</b><button type="button" class="fb-zu" aria-label="Schließen">×</button></div>' +
      (NUR_UE ? (spr ? '' : '<p class="fb-e">Wähle unten deine Sprache, dann siehst du hier die Übersetzung.</p>')
              : '<p class="fb-e">' + escHtml(b.e) + '</p>');
    if (spr) {
      h += '<div class="fb-ue"><small>' + escHtml(spr.n) + '</small><div class="fb-ue-in"><span lang="' + spr.k + '"' + (spr.rtl ? ' dir="rtl"' : '') + '>' + escHtml(b.t[spr.k]) + '</span>' +
        (kannSprechen(spr.k) ? '<button type="button" class="fb-sag" data-sag="' + spr.k + '" aria-label="Auf ' + escHtml(spr.n) + ' vorlesen">🔊</button>' : '') + '</div></div>';
    }
    h += '<div class="fb-zeile"><label>Meine Sprache: <select class="fb-sprache"><option value="">– wählen –</option>' +
      SPRACHEN.map(function (s) { return '<option value="' + s.k + '"' + (s.k === sp ? ' selected' : '') + '>' + escHtml(s.n + ' · ' + s.e) + '</option>'; }).join('') +
      '</select></label></div>' +
      '<details class="fb-alle"><summary>Alle Sprachen</summary><dl>' +
      SPRACHEN.map(function (s) { return '<dt>' + escHtml(s.n) + (kannSprechen(s.k) ? '<button type="button" class="fb-sag" data-sag="' + s.k + '" aria-label="Auf ' + escHtml(s.n) + ' vorlesen">🔊</button>' : '') + '</dt><dd lang="' + s.k + '"' + (s.rtl ? ' dir="rtl"' : '') + '>' + escHtml(b.t[s.k]) + '</dd>'; }).join('') +
      '</dl></details>';
    var offen = SPRACHEN.filter(function (s) { return !GEPRUEFT[s.k]; });
    if (offen.length) h += '<div class="fb-hinweis">KI-Übersetzung, noch nicht geprüft' + (offen.length < SPRACHEN.length ? ' (' + offen.map(function (s) { return s.n; }).join(', ') + ')' : '') + '.</div>';
    // Kein Link zur Wörterbuch-Seite: mitten im Quiz ginge sonst die Runde verloren
    h += '</div>';
    blatt.innerHTML = h;
    blatt.hidden = false;
    blatt.querySelector('.fb-zu').focus();
  }
  function zu() {
    if (!blatt || blatt.hidden) return;
    blatt.hidden = true; aktiv = null;
    if (vorher && vorher.isConnected) vorher.focus();
  }

  // Ein Handler für alle Begriffe (übersteht innerHTML-Umbauten der Seiten)
  document.addEventListener('click', function (ev) {
    var wahl = ev.target && ev.target.closest && ev.target.closest('.fb-wahl');
    if (wahl) { ev.preventDefault(); ev.stopPropagation(); vorher = wahl; zeigen(null); return; }
    var w = ev.target && ev.target.closest && ev.target.closest('.fb-w');
    if (w) {
      ev.preventDefault(); ev.stopPropagation();
      vorher = w; zeigen(LISTE[Number(w.getAttribute('data-fb-i'))]);
      return;
    }
    if (blatt && !blatt.hidden && !(ev.target.closest && ev.target.closest('.fb-blatt'))) zu();
  }, true);
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') { zu(); return; }
    var w = ev.target && ev.target.classList && ev.target.classList.contains('fb-w') ? ev.target : null;
    if (w && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); vorher = w; zeigen(LISTE[Number(w.getAttribute('data-fb-i'))]); }
  });

  function start() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    alleMarkieren();
    alleZeilen();
    var geplant = false;
    new MutationObserver(function (liste) {
      // Eigene Änderungen (Blatt) nicht beachten
      if (liste.every(function (m) { return blatt && blatt.contains(m.target); })) return;
      if (geplant) return;
      geplant = true;
      requestAnimationFrame(function () { geplant = false; alleMarkieren(); alleZeilen(); });
    }).observe(document.body, {childList: true, subtree: true, characterData: true});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
