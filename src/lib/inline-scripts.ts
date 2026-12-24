/*
 * Inline scripts that must run before the first paint (the CSP allows inline scripts, decision on
 * feature 002). Storage access is guarded: it can throw in strict privacy modes.
 */

export const LOCALE_STORAGE_KEY = 'wr-locale'
export const THEME_STORAGE_KEY = 'wr-theme'
export const THEME_COLOR = { dark: '#16292b', light: '#f6f8f6' } as const

/**
 * Marks JS as available and applies a saved light choice before the first paint, including the
 * browser UI colour and colour scheme. Anything else keeps the dark default (feature 015).
 */
export const themeScript = `(function(){var d=document.documentElement;d.classList.remove('no-js');d.classList.add('js');var t=null;try{t=localStorage.getItem('${THEME_STORAGE_KEY}')}catch(e){}if(t==='light'){d.setAttribute('data-theme','light');var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content','${THEME_COLOR.light}');var c=document.querySelector('meta[name="color-scheme"]');if(c)c.setAttribute('content','light')}})();`

/** Root page: go to the saved locale, else the first supported browser language, else pt. */
export const localeRedirectScript = `(function(){var l=null;try{l=localStorage.getItem('${LOCALE_STORAGE_KEY}')}catch(e){}if(l!=='pt'&&l!=='en'){l='pt';var n=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||''];for(var i=0;i<n.length;i++){var b=String(n[i]).toLowerCase().split('-')[0];if(b==='pt'||b==='en'){l=b;break}}}location.replace('/'+l+'/'+location.hash)})();`
