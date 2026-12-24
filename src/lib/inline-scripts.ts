/*
 * Inline scripts that must run before the first paint (the CSP allows inline scripts, decision on
 * feature 002). Storage access is guarded: it can throw in strict privacy modes.
 */

export const LOCALE_STORAGE_KEY = 'wr-locale'
export const THEME_STORAGE_KEY = 'wr-theme'
export const THEME_COLOR = { dark: '#16292b', light: '#f6f8f6' } as const

/**
 * Marks JS as available and applies the theme before the first paint: the saved button choice if
 * there is one, else the device preference (feature 016). Keeps the browser UI colour and colour
 * scheme in sync, and follows a device change live until the visitor uses the button (the button
 * sets data-theme-chosen, which also covers blocked storage). React can append a second (dark)
 * copy of the metas while hydrating, so new meta tags are brought in line as they arrive. Without
 * JavaScript the CSS default (dark) applies.
 */
export const themeScript = `(function(){var d=document.documentElement;d.classList.remove('no-js');d.classList.add('js');function saved(){try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');return t==='light'||t==='dark'?t:null}catch(e){return null}}var q=window.matchMedia?window.matchMedia('(prefers-color-scheme: light)'):null;function apply(t){d.setAttribute('data-theme',t);var m=document.querySelectorAll('meta[name="theme-color"]');for(var i=0;i<m.length;i++)m[i].setAttribute('content',t==='light'?'${THEME_COLOR.light}':'${THEME_COLOR.dark}');var c=document.querySelectorAll('meta[name="color-scheme"]');for(var k=0;k<c.length;k++)c[k].setAttribute('content',t)}apply(saved()||(q&&q.matches?'light':'dark'));if(window.MutationObserver)new MutationObserver(function(r){for(var i=0;i<r.length;i++)for(var j=0;j<r[i].addedNodes.length;j++)if(r[i].addedNodes[j].nodeName==='META'){apply(d.getAttribute('data-theme')||'dark');return}}).observe(document.head,{childList:true});if(q){var f=function(e){if(!saved()&&!d.hasAttribute('data-theme-chosen'))apply(e.matches?'light':'dark')};if(q.addEventListener)q.addEventListener('change',f);else if(q.addListener)q.addListener(f)}})();`

/** Root page: go to the saved locale, else the first supported browser language, else pt. */
export const localeRedirectScript = `(function(){var l=null;try{l=localStorage.getItem('${LOCALE_STORAGE_KEY}')}catch(e){}if(l!=='pt'&&l!=='en'){l='pt';var n=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||''];for(var i=0;i<n.length;i++){var b=String(n[i]).toLowerCase().split('-')[0];if(b==='pt'||b==='en'){l=b;break}}}location.replace('/'+l+'/'+location.hash)})();`
