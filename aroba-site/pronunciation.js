// pronunciation.js, Àrọba pronunciation lexicon
// Yoruba names must never be guessed by an English TTS voice:
// "Owu" was being spelled out as O-W-U, "Sango" read as SAN-go.
// Display text is never changed; only the spoken layer is respelled.
// Entries are draft-approved by the founder's ear and carry over to
// production (pre-generated) narration as the test script.

(function () {
  'use strict';

  // [display form in English text, spoken respelling for English TTS,
  //  correct Yoruba spelling for Yoruba-mode narration]
  var LEXICON = [
    ['Aare Ona Kakanfo', 'ah-AH-reh OH-nah kah-KAHN-foh', 'Ààrẹ Ọ̀nà Kakanfò'],
    ['Ile-Ife', 'ee-LEH ee-FEH', 'Ilé-Ifẹ̀'],
    ['Ile Ife', 'ee-LEH ee-FEH', 'Ilé-Ifẹ̀'],
    ['Ekitiparapo', 'eh-kee-tee-pah-rah-POH', 'Èkìtìparapọ̀'],
    ['Ogedengbe', 'oh-GEH-dehn-gbeh', 'Ògèdèngbé'],
    ['Abeokuta', 'ah-BEH-oh-KOO-tah', 'Abẹ́òkúta'],
    ['Onigbogi', 'oh-NEE-gboh-gee', 'Ònígbógì'],
    ['Orunmila', 'oh-ROON-mee-lah', 'Ọ̀rúnmìlà'],
    ['Oduduwa', 'oh-doo-DOO-wah', 'Odùduwà'],
    ['Obatala', 'oh-bah-TAH-lah', 'Ọbàtálá'],
    ['Oranyan', 'oh-RAHN-yahn', 'Ọ̀rànyàn'],
    ['Badagry', 'bad-AH-gree', 'Badagry'],
    ['Latoosa', 'lah-TOH-sah', 'Látòósà'],
    ['Alaafin', 'ah-LAH-feen', 'Aláàfin'],
    ['Fabunmi', 'fah-BOON-mee', 'Fàbúnmi'],
    ['Yemoja', 'yeh-MOH-jah', 'Yemọja'],
    ['Osogbo', 'oh-SHOH-gboh', 'Òṣogbo'],
    ['Moremi', 'moh-REH-mee', 'Mọ́rẹ̀mí'],
    ['Kiriji', 'kee-REE-jee', 'Kìrìjì'],
    ['Yoruba', 'yoh-roo-BAH', 'Yorùbá'],
    ['Ibadan', 'ee-BAH-dahn', 'Ìbàdàn'],
    ['Afonja', 'ah-FOHN-jah', 'Àfọ̀njá'],
    ['Orisa', 'oh-REE-shah', 'Òrìṣà'],
    ['Aganju', 'ah-GAHN-joo', 'Àgànjú'],
    ['Oluaso', 'oh-loo-AH-soh', 'Olúasó'],
    ['Ofinran', 'oh-FEEN-rahn', 'Òfìnrán'],
    ['Ajaka', 'ah-jah-KAH', 'Àjàká'],
    ['Ijebu', 'ee-JEH-boo', 'Ìjẹ̀bú'],
    ['Ekiti', 'EH-kee-tee', 'Èkìtì'],
    ['Ilesa', 'ee-LEH-shah', 'Iléṣà'],
    ['Akure', 'ah-KOO-reh', 'Àkúrẹ́'],
    ['Sango', 'shahn-GOH', 'Ṣàngó'],
    ['Shango', 'shahn-GOH', 'Ṣàngó'],
    ['Ogun', 'oh-GOON', 'Ògún'],
    ['Osun', 'oh-SHOON', 'Ọ̀ṣun'],
    ['Egba', 'EH-gbah', 'Ẹ̀gbá'],
    ['Ondo', 'OHN-doh', 'Òndó'],
    ['Baba', 'bah-BAH', 'Bàbá'],
    ['Ife', 'ee-FEH', 'Ifẹ̀'],
    ['Oyo', 'oh-YAW', 'Ọ̀yọ́'],
    ['Oba', 'OH-bah', 'Ọba'],
    ['Owu', 'oh-WOO', 'Ọ̀wú'],
    ['Oya', 'OH-yah', 'Ọya'],
    ['Esu', 'EH-shoo', 'Èṣù'],
    ['Yorubaland', 'yoh-roo-bah-LAND', 'Yorùbáland'],
    ['Ogbomoso', 'ohg-BOH-moh-soh', 'Ògbómọ̀ṣọ́'],
    ['Olodumare', 'oh-loh-doo-MAH-reh', 'Olódùmarè'],
    ['Iyalode', 'ee-YAH-loh-deh', 'Ìyálóde'],
    ['Ajantala', 'ah-JAHN-tah-lah', 'Àjantálà'],
    ['Kurunmi', 'koo-ROON-mee', 'Kúrùnmí'],
    ['Adeyemi', 'ah-deh-YEH-mee', 'Adéyẹmí'],
    ['Abiodun', 'ah-bee-OH-doon', 'Abíọ́dún'],
    ['Basorun', 'bah-SHOH-roon', 'Básọ̀rún'],
    ['Balogun', 'bah-LOH-goon', 'Balógun'],
    ['Kakanfo', 'kah-KAHN-foh', 'Kakanfò'],
    ['Osanyin', 'oh-SAHN-yeen', 'Ọ̀sanyìn'],
    ['Abiola', 'ah-bee-OH-lah', 'Abíọ́lá'],
    ['Tinubu', 'tee-NOO-boo', 'Tinúbú'],
    ['Jabata', 'jah-BAH-tah', 'Jabata'],
    ['Ijaye', 'ee-JAH-yeh', 'Ìjàyè'],
    ['Ilorin', 'ee-LOH-reen', 'Ìlọrin'],
    ['Dahomey', 'dah-HOH-mee', 'Dahomey'],
    ['Benin', 'beh-NEEN', 'Benin'],
    ['Lagos', 'LAY-gos', 'Lagos'],
    ['Ijapa', 'ee-jah-PAH', 'Ìjàpá'],
    ['Ijesa', 'ee-JEH-shah', 'Ìjẹ̀ṣà'],
    ['Awole', 'ah-WOH-leh', 'Àwọ̀lẹ̀'],
    ['Atiba', 'ah-TEE-bah', 'Àtíbà'],
    ['Aare', 'ah-AH-reh', 'Ààrẹ'],
    ['Gaha', 'GAH-hah', 'Gàhà'],
    ['Fela', 'FEH-lah', 'Fẹlá'],
    ['Igbo', 'EE-gboh', 'Ìgbò'],
    ['Nupe', 'NOO-peh', 'Nupe'],
    ['Saro', 'SAH-roh', 'Saró'],
    ['Ifa', 'EE-fah', 'Ifá'],
    ['Ori', 'oh-REE', 'Orí'],
    ['Eko', 'EH-koh', 'Èkó'],
    ['Epe', 'eh-PEH', 'Ẹ̀pẹ́']
  ];

  function escapeRegExp(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // One alternation, longest names first so "Aare Ona Kakanfo" wins
  // over any shorter entry inside it.
  var pattern = new RegExp(
    '\\b(' + LEXICON.map(function (e) { return escapeRegExp(e[0]); }).join('|') + ')\\b',
    'g'
  );
  var byDisplay = {};
  LEXICON.forEach(function (e) { byDisplay[e[0]] = e; });

  // Returns { text, map } where map[spokenIndex] = originalIndex,
  // so word-boundary events from the respelled utterance can be
  // translated back to offsets in the displayed text for highlighting.
  function respell(text, lang) {
    if (!text) return { text: text || '', map: [0] };
    var out = '';
    var map = [];
    var last = 0;
    var m;
    pattern.lastIndex = 0;
    function pushPlain(from, to) {
      for (var i = from; i < to; i++) { map.push(i); out += text[i]; }
    }
    while ((m = pattern.exec(text)) !== null) {
      pushPlain(last, m.index);
      var entry = byDisplay[m[1]];
      var spoken = lang === 'yo' ? entry[2] : entry[1];
      for (var j = 0; j < spoken.length; j++) {
        // Spread the replacement over the original word's span.
        map.push(m.index + Math.min(m[1].length - 1, Math.floor(j * m[1].length / spoken.length)));
        out += spoken[j];
      }
      last = m.index + m[1].length;
    }
    pushPlain(last, text.length);
    map.push(text.length);
    return { text: out, map: map };
  }

  // Convenience for callers that do not need offset mapping (chat replies).
  function spokenText(text, lang) {
    return respell(text, lang).text;
  }

  window.ArobaPronunciation = {
    lexicon: LEXICON,
    respell: respell,
    spokenText: spokenText
  };
})();
