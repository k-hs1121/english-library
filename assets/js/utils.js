export const $=id=>document.getElementById(id)
export const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").trim()
