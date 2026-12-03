// Rune translation tests: `node --test tests/*.test.mjs` (prek runs them on commit).
// The site's scripts are plain browser scripts, so they're loaded into one
// shared context, as the page does with <script> tags.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const ctx = vm.createContext({});
for (const file of ['long-branch.js', 'short-twig.js', 'elder-futhark.js', 'letters.js']) {
    vm.runInContext(readFileSync(new URL(`../site/${file}`, import.meta.url), 'utf8'), ctx);
}
const { LongBranch, ShortTwig, ElderFuthark, runeInput } = vm.runInContext(
    '({ LongBranch, ShortTwig, ElderFuthark, runeInput })', ctx);
const alphabets = { LongBranch, ShortTwig, ElderFuthark };
const runes = (alphabet, name) => alphabet.translate(runeInput(name));

test('every letter a–z, æ, ø, å has a rune in every alphabet', () => {
    for (const [name, alphabet] of Object.entries(alphabets)) {
        for (const letter of 'abcdefghijklmnopqrstuvwxyzæøå') {
            assert.match(alphabet.translate(letter), /^\p{Script=Runic}+$/u, `${name}: ${letter}`);
        }
    }
});

test('known names', () => {
    assert.equal(runes(LongBranch, 'Gunnar'), 'ᚴᚢᚾᚾᛅᚱ');
    assert.equal(runes(ShortTwig, 'Gunnar'), 'ᚴᚢᚿᚿᛆᚱ');
    assert.equal(runes(ElderFuthark, 'Gunnar'), 'ᚷᚢᚾᚾᚨᚱ');
    assert.equal(runes(ElderFuthark, 'Ingrid'), 'ᛁᛜᚱᛁᛞ');
    assert.equal(runes(LongBranch, 'Thor'), 'ᚦᚬᚱ');
});

test('words are kept apart by a double space', () => {
    assert.equal(runes(LongBranch, 'Ola Nordmann'), 'ᚬᛚᛅ  ᚾᚬᚱᛏᛘᛅᚾᚾ');
});

test('Icelandic and other accented letters become runes, never Latin', () => {
    for (const name of ['Þórður', 'Björk', 'Zoë François', 'Müller', 'Groß', 'Señor', 'Åse Ærlig Øystein']) {
        for (const [alphabetName, alphabet] of Object.entries(alphabets)) {
            assert.doesNotMatch(runes(alphabet, name), /\p{Script=Latin}/u, `${alphabetName}: ${name}`);
        }
    }
});

test('æ, ø and å keep their own runes', () => {
    assert.equal(runeInput('Åse Ærø'), 'åse  ærø');
    assert.equal(runeInput('ä ö ß'), 'æ  ø  ss');
});

test('th is ᚦ by default, ᛏ with the setting; typed þ and ð are always ᚦ', () => {
    const t = { thAsT: true };
    assert.equal(LongBranch.translate(runeInput('Thea')), 'ᚦᛁᛅ');
    assert.equal(LongBranch.translate(runeInput('Thea', t)), 'ᛏᛁᛅ');
    assert.equal(ElderFuthark.translate(runeInput('Mathias', t)), 'ᛗᚨᛏᛁᚨᛊ');
    assert.equal(ShortTwig.translate(runeInput('Thomas', t)), 'ᛐᚭᛙᛆᛌ');
    for (const options of [{}, t]) {
        for (const [name, alphabet] of Object.entries(alphabets)) {
            assert.match(alphabet.translate(runeInput('Þórður', options)), /^ᚦ.*ᚦ/u, `${name}: Þórður`);
        }
    }
});

test('every ship in the settings has a drawing, a caption and texts in every language', () => {
    const read = (f) => readFileSync(new URL(`../site/${f}`, import.meta.url), 'utf8');
    const settings = read('settings.html'), index = read('index.html');
    const ships = [...settings.matchAll(/name="ship" value="([a-z]+)"/g)].map((m) => m[1]);
    assert.ok(ships.length >= 5, 'ships in settings');
    // i18n.js is a browser script; give it its own context with a stub listener.
    const i18n = vm.createContext({ addEventListener() {} });
    vm.runInContext(read('i18n.js'), i18n);
    const I18N = vm.runInContext('I18N', i18n);
    for (const [lang, strings] of Object.entries(I18N)) assert.ok(strings.nextShip, `${lang}.nextShip`);
    assert.match(index, /id="next-ship"/, 'next ship button');
    for (const ship of ships) {
        assert.match(index, new RegExp(`<g class="ship ship-${ship}[ "]`), `drawing for ${ship}`);
        assert.match(index, new RegExp(`<span class="ship-${ship}" data-i18n=`), `caption for ${ship}`);
        assert.match(read('theme.js'), new RegExp(`'${ship}'`), `theme.js knows ${ship}`);
        const key = 'ship' + ship[0].toUpperCase() + ship.slice(1);
        for (const [lang, strings] of Object.entries(I18N)) {
            for (const k of [key, key + 'Hint', key + 'Caption']) assert.ok(strings[k], `${lang}.${k}`);
        }
    }
});
