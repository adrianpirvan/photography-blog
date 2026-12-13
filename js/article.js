/* ============================================
   ARTICLE.JS — Single article page
   Reads ?slug= from URL, loads and renders one article.
   Rendering engine mirrors posts.js.
   ============================================ */

(function () {

  // ─── Markdown parser ────────────────────────────────────────────────────────

  function parseArticle(text, slug) {
    const parts  = text.split(/\r?\n---\r?\n/);
    const header = parts[0] || '';
    const body   = (parts[1] || '').trim();
    const photos =  parts[2] || '';

    const titleMatch = header.match(/^# (.+)/m);
    const title = titleMatch ? titleMatch[1].trim()
      .replace(/\s*\|\|\s*/g, '<span class="title-m-br"></span>')
      .replace(/\s*\|\s*/g, '<br>') : '';

    const catMatch  = header.match(/\*\*Category:\*\*\s*(.+)/);
    const dateMatch = header.match(/\*\*Date:\*\*\s*(.+)/);
    const category  = catMatch  ? catMatch[1].trim()  : '';
    const date      = dateMatch ? dateMatch[1].trim() : '';

    const bodySections = parseBodySections(body, slug);

    const photoFiles = (photos.match(/- photos\/[^\r\n]+/g) || [])
      .map(line => {
        const parts = line.slice(2).trim().split(/\s+/);
        const src   = `content/${slug}/${parts[0]}`;
        const style = parts[1] ? ` style="--w-mult:${parseFloat(parts[1])}"` : '';
        return { src, style };
      });

    return { title, category, date, bodySections, photos: photoFiles };
  }

  // ─── Inline gallery parser ───────────────────────────────────────────────────

  function parseBodySections(body, slug) {
    const sections  = [];
    const galleryRe = /\[\[gallery([^\]]*)\]\]([\s\S]*?)\[\[\/gallery\]\]/g;
    let lastIndex = 0;
    let match;

    while ((match = galleryRe.exec(body)) !== null) {
      const textBefore = body.slice(lastIndex, match.index).trim();
      if (textBefore) sections.push({ type: 'text', content: textBefore });

      const layout = match[1].trim() || 'default';

      if (layout === '4-col') {
        const rawContent = match[2].trim();
        const groups = rawContent.split(/\n[ \t]*\n+/)
          .map(g => g.trim())
          .filter(Boolean);
        const cols = groups.map(group => {
          const lines = group.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
          const rawSrc = lines[0];
          const src = rawSrc.startsWith('http') ? rawSrc : `content/${slug}/${rawSrc}`;
          const caption = lines.slice(1).join(' ');
          return { src, caption };
        });
        sections.push({ type: 'gallery', layout: '4-col', cols });
        lastIndex = match.index + match[0].length;
        continue;
      }

      const isCaptionSide = layout === 'caption-left' || layout === 'caption-right';
      const rawLines = match[2].trim().split(/\r?\n/).map(l => l.trim()).filter(Boolean);

      let imageLines = rawLines;
      let caption    = '';
      if (isCaptionSide) {
        imageLines = rawLines.filter(l => /^(\*?)photos\//.test(l) || /^https?:\/\//.test(l));
        caption    = rawLines.filter(l => !/^(\*?)photos\//.test(l) && !/^https?:\/\//.test(l)).join('\n\n');
      }

      const images = imageLines.map(line => {
        const featured = line.startsWith('*');
        const rest     = featured ? line.slice(1) : line;
        const parts    = rest.trim().split(/\s+/);
        const src      = parts[0].startsWith('http') ? parts[0] : `content/${slug}/${parts[0]}`;
        const position = parts.length > 1 ? parts.slice(1).join(' ') : null;
        return { src, featured, position };
      });

      sections.push({ type: 'gallery', layout, images, caption });
      lastIndex = match.index + match[0].length;
    }

    const remaining = body.slice(lastIndex).trim();
    if (remaining) sections.push({ type: 'text', content: remaining });

    return sections;
  }

  // ─── Gallery builders ────────────────────────────────────────────────────────

  function buildCaptionSideGallery(section, loading) {
    const { images, layout, caption } = section;
    const img = images[0];
    const srcsetAttr = img.src.startsWith('http') ? '' : ` srcset="${webpSrcset(img.src)}" sizes="(max-width: 600px) 100vw, 50vw"`;
    const isLeft = layout === 'caption-left';
    const gridStyle = `display:grid;grid-template-columns:${isLeft ? '1fr 3fr' : '3fr 1fr'};column-gap:32px;max-width:860px;margin:0 auto 64px;padding:0 32px;align-items:start;`;
    const photoStyle = isLeft ? 'grid-column:2;grid-row:1;' : '';
    const textStyle  = isLeft ? 'grid-column:1;grid-row:1;' : '';
    const imgEl = `<img class="gallery-img" src="${img.src}"${srcsetAttr} alt="" loading="${loading}" draggable="false" style="width:100%;height:auto;display:block;">`;
    const captionEl = caption
      ? `<div class="caption-side-text" style="${textStyle}">${caption.split(/\n\n+/).map(p => `<p>${p.trim()}</p>`).join('')}</div>`
      : '';
    return `<div class="inline-gallery inline-gallery--${layout}" style="${gridStyle}"><div class="caption-side-photo" style="${photoStyle}">${imgEl}</div>${captionEl}</div>`;
  }

  function build4ColGallery(section, loading) {
    const { cols } = section;
    const columnsHtml = cols.map(({ src, caption }, i) => {
      const imgLoading = i === 0 ? loading : 'lazy';
      const hdSrc = src.startsWith('http') ? src : src.replace(/\.[^.]+$/, '') + '-2400.webp';
      const srcsetAttr = src.startsWith('http') ? '' : ` srcset="${webpSrcset(src)}" sizes="(max-width: 600px) 46vw, (max-width: 900px) 25vw, 20vw"`;
      const imgHtml = `<img class="gallery-img fourcol-img" src="${src}"${srcsetAttr} data-hd-src="${hdSrc}" alt="" loading="${imgLoading}" draggable="false">`;
      const captionHtml = caption ? `<p class="fourcol-caption">${caption}</p>` : '';
      return `<div class="fourcol-col">${imgHtml}${captionHtml}</div>`;
    }).join('\n      ');
    return `<div class="inline-gallery inline-gallery--4-col">\n      ${columnsHtml}\n    </div>`;
  }

  function buildInlineGallery(section, loading) {
    if (section.layout === '4-col') return build4ColGallery(section, loading);

    if (section.layout === 'caption-left' || section.layout === 'caption-right') {
      return buildCaptionSideGallery(section, loading);
    }

    const { images, caption } = section;

    if (images.length === 1) {
      const { src, position } = images[0];
      const hdSrc = src.startsWith('http') ? src : src.replace(/\.[^.]+$/, '') + '-2400.webp';
      const srcsetAttr = src.startsWith('http') ? '' : ` srcset="${webpSrcset(src)}" sizes="(max-width: 600px) 90vw, 70vw"`;
      const posStyle = position ? ` style="object-position:${position}"` : '';
      return `
    <div class="inline-gallery">
      <img class="gallery-img" src="${src}"${srcsetAttr} data-hd-src="${hdSrc}" alt="" loading="${loading}" draggable="false"${posStyle}>
    </div>`;
    }

    const { layout } = section;
    if (layout === 'lookbook' || layout === 'lookbook-alt') {
      return buildLookbookGallery(images, loading, layout);
    }
    if (layout && layout.startsWith('lookbook-v2')) {
      const rightCount = parseInt(layout.replace('lookbook-v2', ''), 10) || 0;
      return buildLookbookV2Gallery(images, loading, rightCount);
    }

    const carouselImgs = images.map(({ src, position }, i) => {
      const imgLoading = i === 0 ? loading : 'lazy';
      const hdSrc = src.startsWith('http') ? src : src.replace(/\.[^.]+$/, '') + '-2400.webp';
      const srcsetAttr = src.startsWith('http') ? '' : ` srcset="${webpSrcset(src)}" sizes="(max-width: 600px) 86vw, (max-width: 900px) 70vw, 46vw"`;
      const posStyle = position ? ` style="object-position:${position}"` : '';
      return `<img class="carousel-img" src="${src}"${srcsetAttr} data-hd-src="${hdSrc}" alt="" loading="${imgLoading}" draggable="false"${posStyle}>`;
    }).join('\n        ');

    const captionHtml = caption
      ? `\n    <div class="post-body">${caption.split(/\n\n+/).map(p => `<p>${p.trim()}</p>`).join('')}</div>`
      : '';

    return `
    <div class="carousel-wrapper">
      <div class="photo-carousel" role="region" aria-label="Post photos, scroll horizontally">
        ${carouselImgs}
      </div>
      <div class="swipe-hint" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg></div>
    </div>${captionHtml}`;
  }

  function buildLookbookGallery(images, loading, layout) {
    const featIdx  = images.findIndex(img => img.featured);
    const featured = images[featIdx >= 0 ? featIdx : Math.floor(images.length / 2)];
    const thumbs   = images.filter(img => img !== featured);

    const featSrcset = featured.src.startsWith('http') ? '' : ` srcset="${webpSrcset(featured.src)}" sizes="(max-width: 600px) 100vw, (max-width: 900px) 80vw, 60vw"`;
    const featured_html = `<img class="gallery-img lb-featured" src="${featured.src}"${featSrcset} alt="" loading="${loading}" draggable="false">`;

    const thumbs_html = thumbs.map(({ src, position }) => {
      const srcsetAttr = src.startsWith('http') ? '' : ` srcset="${webpSrcset(src)}" sizes="(max-width: 600px) 100vw, (max-width: 900px) 80vw, 60vw"`;
      const posStyle   = position ? ` style="object-position: ${position}"` : '';
      return `<img class="gallery-img" src="${src}"${srcsetAttr} alt="" loading="lazy" draggable="false"${posStyle}>`;
    }).join('');

    return `<div class="inline-gallery inline-gallery--${layout}">${featured_html}<div class="lb-thumbs">${thumbs_html}</div></div>`;
  }

  function buildLookbookV2Gallery(images, loading, rightCount) {
    const featIdx  = images.findIndex(img => img.featured);
    const featured = images[featIdx >= 0 ? featIdx : 0];
    const thumbs   = images.filter(img => img !== featured);

    const N           = rightCount > 0 ? rightCount : thumbs.length;
    const rightPhotos = thumbs.slice(0, N);
    const belowPhotos = thumbs.slice(N);

    const buildImgs = (photos) => photos.map(({ src, position }) => {
      const srcsetAttr = src.startsWith('http') ? '' : ` srcset="${webpSrcset(src)}" sizes="(max-width: 600px) 100vw, (max-width: 900px) 80vw, 60vw"`;
      const posStyle   = position ? ` style="object-position: ${position}"` : '';
      return `<img class="gallery-img" src="${src}"${srcsetAttr} alt="" loading="lazy" draggable="false"${posStyle}>`;
    }).join('');

    const featSrcset    = featured.src.startsWith('http') ? '' : ` srcset="${webpSrcset(featured.src)}" sizes="(max-width: 600px) 100vw, (max-width: 900px) 80vw, 60vw"`;
    const featPos       = featured.position ? ` style="object-position: ${featured.position}"` : '';
    const featured_html = `<img class="gallery-img lb-featured" src="${featured.src}"${featSrcset} alt="" loading="${loading}" draggable="false"${featPos}>`;

    const below_html = belowPhotos.length > 0
      ? `<div class="lbv2-below">${buildImgs(belowPhotos)}</div>`
      : '';

    const topClass = rightPhotos.length === 1 ? 'lbv2-top lbv2-top--single' : 'lbv2-top';
    return `<div class="inline-gallery inline-gallery--lookbook-v2"><div class="${topClass}">${featured_html}<div class="lbv2-right" data-count="${rightPhotos.length}">${buildImgs(rightPhotos)}</div></div>${below_html}</div>`;
  }

  // ─── srcset builder ─────────────────────────────────────────────────────────

  function webpSrcset(src) {
    const base = src.replace(/\.[^.]+$/, '');
    return `${base}-800.webp 800w, ${base}-1600.webp 1600w, ${base}-2400.webp 2400w`;
  }

  // ─── HTML builder ────────────────────────────────────────────────────────────

  function buildArticleHTML(data, id, slug) {
    const bodyContent = data.bodySections.map((section, si) => {
      if (section.type === 'gallery') {
        const loading = si === 0 ? 'eager' : 'lazy';
        return buildInlineGallery(section, loading);
      }
      const html = section.content
        .split(/\n\n+/)
        .map(p => p.trim())
        .filter(Boolean)
        .map(p => p.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'))
        .map(p => `<p>${p}</p>`)
        .join('');
      return `<div class="post-body">${html}</div>`;
    }).join('');

    const carouselHtml = data.photos.length > 0 ? `
    <div class="carousel-wrapper">
      <div class="photo-carousel" role="region" aria-label="Post photos, scroll horizontally">
        ${data.photos.map((photo, i) => {
          const loading = i < 2 ? 'eager' : 'lazy';
          const hdSrc = photo.src.replace(/\.[^.]+$/, '') + '-2400.webp';
          return `<img class="carousel-img" src="${photo.src}" srcset="${webpSrcset(photo.src)}" sizes="(max-width: 600px) 86vw, (max-width: 900px) 70vw, 46vw" data-hd-src="${hdSrc}" alt="${data.title}" loading="${loading}" draggable="false"${photo.style}>`;
        }).join('\n        ')}
      </div>
      <div class="swipe-hint" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg></div>
    </div>` : '';

    return `
  <article class="post" id="${id}" data-slug="${slug}">
    <p class="post-meta">${data.category} • ${data.date}</p>
    <h1 class="post-title">${data.title}</h1>
    ${bodyContent}
    ${carouselHtml}
  </article>`;
  }

  // ─── Loader ──────────────────────────────────────────────────────────────────

  async function loadArticle() {
    const main = document.querySelector('#article-main');
    if (!main) return;

    const params = new URLSearchParams(window.location.search);
    const slug   = params.get('slug');

    if (!slug) {
      window.location.href = 'stories.html';
      return;
    }

    try {
      const raw      = await fetch('content/posts.json', { cache: 'no-cache' }).then(r => r.json());
      const post     = raw.find(p => p.slug === slug);

      if (!post) {
        main.innerHTML = '<p style="text-align:center;padding:80px 24px;color:#aaa;font-size:0.9rem">Article not found.</p>';
        return;
      }

      const text = await fetch(`content/${slug}/article.md`, { cache: 'no-cache' }).then(r => r.text());
      const data = parseArticle(text, slug);

      // Update page title and OG tags dynamically
      document.title = `${data.title.replace(/<[^>]+>/g, '')} — adrianpirvan.com`;

      main.innerHTML = buildArticleHTML(data, post.id, slug);

      // Signal carousel.js and justified.js to initialise
      document.dispatchEvent(new CustomEvent('posts:loaded'));

    } catch (err) {
      console.error('Article failed to load:', err);
      main.innerHTML = `
        <p style="text-align:center;padding:80px 24px;color:#aaa;font-size:0.9rem">
          Article could not be loaded.<br>
          Please serve this site from a local server:<br><br>
          <code style="background:#f5f5f5;padding:4px 10px;border-radius:4px">python3 -m http.server 8000</code>
        </p>`;
    }
  }

  document.addEventListener('DOMContentLoaded', loadArticle);

})();
