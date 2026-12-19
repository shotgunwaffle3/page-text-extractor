// Preserve the original heading separately from sentence-counter cleanup.
function formatDownloadText(article, title) {
  const heading = String(article.chapterHeading || '').trim();
  const lines = article.text.split('\n');
  const comparable = value => value.normalize('NFKC').replace(/\s+/g, '').trim();
  const first = lines.findIndex(line => line.trim());
  if (heading && first >= 0 && comparable(lines[first]) === comparable(heading)) lines.splice(first, 1);
  const body = lines.map(line => line.replace(/([。！？.!?…」』”’"'）)])\s*\d{1,3}\s*$/, '$1').trimEnd()).join('\n').trimStart();
  const content = heading ? `${heading}\n\n${body}` : body;
  const suffix = article.chapterNumber ? ' CH' + article.chapterNumber : '';
  return article.outputFormat === 'jjwxc' ? `${title}${suffix}\n\n${content}\n` : `${title}\n${article.url}\n\n${content}\n`;
}
if (typeof module !== 'undefined') module.exports = {formatDownloadText};
