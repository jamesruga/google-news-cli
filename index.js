#!/usr/bin/env node

/**
 * index.js — Main library export and root entrypoint.
 *
 * Can be imported as a module or run directly:
 *   node index.js
 *   node .
 */

export { fetchTopNews, fetchTopicNews, searchNews, getTopicNames } from './src/newsFetcher.js';
export { renderHeader, renderArticles, renderJSON, renderError, renderInfo } from './src/ui.js';
export { startInteractive } from './src/interactive.js';

// If run directly via `node index.js` or `node .`, invoke the CLI
if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('index.js')) {
  import('./bin/cli.js');
}
