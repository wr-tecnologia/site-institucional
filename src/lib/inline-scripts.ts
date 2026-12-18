/*
 * Inline scripts that must run before the first paint (the CSP allows inline scripts, decision on
 * feature 002). Storage access is guarded: it can throw in strict privacy modes.
 */

export const LOCALE_STORAGE_KEY = 'wr-locale'

/** Marks JS as available before the first paint (the site has a single dark theme, feature 012). */
export const jsClassScript = `(function(){var d=document.documentElement;d.classList.remove('no-js');d.classList.add('js')})();`

/** Root page: go to the saved locale, else the first supported browser language, else pt. */
export const localeRedirectScript = `(function(){var l=null;try{l=localStorage.getItem('${LOCALE_STORAGE_KEY}')}catch(e){}if(l!=='pt'&&l!=='en'){l='pt';var n=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||''];for(var i=0;i<n.length;i++){var b=String(n[i]).toLowerCase().split('-')[0];if(b==='pt'||b==='en'){l=b;break}}}location.replace('/'+l+'/'+location.hash)})();`
