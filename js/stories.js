/* ============================================
   STORIES.JS — Magazine overview grid
   Loads all articles, renders hero + card grid.
   ============================================ */

(function () {

  // ─── Minimal header parser ───────────────────────────────────────────────────

  function parseHeader(text) {
    const header = text.split(/\r?\n---\r?\n/)[0] || '';

    const titleMatch = header.match(/^# (.+)/m);
    const title = titleMatch
      ? titleMatch[1].trim()
          .replace(/\s*\|\|\s*/g, ' ')
          .replace(/\s*\|\s*/g, ' ')
      : '';

    const catMatch  = header.match(/\*\*Category:\*\*\s*(.+)/);
    const dateMatch = header.match(/\*\*Date:\*\*\s*(.+)/);

    return {
      title:    title,
      category: catMatch  ? catMatch[1].trim()  : '',
      date:     dateMatch ? dateMatch[1].trim() : '',
    };
  }

  // ─── Cover image extractor ───────────────────────────────────────────────────

  function extractCover(text, slug) {
    const parts  = text.split(/\r?\n---\r?\n/);
    const header = parts[0] || '';

    // Explicit **Cover:** field in article header takes priority
    // Syntax: **Cover:** photos/foo.jpg [optional position e.g. "bottom", "top", "center 80%"]
    const coverMatch = header.match(/\*\*Cover:\*\*\s*(photos\/[^\s\r\n]+)(.*)/i);
    if (coverMatch) {
      const position = coverMatch[2].trim() || null;
      return { src: `content/${slug}/${coverMatch[1]}`, position };
    }

    // Photo-list format (third section: "- photos/foo.jpg")
    if (parts[2]) {
      const m = parts[2].match(/- (photos\/[^\s\r\n]+\.(?:jpg|jpeg|png|webp))/i);
      if (m) return { src: `content/${slug}/${m[1]}`, position: null };
    }

    // Inline gallery format (second section: [[gallery ...]] ... photos/foo.jpg)
    if (parts[1]) {
      const m = parts[1].match(/\[\[gallery[^\]]*\]\][\s\S]*?\n\*?(photos\/[^\s\r\n]+\.(?:jpg|jpeg|png|webp))/i);
      if (m) return { src: `content/${slug}/${m[1]}`, position: null };
    }

    return null;
  }

  // ─── Excerpt extractor ───────────────────────────────────────────────────────

  function extractExcerpt(text, maxLen) {
    maxLen = maxLen || 130;
    const parts = text.split(/\r?\n---\r?\n/);
    const body = (parts[1] || '').trim();

    const cleaned = body
      .replace(/\[\[gallery[\s\S]*?\[\[\/gallery\]\]/g, '')
      .replace(/<[^>]+>/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .trim();

    const paras = cleaned
      .split(/\n\n+/)
      .map(function(p) { return p.trim(); })
      .filter(function(p) { return p && !p.startsWith('#') && !p.startsWith('**'); });

    if (!paras.length) return '';
    const excerpt = paras[0];
    return excerpt.length > maxLen
      ? excerpt.slice(0, maxLen).trimEnd() + '\u2026'
      : excerpt;
  }

  // ─── Cover src helpers ───────────────────────────────────────────────────────

  function coverSrc(rawSrc) {
    if (!rawSrc || rawSrc.startsWith('http')) return rawSrc;
    return rawSrc.replace(/\.[^.]+$/, '') + '-800.webp';
  }

  function coverSrcset(rawSrc) {
    if (!rawSrc || rawSrc.startsWith('http')) return '';
    const base = rawSrc.replace(/\.[^.]+$/, '');
    return `${base}-800.webp 800w, ${base}-1600.webp 1600w, ${base}-2400.webp 2400w`;
  }

  // ─── Renderers ───────────────────────────────────────────────────────────────

  function renderHero(slug, meta, cover, excerpt) {
    const posStyle = cover && cover.position ? ` style="object-position:${cover.position}"` : '';
    const imgEl = cover
      ? `<img class="story-hero-img" src="${coverSrc(cover.src)}" srcset="${coverSrcset(cover.src)}" sizes="(max-width: 600px) 100vw, (max-width: 900px) 100vw, 1100px" alt="${meta.title}" loading="eager"${posStyle}>`
      : `<div class="story-hero-img" style="background:var(--gray-light)"></div>`;

    return `
    <a href="article.html?slug=${slug}" class="story-hero">
      <div class="story-hero-img-wrap">${imgEl}</div>
      <p class="story-hero-meta">${meta.category} &bull; ${meta.date}</p>
      <h2 class="story-hero-title">${meta.title}</h2>
    </a>`;
  }

  function renderCard(slug, meta, cover) {
    const posStyle = cover && cover.position ? ` style="object-position:${cover.position}"` : '';
    const imgEl = cover
      ? `<img class="story-card-img" src="${coverSrc(cover.src)}" alt="${meta.title}" loading="lazy"${posStyle}>`
      : '';

    return `
    <a href="article.html?slug=${slug}" class="story-card">
      <div class="story-card-img-wrap">${imgEl}</div>
      <p class="story-card-category">${meta.category}</p>
      <h2 class="story-card-title">${meta.title}</h2>
      <p class="story-card-date">${meta.date}</p>
    </a>`;
  }

  // ─── Loader ──────────────────────────────────────────────────────────────────

  async function loadStories() {
    const overview = document.querySelector('.stories-overview');
    if (!overview) return;

    try {
      const raw      = await fetch('content/posts.json', { cache: 'no-cache' }).then(r => r.json());
      const manifest = raw.filter(p => !p.hidden);

      const texts = await Promise.all(
        manifest.map(p => fetch(`content/${p.slug}/article.md`, { cache: 'no-cache' }).then(r => r.text()))
      );

      const items = manifest.map((p, i) => ({
        slug:    p.slug,
        meta:    parseHeader(texts[i]),
        cover:   extractCover(texts[i], p.slug),
        excerpt: extractExcerpt(texts[i]),
      }));

      const hero = items[0];
      const rest = items.slice(1);

      let html = renderHero(hero.slug, hero.meta, hero.cover, hero.excerpt);

      if (rest.length > 0) {
        html += '\n    <hr class="stories-divider">';
        html += `\n    <div class="stories-cards">${rest.map(item => renderCard(item.slug, item.meta, item.cover)).join('')}\n    </div>`;
      }

      overview.innerHTML = html;

    } catch (err) {
      console.error('Stories failed to load:', err);
      overview.innerHTML = `
        <p style="text-align:center;padding:80px 24px;color:#aaa;font-size:0.9rem">
          Stories could not be loaded.<br>
          Please serve this site from a local server:<br><br>
          <code style="background:#f5f5f5;padding:4px 10px;border-radius:4px">python3 -m http.server 8000</code>
        </p>`;
    }
  }

  document.addEventListener('DOMContentLoaded', loadStories);

})();
