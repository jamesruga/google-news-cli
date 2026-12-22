#!/usr/bin/env node

/**
 * cli.js — Entry-point for the Google News CLI.
 *
 * Usage examples:
 *   gnews                        # Top headlines (default)
 *   gnews top                    # Top headlines
 *   gnews topic technology       # News by category
 *   gnews search "AI startups"   # Keyword search
 *   gnews -i                     # Interactive mode
 *   gnews --json -l 5            # JSON output, 5 articles
 */

import { Command } from 'commander';
import ora from 'ora';
import chalk from 'chalk';

import { fetchTopNews, fetchTopicNews, searchNews, getTopicNames } from '../src/newsFetcher.js';
import { renderHeader, renderArticles, renderJSON, renderError } from '../src/ui.js';
import { startInteractive } from '../src/interactive.js';

const program = new Command();

// ─── CLI metadata ───────────────────────────────────────────────────────────

program
  .name('gnews')
  .description(chalk.hex('#4285F4').bold('📰 Google News CLI') + chalk.dim(' — Fresh headlines right in your terminal'))
  .version('1.0.0');

// ─── Global options ─────────────────────────────────────────────────────────

program
  .option('-l, --limit <number>', 'Number of articles to display', '10')
  .option('-c, --country <code>', 'Country code (e.g. US, GB, IN)', 'US')
  .option('--lang <code>', 'Language code (e.g. en, es, fr)', 'en')
  .option('-j, --json', 'Output as JSON')
  .option('-i, --interactive', 'Enter interactive browsing mode');

// ─── Helpers ────────────────────────────────────────────────────────────────

function globalOpts() {
  const opts = program.opts();
  return {
    limit: parseInt(opts.limit, 10) || 10,
    country: opts.country || 'US',
    lang: opts.lang || 'en',
    json: !!opts.json,
    interactive: !!opts.interactive,
  };
}

async function fetchAndRender(label, fetchFn, opts) {
  const spinner = ora({ text: chalk.dim(`Fetching ${label}…`), spinner: 'dots' }).start();

  try {
    const articles = await fetchFn();
    spinner.stop();

    if (opts.json) {
      renderJSON(articles);
    } else {
      renderHeader(label, `${articles.length} article${articles.length !== 1 ? 's' : ''}`);
      renderArticles(articles);
    }
  } catch (err) {
    spinner.stop();
    renderError(`Failed to fetch news: ${err.message}`);
    process.exit(1);
  }
}

// ─── Commands ───────────────────────────────────────────────────────────────

/** Default action (no sub-command): show top headlines or launch interactive. */
program.action(async () => {
  const opts = globalOpts();

  if (opts.interactive) {
    await startInteractive(opts);
    return;
  }

  await fetchAndRender(
    'Top Headlines',
    () => fetchTopNews(opts),
    opts,
  );
});

/** `gnews top` — Top headlines. */
program
  .command('top')
  .description('Fetch top headlines')
  .action(async () => {
    const opts = globalOpts();
    await fetchAndRender('Top Headlines', () => fetchTopNews(opts), opts);
  });

/** `gnews topic <category>` — Category-specific news. */
program
  .command('topic <category>')
  .description(`Fetch news by topic (${getTopicNames().join(', ')})`)
  .action(async (category) => {
    const opts = globalOpts();
    const label = `${category.charAt(0).toUpperCase() + category.slice(1)} News`;
    await fetchAndRender(label, () => fetchTopicNews(category, opts), opts);
  });

/** `gnews search <query>` — Search Google News. */
program
  .command('search <query>')
  .description('Search Google News for a keyword or phrase')
  .action(async (query) => {
    const opts = globalOpts();
    const label = `Search: "${query}"`;
    await fetchAndRender(label, () => searchNews(query, opts), opts);
  });

// ─── Run ────────────────────────────────────────────────────────────────────

program.parse();
