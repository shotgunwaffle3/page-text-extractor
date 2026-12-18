const extractButton = document.getElementById("extract");
const statusNode = document.getElementById("status");
const apiKeyInput = document.getElementById("google-api-key");
const saveApiKeyButton = document.getElementById("save-api-key");

browser.storage.local.get("googleTranslateApiKey").then(({ googleTranslateApiKey }) => {
  if (apiKeyInput) apiKeyInput.value = googleTranslateApiKey || "";
});
saveApiKeyButton?.addEventListener("click", async () => {
  const key = apiKeyInput.value.trim();
  await browser.storage.local.set({ googleTranslateApiKey: key });
  setStatus(key ? "Google API key saved in this Firefox profile." : "Google API key cleared.", "success");
});

function setStatus(message, kind = "") {
  statusNode.textContent = message;
  statusNode.className = `status ${kind}`.trim();
}

async function translateTitleToEnglish(title, apiKey) {
  if (!apiKey) return title;
  const response = await fetch("https://translation.googleapis.com/language/translate/v2?key=" + encodeURIComponent(apiKey), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ q: title, target: "en", format: "text" })
  });
  if (!response.ok) throw new Error("Google Translate request failed (" + response.status + ").");
  const payload = await response.json();
  const translated = payload?.data?.translations?.[0]?.translatedText;
  if (!translated) throw new Error("Google Translate returned an empty title.");
  const decoded = document.createElement("textarea");
  decoded.innerHTML = translated;
  return decoded.value.trim() || title;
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


  // Fanqie Novel renders some private-use Unicode characters through custom fonts.
  // These tables cover two known font IDs; unmapped characters are reported below.
  const fanqieFontMaps = {
    "DNMrHsV173Pd4pgy": "D在主特家军然表场4要只v和?6别还g现儿岁??此象月3出战工相o男直失世F都平文什VO将真T那当?会立些u是十张学气大爱两命全后东性通被1它乐接而感车山公了常以何可话先pi叫轻M士w着变尔快l个说少色里安花远7难师放t报认面道S?克地度I好机U民写把万同水新没书电吃像斯5为y白几日教看但第加候作上拉住有法r事应位利你声身国问马女他Y比父xAHNsX边美对所金活回意到z从j知又内因点Q三定8Rb正或夫向德听更?得告并本q过记L让打f人就者去原满体做经K走如孩cG给使物?最笑部?员等受k行一条果动光门头见往自解成处天能于名其发总母的死手入路进心来h时力多开已许d至由很界n小与Z想代么分生口再妈望次西风种带J?实情才这?E我神格长觉间年眼无不亲关结0友信下却重己老2音字m呢明之前高PB目太e9起稜她也W用方子英每理便四数期中C外样a海们任",
    "fKts9tCXDjS49UhH": "体y十现快使话却月物水的放知爱方?表风理O老也p常克平几最主她s将法情o光a我呢J员太每望受教w利军已U人如变得要少斯门电m男没AK国时中走么何口小向问轻Td神下间车fG度D又大面远就写j给通起实E?它去S到道数吃们加P是无把事西多界?发新外活解孩只作前Y尔经?u心告父等Q民全这9果安?i母8r说任先和地C张战场g像cq你使?样总目x性处音头?应乐关能花I当名手4重字声力友然生代内里本回真入师象?0点R亲V种动英命ZhX做特边高有B为期自年马认出接至H正方感所明者棱F住学还分意更其n但比觉以由死家让失士L2I金叫身报听W再原山海白很见5直位第工个开岁好用都于可同3次四?日信与女笑满并部什不从或机此?了记三e些bN夫会才几眼两美被一公来立z长对己看k许因相色后往打结格过世气7子条在书之定v拉成进带着东上想天他妈1文而路那别德6Mt行候难"
  };
  const fanqieMapArrays = Object.fromEntries(
    Object.entries(fanqieFontMaps).map(([id, value]) => [id, Array.from(value)])
  );
  const fanqieCodeStart = 0xE3E8;
  const fanqieCodeEnd = 0xE55B;

  const fanqieFontIdFor = element => {
    let current = element;
    while (current) {
      for (const className of current.classList || []) {
        if (className.startsWith("font-")) {
          const id = className.slice(5);
          if (fanqieMapArrays[id]) return id;
        }
      }
      current = current.parentElement;
    }
    return null;
  };

  const decodeFanqieElement = element => {
    const clone = element.cloneNode(true);
    const originalWalker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const cloneWalker = document.createTreeWalker(clone, NodeFilter.SHOW_TEXT);
    let originalNode = originalWalker.nextNode();
    let cloneNode = cloneWalker.nextNode();

    while (originalNode && cloneNode) {
      const fontId = fanqieFontIdFor(originalNode.parentElement);
      if (fontId && originalNode.nodeValue) {
        const table = fanqieMapArrays[fontId];
        cloneNode.nodeValue = Array.from(originalNode.nodeValue, character => {
          const codePoint = character.codePointAt(0);
          if (codePoint < fanqieCodeStart || codePoint > fanqieCodeEnd) return character;
          const replacement = table[codePoint - fanqieCodeStart];
          return replacement && replacement !== "?" ? replacement : character;
        }).join("");
      }
      originalNode = originalWalker.nextNode();
      cloneNode = cloneWalker.nextNode();
    }
    return cleanText(clone);
  };

  // Extract Fanqie reader paragraphs separately so page controls are not included.
  if (/^(www\.)?fanqienovel\.com$/i.test(location.hostname)) {
    const reader = document.querySelector(".muye-reader-content");
    if (reader) {
      const paragraphs = [...reader.querySelectorAll("p")];
      const sourceBlocks = paragraphs.length ? paragraphs : [reader];
      const fanqieText = sourceBlocks.map(decodeFanqieElement).filter(Boolean).join("\n\n");
      if (fanqieText.length > 40) {
        const remainingEncoded = (fanqieText.match(/[\uE3E8-\uE55B]/g) || []).length;
        return {
          title: (document.querySelector("meta[property='og:title']")?.content || document.title || "Fanqie chapter").trim(),
          url: location.href,
          text: fanqieText,
          fontWarning: remainingEncoded
            ? String(remainingEncoded) + " Fanqie characters could not be decoded; the site's font mapping may have changed."
            : ""
        };
      }
    }
  }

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
      const headingText = (h2.innerText || h2.textContent || "").trim();
      const chapterMatch = headingText.match(/第\s*(\d+|[零〇一二两三四五六七八九十百千]+)\s*[章节回]/);
      const chineseNumberToArabic = value => {
        if (/^\d+$/.test(value)) return String(Number(value));
        const digits = {零:0,〇:0,一:1,二:2,两:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};
        let total = 0, section = 0, number = 0;
        for (const char of value) {
          if (Object.prototype.hasOwnProperty.call(digits, char)) number = digits[char];
          else if (char === "十") { section += (number || 1) * 10; number = 0; }
          else if (char === "百") { section += (number || 1) * 100; number = 0; }
          else if (char === "千") { section += (number || 1) * 1000; number = 0; }
        }
        total = section + number;
        return total ? String(total) : "";
      };
      const chapterNumber = chapterMatch ? chineseNumberToArabic(chapterMatch[1]) : "";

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
          chapterNumber,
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

    let outputTitle = article.title;
    let filenameTitle = article.title;
    let translationNote = "";
    const stored = await browser.storage.local.get("googleTranslateApiKey");
    const apiKey = (stored.googleTranslateApiKey || "").trim();
    if (apiKey) {
      try {
        outputTitle = await translateTitleToEnglish(article.title, apiKey);
      } catch (translationError) {
        translationNote = " English title translation unavailable; using the original title. " + (translationError?.message || "");
      }
    } else {
      translationNote = " Add a Google Cloud Translation API key in the popup to translate titles.";
    }
    filenameTitle = outputTitle + (article.outputFormat === "jjwxc" && article.chapterNumber ? " CH" + article.chapterNumber : "");

    // Remove JJWXC-style trailing annotation counters (e.g. "。223" or "！”67")
    // without touching numbers that are part of ordinary prose or dates.
    const cleanedText = article.text.split("\\n").map(line =>
      line.replace(/([。！？.!?…」』”’"'）)])\\s*\\d{1,3}\\s*$/, "$1").trimEnd()
    ).join("\\n");
    const fileContents = article.outputFormat === "jjwxc"
      ? `${outputTitle}${article.chapterNumber ? " CH" + article.chapterNumber : ""}\\n\\n${cleanedText}\\n`
      : `${outputTitle}\\n${article.url}\\n\\n${cleanedText}\\n`;
    const blob = new Blob(["\uFEFF", fileContents], { type: "text/plain;charset=utf-8" });
    const objectUrl = URL.createObjectURL(blob);
    const downloadLink = document.createElement("a");
    downloadLink.href = objectUrl;
    downloadLink.download = safeFilename(filenameTitle);
    downloadLink.hidden = true;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    downloadLink.remove();

    // Let Firefox take ownership of the Blob before releasing its object URL.
    // A short delay also avoids invalidating the download if the popup closes.
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 120000);
    const warning = article.fontWarning ? " Warning: " + article.fontWarning : "";
    setStatus("Download started: " + article.text.length.toLocaleString() + " characters extracted. Check Firefox Downloads." + warning + translationNote, article.fontWarning ? "error" : "success");
  } catch (error) {
    console.error("Page Text Extractor:", error);
    setStatus(error?.message || "Something went wrong while extracting this page.", "error");
  } finally {
    extractButton.disabled = false;
  }
});
