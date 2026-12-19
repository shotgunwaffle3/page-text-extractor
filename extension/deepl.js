async function desktopTranslate(title, runtime = browser.runtime) {
  const result = await runtime.sendNativeMessage('page_text_extractor_deepl', {title});
  if (!result || typeof result.translation !== 'string' || !result.translation.trim()) throw new Error(result?.error || 'No translation returned');
  return result.translation.trim();
}
if (typeof module !== 'undefined') module.exports = {desktopTranslate};
