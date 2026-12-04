// Rehype plugin applied to all Markdown content:
// 1. External links (http/https) always open in a new window.
// 2. Root-relative links and images ("/images/...", "/news/...") get the
//    site's base path, so content works both on GitHub Pages
//    (/clariah-website/) and on a custom domain (/).

function visit(node, fn) {
  fn(node);
  if (node.children) node.children.forEach((c) => visit(c, fn));
}

export function rehypeLinks(options = {}) {
  const base = (options.base || '/').replace(/\/$/, '');
  const withBase = (url) =>
    url.startsWith('/') && !url.startsWith('//') && base && !url.startsWith(base + '/') ? base + url : url;

  return (tree) => {
    visit(tree, (node) => {
      if (node.type !== 'element') return;
      const p = node.properties || {};
      if (node.tagName === 'a' && typeof p.href === 'string') {
        if (/^https?:\/\//i.test(p.href)) {
          p.target = '_blank';
          p.rel = ['noopener', 'noreferrer'];
        } else {
          p.href = withBase(p.href);
        }
      }
      if (node.tagName === 'img' && typeof p.src === 'string') {
        p.src = withBase(p.src);
        if (!p.loading) p.loading = 'lazy';
      }
    });
  };
}
