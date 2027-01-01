export const APP_NAME=typeof __LIFESTORY_DISPLAY_NAME__==='string'?__LIFESTORY_DISPLAY_NAME__:'人生几何';
export function brandText(template,name=APP_NAME){return template.replaceAll('{brand}',name);}
export function applyEntryBrand(root=document){
  for(const el of root.querySelectorAll('[data-brand-text]'))el.textContent=brandText(el.dataset.brandText);
  for(const el of root.querySelectorAll('[data-brand-label]'))el.setAttribute('aria-label',brandText(el.dataset.brandLabel));
}
export function buildEntryBrand(html,name=APP_NAME){
  const escape=text=>text.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  return html.replace(/(data-brand-text="([^"]*)"[^>]*>)[^<]*/g,(_,open,template)=>open+escape(brandText(template,name)))
    .replace(/(data-brand-label="([^"]*)"\s+aria-label=")[^"]*/g,(_,start,template)=>start+escape(brandText(template,name)));
}
