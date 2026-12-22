/**
 * newsFetcher.js — Fetches and parses Google News RSS feeds.
 *
 * Supports:
 *   • Top headlines
 *   • Category/topic feeds (WORLD, BUSINESS, TECHNOLOGY, etc.)
 *   • Keyword search
 */

import Parser from 'rss-parser';

const parser = new Parser({
  headers: {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    Accept: 'application/rss+xml, application/xml, text/xml, */*',
  },
  timeout: 10000,
  customFields: {
    item: [['source', 'source']],
  },
});

/** Canonical topic slugs accepted by Google News RSS. */
const TOPICS = {
  world: 'WORLD',
  business: 'BUSINESS',
  technology: 'TECHNOLOGY',
  entertainment: 'ENTERTAINMENT',
  sports: 'SPORTS',
  science: 'SCIENCE',
  health: 'HEALTH',
};

/**
 * Build the hl / gl / ceid query-string fragment.
 * Example: hl=en&gl=US&ceid=US:en
 */
function localeParams(lang = 'en', country = 'US') {
  const l = lang.toLowerCase();
  const c = country.toUpperCase();
  return `hl=${l}&gl=${c}&ceid=${c}:${l}`;
}

/**
 * Clean up the HTML that Google News sometimes wraps around the title.
 * Strips tags and decodes basic HTML entities.
 */
function cleanTitle(raw) {
  if (!raw) return '';
  return raw
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

/**
 * Extract a human-readable source name from the item.
 * Google News RSS items include a <source> element with the publisher name.
 */
function extractSource(item) {
  if (item.source && typeof item.source === 'object') {
    return item.source['_'] || item.source['$']?.text || item.source.name || 'Unknown';
  }
  if (typeof item.source === 'string') return item.source;

  // Fallback: try to pull source from the title (format: "Title - Source")
  const parts = (item.title || '').split(' - ');
  return parts.length > 1 ? parts[parts.length - 1].trim() : 'Google News';
}

/**
 * Normalise a single RSS item into a simple article object.
 */
function normaliseItem(item) {
  const rawTitle = cleanTitle(item.title || '');
  // Google News titles often end with " - SourceName"
  const titleParts = rawTitle.split(' - ');
  const source = extractSource(item);
  const title =
    titleParts.length > 1 && titleParts[titleParts.length - 1].trim() === source
      ? titleParts.slice(0, -1).join(' - ')
      : rawTitle;

  return {
    title,
    link: item.link || '',
    pubDate: item.pubDate ? new Date(item.pubDate) : new Date(),
    source,
    snippet: cleanTitle(item.contentSnippet || item.content || ''),
  };
}

// ─── Public API ──────────────────────────────────────────────────────────────

/**
 * Fetch top headlines.
 */
export async function fetchTopNews({ lang = 'en', country = 'US', limit = 10 } = {}) {
  const url = `https://news.google.com/rss?${localeParams(lang, country)}`;
  const feed = await parser.parseURL(url);
  return feed.items.slice(0, limit).map(normaliseItem);
}

/**
 * Fetch news for a specific topic / category.
 * @param {string} topic  One of: world, business, technology, entertainment, sports, science, health
 */
export async function fetchTopicNews(topic, { lang = 'en', country = 'US', limit = 10 } = {}) {
  const slug = TOPICS[topic.toLowerCase()];
  if (!slug) {
    throw new Error(
      `Unknown topic "${topic}". Valid topics: ${Object.keys(TOPICS).join(', ')}`,
    );
  }
  const url = `https://news.google.com/rss/headlines/section/topic/${slug}?${localeParams(lang, country)}`;
  const feed = await parser.parseURL(url);
  return feed.items.slice(0, limit).map(normaliseItem);
}

/**
 * Search Google News for a query string.
 */
export async function searchNews(query, { lang = 'en', country = 'US', limit = 10 } = {}) {
  const q = encodeURIComponent(query);
  const url = `https://news.google.com/rss/search?q=${q}&${localeParams(lang, country)}`;
  const feed = await parser.parseURL(url);
  return feed.items.slice(0, limit).map(normaliseItem);
}

/**
 * Return the list of valid topic names for display.
 */
export function getTopicNames() {
  return Object.keys(TOPICS);
}
