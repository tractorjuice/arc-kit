// Draws the Mermaid diagrams on the static guide and article pages
// (docs/guide/*.html and docs/share/*.html, written by
// scripts/generate-site-pages.py). Each diagram is a <pre class="mermaid">
// holding its source, so a reader without JavaScript, or a search engine,
// still gets the code. The page loads a pinned Mermaid before this script,
// and only when it has a diagram. A theme change redraws the diagrams.
(function () {
    if (!window.mermaid) return;
    var root = document.documentElement;
    var blocks = Array.prototype.slice.call(document.querySelectorAll('pre.mermaid'));
    var sources = blocks.map(function (block) { return block.textContent; });
    var drawn = null;

    function draw() {
        var theme = root.classList.contains('dark-mode') ? 'dark' : 'default';
        if (theme === drawn) return;
        drawn = theme;
        blocks.forEach(function (block, i) {
            block.removeAttribute('data-processed');
            block.textContent = sources[i];
        });
        // Mermaid 12 lays out, colours and sizes diagrams differently by
        // default; these settings keep the earlier look. A mindmap needs its
        // own layout: the global one spreads it into one very wide row.
        mermaid.initialize({
            startOnLoad: false,
            layout: 'dagre',
            look: 'classic',
            theme: theme,
            flowchart: { wrappingWidth: 200, minNodeWidth: 0 },
            state: { wrappingWidth: 200, minNodeWidth: 0 },
            mindmap: { layout: 'cose-bilkent' }
        });
        mermaid.run({ nodes: blocks }).catch(function (err) { console.warn('Mermaid:', err); });
    }

    draw();
    new MutationObserver(draw).observe(root, { attributes: true, attributeFilter: ['class'] });
})();
