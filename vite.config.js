import { defineConfig } from 'vite';
import { templates } from './src/scripts/templates.js';

// Remplace chaque jeton {{ nom }} d'index.html par le gabarit correspondant (src/scripts/templates.js).
// Les contenus sont ainsi présents dans le HTML livré : lisibles sans JavaScript et par les moteurs.
// Un jeton inconnu fait échouer le build plutôt que de laisser un trou sur la page.
function renderDataTemplates() {
  return {
    name: 'turbo:render-data-templates',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html.replace(/\{\{\s*(\w+)\s*\}\}/g, (token, name) => {
          const template = templates[name];
          if (!template) throw new Error(`Gabarit inconnu dans index.html : ${token}`);
          return template();
        });
      },
    },
  };
}

// Intègre la feuille CSS (≈ 8 Ko gzip) dans le HTML : une requête bloquante de moins avant le premier affichage.
// Site d'une seule page : on ne perd pas de cache partagé entre pages.
function inlineCss() {
  return {
    name: 'turbo:inline-css',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const html = Object.values(bundle).find((file) => file.fileName === 'index.html');
      if (!html) return;
      for (const [fileName, file] of Object.entries(bundle)) {
        if (!fileName.endsWith('.css')) continue;
        const link = new RegExp(`<link rel="stylesheet"[^>]*href="/${fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>`);
        if (!link.test(html.source)) continue;
        html.source = html.source.replace(link, () => `<style>${file.source}</style>`);
        delete bundle[fileName];
      }
    },
  };
}

export default defineConfig({
  plugins: [renderDataTemplates(), inlineCss()],
  build: {
    target: 'es2020',
    cssMinify: true,
  },
});
