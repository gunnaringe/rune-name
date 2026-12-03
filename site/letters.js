// Turns a typed name into the letters the rune tables know. Shared by the
// page (app.js) and the tests (tests/).

// Letters the rune tables don't have, as the nearest ones they do: þ and ð
// were both written with ᚦ (via "th"), accented vowels as the plain vowel.
const EXTRA_LETTERS = { þ: 'th', ð: 'th', á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', ý: 'y', ö: 'ø', ä: 'æ', ß: 'ss' };

function runeInput(name) {
    return name.toLowerCase()
        .replace(/[þðáéíóúýöäß]/g, (c) => EXTRA_LETTERS[c])
        // Any other accented letter (ü, ç, ñ, è…) as its plain letter. Not
        // æ, ø, å: those have runes of their own (and å would lose its ring).
        .replace(/[^\p{ASCII}æøå]/gu, (c) => c.normalize('NFD').replace(/\p{M}/gu, ''))
        // Double spaces keep words apart once they're in runes.
        .replace(/ /g, '  ');
}
