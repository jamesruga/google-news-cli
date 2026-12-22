/**
 * interactive.js — Interactive prompt-driven news browser.
 *
 * Uses @inquirer/prompts for a rich terminal menu experience.
 * Users can pick a topic, search, view articles, and open them in a browser.
 */

import { select, input, confirm } from '@inquirer/prompts';
import open from 'open';
import ora from 'ora';
import chalk from 'chalk';

import { fetchTopNews, fetchTopicNews, searchNews, getTopicNames } from './newsFetcher.js';
import { renderHeader, renderArticles, renderInfo, renderError } from './ui.js';

const accent = chalk.hex('#4285F4');
const dim = chalk.dim;

/**
 * The main interactive loop.
 * @param {{ lang: string, country: string, limit: number }} opts
 */
export async function startInteractive(opts) {
  renderHeader('Google News — Interactive Mode', 'Browse, search, and read news from your terminal');

  let running = true;

  while (running) {
    const action = await select({
      message: accent('What would you like to do?'),
      choices: [
        { name: '🔥  Top Headlines', value: 'top' },
        { name: '📂  Browse by Topic', value: 'topic' },
        { name: '🔍  Search News', value: 'search' },
        { name: '🚪  Exit', value: 'exit' },
      ],
    });

    switch (action) {
      case 'top':
        await handleFetch(() => fetchTopNews(opts), 'Top Headlines', opts);
        break;

      case 'topic':
        await handleTopic(opts);
        break;

      case 'search':
        await handleSearch(opts);
        break;

      case 'exit':
        running = false;
        renderInfo('Thanks for reading! Goodbye 👋');
        break;
    }
  }
}

// ─── Internal handlers ──────────────────────────────────────────────────────

async function handleTopic(opts) {
  const topicNames = getTopicNames();

  const topic = await select({
    message: accent('Choose a topic:'),
    choices: [
      ...topicNames.map((t) => ({
        name: `${topicEmoji(t)}  ${t.charAt(0).toUpperCase() + t.slice(1)}`,
        value: t,
      })),
      { name: '↩  Back', value: '__back' },
    ],
  });

  if (topic === '__back') return;

  await handleFetch(
    () => fetchTopicNews(topic, opts),
    `${topic.charAt(0).toUpperCase() + topic.slice(1)} News`,
    opts,
  );
}

async function handleSearch(opts) {
  const query = await input({
    message: accent('Enter search keywords:'),
    validate: (v) => (v.trim().length > 0 ? true : 'Please enter at least one keyword'),
  });

  await handleFetch(
    () => searchNews(query.trim(), opts),
    `Search: "${query.trim()}"`,
    opts,
  );
}

/**
 * Generic fetch → render → pick article flow.
 */
async function handleFetch(fetchFn, label, opts) {
  const spinner = ora({ text: chalk.dim(`Fetching ${label}…`), spinner: 'dots' }).start();

  try {
    const articles = await fetchFn();
    spinner.stop();
    renderHeader(label, `${articles.length} article${articles.length !== 1 ? 's' : ''} found`);
    renderArticles(articles);

    // Offer to open an article
    if (articles.length > 0) {
      await offerOpenArticle(articles);
    }
  } catch (err) {
    spinner.stop();
    renderError(`Failed to fetch news: ${err.message}`);
  }
}

/**
 * Let the user pick an article to open in their browser.
 */
async function offerOpenArticle(articles) {
  const shouldOpen = await confirm({
    message: dim('Open an article in your browser?'),
    default: false,
  });

  if (!shouldOpen) return;

  const choice = await select({
    message: accent('Select an article:'),
    choices: [
      ...articles.map((a, i) => ({
        name: `${String(i + 1).padStart(2)}. ${truncate(a.title, 70)}  ${dim(`(${a.source})`)}`,
        value: a.link,
      })),
      { name: '↩  Cancel', value: '__cancel' },
    ],
  });

  if (choice === '__cancel') return;

  renderInfo('Opening in browser…');
  await open(choice);
}

// ─── Tiny helpers ───────────────────────────────────────────────────────────

function topicEmoji(topic) {
  const map = {
    world: '🌍',
    business: '💼',
    technology: '💻',
    entertainment: '🎬',
    sports: '⚽',
    science: '🔬',
    health: '🏥',
  };
  return map[topic] || '📰';
}

function truncate(str, max = 70) {
  if (!str || str.length <= max) return str || '';
  return str.slice(0, max - 1) + '…';
}
