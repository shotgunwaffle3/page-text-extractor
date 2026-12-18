const extractButton = document.getElementById("extract");
const statusNode = document.getElementById("status");

function setStatus(message, kind = "") {
  statusNode.textContent = message;
  statusNode.className = `status ${kind}`.trim();
}

function safeFilename(title) {
  const cleaned = (title || "webpage")
    .normalize("NFKC")
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, "-")
    .replace(/\s+/g, " ")
    .replace(/[. ]+$/g, "")
    .trim()
    .slice(0, 150);
  return `${cleaned || "webpage"}.txt`;
}

// Serialized into the active tab by browser.scripting.executeScript; keep self-contained.
function extractMainArticle() {
  const ignored = [
    "script", "style", "noscript", "template", "svg", "canvas", "nav",
    "header", "footer", "aside", "form", "button", "input", "select",
    "textarea", "[role='navigation']", "[role='banner']", "[role='contentinfo']",
    "[aria-hidden='true']"
  ].join(",");

  const cleanText = element => (element.innerText || element.textContent || "")
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const scoreCandidate = element => {
    const text = cleanText(element);
    if (text.length < 200) return -Infinity;
    const paragraphs = [...element.querySelectorAll("p")]
      .map(cleanText).filter(value => value.length > 40);
    const paragraphChars = paragraphs.reduce((sum, value) => sum + value.length, 0);
    const linkChars = [...element.querySelectorAll("a")]
      .reduce((sum, anchor) => sum + cleanText(anchor).length, 0);
    const linkDensity = linkChars / Math.max(text.length, 1);
    const semanticBonus = /^(ARTICLE|MAIN)$/i.test(element.tagName) ? 500 : 0;
    const roleBonus = element.getAttribute("role") === "main" ? 350 : 0;
    return semanticBonus + roleBonus + paragraphChars + Math.min(text.length, 12000) * 0.12 - linkDensity * 1800;
  };

  // JJWXC uses a custom chapter layout. Anchor extraction to the chapter h2,
  // then collect following sibling nodes until the site's end-of-content controls.
  if (/^(www\.|my\.)?jjwxc\.net$/i.test(location.hostname)) {
    const root = document.querySelector('.novelbody div[onselectstart]') ||
      document.querySelector('.noveltext') ||
      document.querySelector('.novelbody') || document.body;
    const h2 = root.querySelector('h2') || document.querySelector('.novelbody h2');

    if (h2) {
      // On JJWXC the chapter text starts after the clear:both divider following the h2.
      let clear = h2.closest('div')?.nextElementSibling || null;
      while (clear && !/clear\s*:\s*both/i.test(clear.getAttribute('style') || '')) {
        clear = clear.nextElementSibling;
      }
      let current = (clear ? clear.nextSibling : h2.parentNode?.nextSibling) || null;
      const pieces = [];
      const shouldStop = element => element && element.nodeType === Node.ELEMENT_NODE && (
        element.matches('#note_danmu_wrapper, #favoriteshow_3, [id^="favoriteshow_"]') ||
        (element.tagName === 'DIV' && (element.getAttribute('align') || '').toLowerCase() === 'right')
      );

      while (current) {
        if (current.nodeType === Node.ELEMENT_NODE) {
          if (shouldStop(current)) break;
          if (current.dataset?.jjwxcCopyBtn === '1') {
            current = current.nextSibling;
            continue;
          }
          if (current.tagName === 'BR') pieces.push('\n');
          else if (!(current.tagName === 'DIV' && current.childNodes.length === 0)) {
            pieces.push(current.innerText || current.textContent || '');
          }
        } else if (current.nodeType === Node.TEXT_NODE) {
          pieces.push(current.textContent || '');
        }
        current = current.nextSibling;
      }

      let chapterText = pieces.join('')
        .replace(/\r/g, '')
        .replace(/\u00a0/g, ' ')
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();

      // Some layouts nest all chapter text in a selectable node. If the sibling
      // walk found little, extract from that selectable node while removing UI.
      if (chapterText.length < 80) {
        const selectable = document.querySelector('.novelbody div[onselectstart], .noveltext');
        if (selectable) {
          const clone = selectable.cloneNode(true);
          clone.querySelectorAll('h1,h2,h3,script,style,button,input,select,textarea,#favoriteshow_3,#note_danmu_wrapper,[id^="favoriteshow_"]').forEach(n => n.remove());
          chapterText = cleanText(clone);
        }
      }

      if (chapterText.length > 40) {
        // Prefer JJWXC's novel-level title, not the current chapter's h2 heading.
        const novelId = new URL(location.href).searchParams.get('novelid');
        const titleLink = novelId
          ? [...document.querySelectorAll('a[href*="novelid="]')].find(anchor => {
              try {
                return new URL(anchor.href, location.href).searchParams.get('novelid') === novelId &&
                  (anchor.innerText || anchor.textContent || '').trim().length > 0;
              } catch {
                return false;
              }
            })
          : null;
        const documentTitleMatch = (document.title || '').match(/《([^》]+)》/);
        const novelTitle = (
          document.querySelector('h1[itemprop="name"]')?.innerText?.trim() ||
          document.querySelector('.novelbody h1')?.innerText?.trim() ||
          titleLink?.innerText?.trim() ||
          documentTitleMatch?.[1]?.trim() ||
          ''
        );
        if (!novelTitle) {
          throw new Error("Couldn't find the JJWXC novel title on this page.");
        }
        return {
          title: novelTitle,
          url: location.href,
          text: chapterText,
          outputFormat: 'jjwxc'
        };
      }
    }
  }

  const title = (
    document.querySelector("meta[property='og:title']")?.content ||
    document.querySelector("meta[name='twitter:title']")?.content ||
    document.title || "Untitled webpage"
  ).trim();
  const url = location.href;
  const root = document.body.cloneNode(true);
  root.querySelectorAll(ignored).forEach(node => node.remove());
  root.querySelectorAll(".advert, .advertisement, .ads, .cookie, .consent, .social-share, .share-buttons, .comments, #comments, #disqus_thread")
    .forEach(node => node.remove());

  const selectors = [
    "article", "main", "[role='main']", "[itemprop='articleBody']",
    ".post-content", ".article-content", ".article-body", ".entry-content",
    ".post-body", ".story-body"
  ];
  const candidates = new Set();
  for (const selector of selectors) {
    root.querySelectorAll(selector).forEach(node => candidates.add(node));
  }
  root.querySelectorAll("div, section").forEach(node => {
    if (node.querySelectorAll("p").length >= 2) candidates.add(node);
  });

  let best = null;
  let bestScore = -Infinity;
  for (const candidate of candidates) {
    const score = scoreCandidate(candidate);
    if (score > bestScore) { best = candidate; bestScore = score; }
  }

  const contentRoot = best && bestScore > 0 ? best : root;
  const blocks = [...contentRoot.querySelectorAll("h1, h2, h3, h4, p, blockquote, pre, li")];
  let text = blocks.map(cleanText).filter(Boolean).join("\n\n");
  if (text.length < 200) text = cleanText(contentRoot);
  if (!text) throw new Error("No readable article text was found on this page.");
  return { title, url, text };
}

extractButton.addEventListener("click", async () => {
  extractButton.disabled = true;
  setStatus("Extracting article…");
  try {
    const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id || !/^https?:/.test(tab.url || "")) {
      throw new Error("Open a regular website first. Firefox internal pages and some protected pages cannot be read.");
    }
    const results = await browser.scripting.executeScript({
      target: { tabId: tab.id },
      func: extractMainArticle
    });
    const article = results?.[0]?.result;
    if (!article?.text) throw new Error("Couldn't extract readable article text from this page.");

    const fileContents = article.outputFormat === "jjwxc"
      ? `${article.title}\n\n${article.text}\n`
      : `${article.title}\n${article.url}\n\n${article.text}\n`;
    const blob = new Blob(["\uFEFF", fileContents], { type: "text/plain;charset=utf-8" });
    const objectUrl = URL.createObjectURL(blob);
    const downloadLink = document.createElement("a");
    downloadLink.href = objectUrl;
    downloadLink.download = safeFilename(article.title);
    downloadLink.hidden = true;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    downloadLink.remove();

    // Let Firefox take ownership of the Blob before releasing its object URL.
    // A short delay also avoids invalidating the download if the popup closes.
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 120000);
    setStatus(`Download started: ${article.text.length.toLocaleString()} characters extracted. Check Firefox Downloads.`, "success");
  } catch (error) {
    console.error("Page Text Extractor:", error);
    setStatus(error?.message || "Something went wrong while extracting this page.", "error");
  } finally {
    extractButton.disabled = false;
  }
});
