// Light/dark theme toggled by a class on <html>. CSS keys off html.light / html.dark; the only
// code that reads the theme in JS is the chart (see MiniChart). Angular replica: a ThemeService
// holding an `isLight` signal and toggling the same class.

export function getTheme(): 'light' | 'dark' {
  return document.documentElement.classList.contains('light') ? 'light' : 'dark';
}

export function setTheme(theme: 'light' | 'dark') {
  document.documentElement.classList.toggle('light', theme === 'light');
  document.documentElement.classList.toggle('dark', theme === 'dark');
}

export function toggleTheme() {
  setTheme(getTheme() === 'light' ? 'dark' : 'light');
}
