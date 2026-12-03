// Loaded in <head> so the page never flashes the wrong theme. The stored
// choice is "norse" (default), "normal" (follows the system light/dark
// setting) or "hacker"; the resolved theme goes on <html data-theme>, and the
// chosen ship (`ship`, for the Norse theme) on <html data-ship>.
(function () {
    const THEME_COLORS = { light: '#f5f6fa', dark: '#0d1117', hacker: '#000000', norse: '#ead9b5' };
    const SHIPS = ['longship', 'gokstad', 'oseberg', 'knarr', 'faering'];
    const light = matchMedia('(prefers-color-scheme: light)');

    function applyTheme() {
        let theme = localStorage.getItem('theme');
        if (theme === 'normal') theme = light.matches ? 'light' : 'dark';
        else if (theme !== 'hacker') theme = 'norse';
        document.documentElement.dataset.theme = theme;
        // The ship in the Norse theme's scene.
        const ship = localStorage.getItem('ship');
        document.documentElement.dataset.ship = SHIPS.includes(ship) ? ship : 'longship';
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.content = THEME_COLORS[theme];
    }

    applyTheme();
    light.addEventListener('change', applyTheme);
    addEventListener('storage', applyTheme);
    window.applyTheme = applyTheme;
    window.SHIPS = SHIPS;
})();
