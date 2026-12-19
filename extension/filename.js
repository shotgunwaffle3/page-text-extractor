/* Shared title parsing and filename generation, independent of translation. */
function chapterNumber(value) {
  const s = String(value || '').normalize('NFKC');
  if (/^\d{1,7}$/.test(s)) return String(Number(s));
  const digits = {零:0,〇:0,一:1,二:2,两:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};
  if (!/^[零〇一二两三四五六七八九十百千]+$/.test(s)) return '';
  if (![...s].some(c => '十百千'.includes(c))) return String(Number([...s].map(c => digits[c]).join('')));
  let total=0, n=null;
  for (const c of s) { if (c in digits) n=digits[c]; else {total+=(n ?? 1)*({十:10,百:100,千:1000}[c]); n=null;} }
  return String(total+(n ?? 0));
}
function prepareTitle(article) {
  let title = String(article.title || 'webpage').trim();
  let chapter = chapterNumber(article.chapterNumber);
  const url = new URL(article.url);
  const jj = /^(?:www\.|my\.)?jjwxc\.net$/i.test(url.hostname);
  const fan = /^(?:www\.)?fanqienovel\.com$/i.test(url.hostname) && url.pathname.startsWith('/reader/');
  const marker = /第\s*(\d{1,7}|[零〇一二两三四五六七八九十百千]+)\s*[章节回]|\bChapter\s+(\d{1,7})\b/i;
  const raw = fan ? [article.pageTitle, title].filter(Boolean) : [title, article.pageTitle].filter(Boolean);
  for (const candidate of raw) {
    const match = candidate.normalize('NFKC').match(marker);
    if (!match) continue;
    const prefix = candidate.normalize('NFKC').slice(0,match.index).replace(/[\s:：|_\-–—]+$/g,'').trim();
    if (!prefix && !jj) continue;
    chapter ||= chapterNumber(match[1] || match[2]);
    if (prefix && (!jj || !article.outputFormat)) title=prefix;
    break;
  }
  if (jj) { const id=url.searchParams.get('chapterid'); if (/^\d{1,7}$/.test(id || '')) chapter=chapterNumber(id); }
  return {...article,title,chapterNumber:chapter};
}
function buildFilename(title, chapter) {
  const suffix = chapter ? ' CH'+chapter : '';
  let clean=String(title || 'webpage').normalize('NFKC').replace(/[\\/:*?"<>|\u0000-\u001f]/g,'-').replace(/\s+/g,' ').trim().replace(/[. ]+$/g,'');
  if (chapter) clean=clean.replace(new RegExp('\\s+CH'+chapter+'$','i'),'');
  if (/^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(clean)) clean='_'+clean;
  clean=clean.slice(0,150-suffix.length).replace(/[\uD800-\uDBFF]$/,'').replace(/[. ]+$/g,'') || 'webpage';
  return clean+suffix+'.txt';
}
if (typeof module !== 'undefined') module.exports={prepareTitle,buildFilename,chapterNumber};
