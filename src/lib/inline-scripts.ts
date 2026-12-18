/*
 * Inline scripts that must run before the first paint. They are constant strings, so their CSP
 * hashes stay stable (feature 002). Storage access is guarded: it can throw in strict privacy modes.
 */

export const THEME_STORAGE_KEY = 'wr-theme'
export const LOCALE_STORAGE_KEY = 'wr-locale'

/** Marks JS as available and applies the saved theme, else the device preference. */
export const themeScript = `(function(){var d=document.documentElement;d.classList.remove('no-js');d.classList.add('js');var t=null;try{t=localStorage.getItem('${THEME_STORAGE_KEY}')}catch(e){}if(t!=='light'&&t!=='dark'){t=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}d.setAttribute('data-theme',t)})();`

/** Root page: go to the saved locale, else the first supported browser language, else pt. */
export const localeRedirectScript = `(function(){var l=null;try{l=localStorage.getItem('${LOCALE_STORAGE_KEY}')}catch(e){}if(l!=='pt'&&l!=='en'){l='pt';var n=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||''];for(var i=0;i<n.length;i++){var b=String(n[i]).toLowerCase().split('-')[0];if(b==='pt'||b==='en'){l=b;break}}}location.replace('/'+l+'/'+location.hash)})();`
