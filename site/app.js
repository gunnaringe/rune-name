const inputElement = document.getElementById('input-text');
const outputs = {
    'long-branch': LongBranch,
    'short-twig': ShortTwig,
    'elder-futhark': ElderFuthark,
};

// The same rune twice in a row. Rune carvers wrote it once, even for two
// different letters with the same rune (like "ck").
const DOUBLE_RUNE = /(\p{Script=Runic})\1+/gu;

// Setting `doubles`: "both" (default) writes double letters as typed,
// "once" writes them once like on the rune stones.
function writeDoublesOnce() {
    return localStorage.getItem('doubles') === 'once';
}

// Setting `th`: "thorn" (default) writes th as ᚦ, as it is written (right
// for Thor-names and English names); "t" writes it as ᛏ, as it is said in
// Norwegian names like Thea, Mathias and Thomas.
function thAsT() {
    return localStorage.getItem('th') === 't';
}

// Hints under the input, each pointing to a setting. Dismissed for good.
const notices = {
    doubles: { element: document.getElementById('doubles-notice'), key: 'doublesNoticeDismissed' },
    th: { element: document.getElementById('th-notice'), key: 'thNoticeDismissed' },
};
function showNotice(id, show) {
    const { element, key } = notices[id];
    element.hidden = !show || localStorage.getItem(key) === '1';
}
for (const { element, key } of Object.values(notices)) {
    element.querySelector('.icon-btn').addEventListener('click', () => {
        localStorage.setItem(key, '1');
        element.hidden = true;
        inputElement.focus();
    });
}

function update() {
    const name = inputElement.value.trim();
    const inputText = runeInput(name || 'Futhark', { thAsT: thAsT() });

    let hasDoubles = false;
    for (const [id, alphabet] of Object.entries(outputs)) {
        let runes = alphabet.translate(inputText);
        if (name && runes.match(DOUBLE_RUNE)) hasDoubles = true;
        if (writeDoublesOnce()) runes = runes.replace(DOUBLE_RUNE, '$1');
        document.getElementById(id).textContent = runes;
    }

    showNotice('doubles', hasDoubles && !writeDoublesOnce());
    // Only in Norwegian: there "th" is always said as t, elsewhere it rarely is.
    const norwegian = ['nb', 'nn'].includes(currentLang());
    showNotice('th', norwegian && !thAsT() && /th/i.test(name));
}

// Shares just the name in runes: the system share sheet where there is one
// (phones, mostly), otherwise the clipboard.
for (const button of document.querySelectorAll('.share')) {
    const label = button.querySelector('span');
    let timer;
    button.addEventListener('click', async () => {
        const text = document.getElementById(button.dataset.target).textContent;
        if (navigator.share && navigator.canShare?.({ text }) !== false) {
            try {
                await navigator.share({ text });
            } catch {
                // Cancelled by the user, or not allowed. Nothing to report.
            }
            return;
        }
        try {
            await navigator.clipboard.writeText(text);
            label.textContent = t('copied');
            button.classList.add('done');
        } catch {
            label.textContent = t('copyFailed');
        }
        clearTimeout(timer);
        timer = setTimeout(() => {
            label.textContent = t('share');
            button.classList.remove('done');
        }, 1500);
    });
}

// The name lives in the address bar as ?n=<name>, so the URL can be copied
// and shared. replaceState keeps typing out of the back-button history.
function syncUrl() {
    const url = new URL(location.href);
    const name = inputElement.value.trim();
    if (name) url.searchParams.set('n', name);
    else url.searchParams.delete('n');
    if (url.href !== location.href) history.replaceState(null, '', url);
}

// A link with ?n=<name> fills in that name. Otherwise the name typed earlier
// in this tab comes back, e.g. after a trip to the settings page.
const shared = new URLSearchParams(location.search).get('n');
inputElement.value = (shared ?? sessionStorage.getItem('name') ?? '').slice(0, 100);
syncUrl();

inputElement.addEventListener('input', () => {
    sessionStorage.setItem('name', inputElement.value);
    syncUrl();
    update();
});
addEventListener('storage', update);
// Coming back from the settings page via the back button can restore this
// page from the back/forward cache, without running any of the above again.
// Next ship: the same stored choice as the settings (longship, the default, is removed).
document.getElementById('next-ship').addEventListener('click', () => {
    const next = SHIPS[(SHIPS.indexOf(document.documentElement.dataset.ship) + 1) % SHIPS.length];
    if (next === 'longship') localStorage.removeItem('ship');
    else localStorage.setItem('ship', next);
    applyTheme();
});
addEventListener('pageshow', (e) => { if (e.persisted) { applyTheme(); applyI18n(); update(); } });
applyI18n();
update();

if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js', { scope: '/' });
}
