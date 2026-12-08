import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

test('the anonymous public view exposes no run, proposal, validation or review controls', async () => {
  const vite = await createServer({
    configFile: false,
    appType: 'custom',
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  });
  try {
    const { PublicDemoPage } = await vite.ssrLoadModule('/src/pages/PublicDemoPage.tsx');
    const html = renderToStaticMarkup(React.createElement(PublicDemoPage));
    assert.match(html, /Public · View only/);
    assert.match(html, /Only approved operators can start a run/);
    assert.match(html, /Loading public sample results/);
    assert.doesNotMatch(html, /<button[^>]*>[^<]*(?:Scan|Generate|Validate|Review|Run)/i);
  } finally {
    await vite.close();
  }
});
