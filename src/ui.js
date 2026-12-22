/**
 * ui.js — Renders beautifully styled news articles in the terminal.
 *
 * Uses chalk for colours, boxen for bordered cards, and date-fns for
 * human-readable relative timestamps.
 */

import chalk from 'chalk';
import boxen from 'boxen';
import { formatDistanceToNow } from 'date-fns';

// ─── Colour palette ─────────────────────────────────────────────────────────

const colours = {
  accent: chalk.hex('#4285F4'),        // Google blue
  accentBold: chalk.hex('#4285F4').bold,
  headline: chalk.white.bold,
  source: chalk.hex('#FBBC04').bold,   // Google yellow
  time: chalk.hex('#9AA0A6'),          // muted grey
  link: chalk.hex('#8AB4F8').underline,
  dim: chalk.dim,
  success: chalk.hex('#34A853'),       // Google green
  error: chalk.hex('#EA4335').bold,    // Google red
  index: chalk.hex('#E8EAED').bgHex('#3C4043').bold,
  snippet: chalk.hex('#BDC1C6'),
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Format a Date as a relative string like "3 hours ago".
 */
function relativeTime(date) {
  try {
    return formatDistanceToNow(date, { addSuffix: true });
  } catch {
    return '';
  }
}

/**
 * Build an OSC-8 terminal hyperlink (works in modern terminals).
 * Falls back to plain text in unsupported terminals.
 */
function terminalLink(text, url) {
  return `\x1b]8;;${url}\x07${text}\x1b]8;;\x07`;
}

/**
 * Truncate a string to maxLen characters, appending "…" if necessary.
 */
function truncate(str, maxLen = 120) {
  if (!str || str.length <= maxLen) return str || '';
  return str.slice(0, maxLen - 1) + '…';
}

// ─── Public API ──────────────────────────────────────────────────────────────

/**
 * Print a styled header banner for a section.
 */
export function renderHeader(title, subtitle = '') {
  const inner = [
    '',
    colours.accentBold(`  📰  ${title}`),
    subtitle ? colours.dim(`      ${subtitle}`) : '',
    '',
  ]
    .filter(Boolean)
    .join('\n');

  console.log(
    boxen(inner, {
      padding: { top: 0, bottom: 0, left: 1, right: 1 },
      margin: { top: 1, bottom: 0, left: 0, right: 0 },
      borderStyle: 'double',
      borderColor: '#4285F4',
      dimBorder: false,
    }),
  );
}

/**
 * Render a list of article objects to the terminal.
 */
export function renderArticles(articles) {
  if (!articles || articles.length === 0) {
    console.log(colours.dim('\n  No articles found.\n'));
    return;
  }

  articles.forEach((article, i) => {
    const idx = colours.index(` ${String(i + 1).padStart(2)} `);
    const title = colours.headline(truncate(article.title, 100));
    const source = colours.source(article.source);
    const time = colours.time(relativeTime(article.pubDate));
    const link = colours.link(terminalLink('Open article ↗', article.link));

    // Optional snippet (first 140 chars)
    const snippetLine = article.snippet
      ? colours.snippet(`  ${truncate(article.snippet, 140)}`)
      : '';

    const card = [
      `${idx}  ${title}`,
      `     ${source}  ·  ${time}`,
      snippetLine,
      `     ${link}`,
    ]
      .filter(Boolean)
      .join('\n');

    console.log(
      boxen(card, {
        padding: { top: 0, bottom: 0, left: 1, right: 1 },
        margin: { top: 0, bottom: 0, left: 1, right: 1 },
        borderStyle: 'round',
        borderColor: '#5F6368',
        dimBorder: true,
      }),
    );
  });
}

/**
 * Render articles as JSON to stdout (for piping / scripting).
 */
export function renderJSON(articles) {
  const output = articles.map((a) => ({
    title: a.title,
    source: a.source,
    pubDate: a.pubDate.toISOString(),
    link: a.link,
    snippet: a.snippet || '',
  }));
  console.log(JSON.stringify(output, null, 2));
}

/**
 * Print a styled error message.
 */
export function renderError(message) {
  console.log(
    boxen(colours.error(`  ✖  ${message}`), {
      padding: { top: 0, bottom: 0, left: 1, right: 1 },
      margin: { top: 1, bottom: 1, left: 0, right: 0 },
      borderStyle: 'round',
      borderColor: '#EA4335',
    }),
  );
}

/**
 * Print a styled success / info message.
 */
export function renderInfo(message) {
  console.log(colours.success(`\n  ✔  ${message}\n`));
}
