/** Light / dark theme. Light is the default brand look; dark is opt-in. */
export type Theme = 'light' | 'dark';
const KEY = 'billora-theme'; // keep in sync with the inline script in index.html

export function getTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* storage blocked: theme still applies for this visit */
  }
}
