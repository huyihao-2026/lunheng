/**
 * 在 <head> 中同步执行，先于 body 渲染，避免主题闪烁。
 * 使用 cookie 作为主存储，localStorage 作为兜底。
 */
export const themeInitScript = `(function(){try{
  var read=function(n){var m=document.cookie.match(new RegExp('(?:^|; )'+n+'=([^;]*)'));return m?decodeURIComponent(m[1]):''};
  var store=function(k){try{return localStorage.getItem(k)||''}catch(e){return ''}};
  var theme=read('lh_theme')||store('lh_theme')||'mono';
  var mode=read('lh_theme_mode')||store('lh_theme_mode')||'fixed';
  var h=new Date().getHours();
  var auto=h>=5&&h<11?'mist':h>=11&&h<17?'mono':h>=17&&h<21?'warm':'bamboo';
  var pool=['mono','cool','bamboo','mist','cinnabar','forest','mountain','blossom'];
  if(mode==='auto')theme=auto;
  if(mode==='random')theme=pool[Math.floor(Math.random()*pool.length)];
  var dark=['bamboo','forest','mountain'].indexOf(theme)>=0;
  document.documentElement.setAttribute('data-theme',theme);
  document.documentElement.setAttribute('data-mode',mode);
  document.documentElement.setAttribute('data-tone',dark?'dark':'light');
  document.documentElement.style.colorScheme=dark?'dark':'light';
  try{localStorage.setItem('lh_theme_mode',mode);if(mode==='fixed')localStorage.setItem('lh_theme',theme)}catch(e){}
}catch(e){document.documentElement.setAttribute('data-theme','mono')}})();`;
