// Turns a typed name into the letters the rune tables know. Shared by the
// page (app.js) and the tests (tests/).

// Letters the rune tables don't have, as the nearest ones they do: þ and ð
// were both written with ᚦ, accented vowels as the plain vowel. (ᚦ is the
// same rune in all three rows, and the tables pass runes through as they are.)
const EXTRA_LETTERS = { þ: 'ᚦ', ð: 'ᚦ', á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', ý: 'y', ö: 'ø', ä: 'æ', ß: 'ss' };

// Option `thAsT` (setting `th` = "t"): "th" as the t it is said as in
// Norwegian names like Thea and Mathias, instead of ᚦ. Typed þ and ð stay ᚦ.
function runeInput(name, { thAsT = false } = {}) {
    let text = name.toLowerCase();
    if (thAsT) text = text.replaceAll('th', 't');
    return text
        .replace(/[þðáéíóúýöäß]/g, (c) => EXTRA_LETTERS[c])
        // Any other accented letter (ü, ç, ñ, è…) as its plain letter. Not
        // æ, ø, å: those have runes of their own (and å would lose its ring).
        .replace(/[^\p{ASCII}æøå]/gu, (c) => c.normalize('NFD').replace(/\p{M}/gu, ''))
        // Double spaces keep words apart once they're in runes.
        .replace(/ /g, '  ');
}
