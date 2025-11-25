const matter = require('gray-matter');
const { marked } = require('marked');

function generateReport(markdown) {
  const { data: frontmatter, content } = matter(markdown);

  // Process custom card blocks ::: card type "title" ... :::
  const processedContent = processCards(content);

  // Convert markdown to HTML
  const bodyHtml = marked.parse(processedContent);

  // Generate stats section if present
  const statsHtml = frontmatter.stats ? generateStats(frontmatter.stats) : '';

  // Build full HTML
  return buildHtml({
    title: frontmatter.title || 'Report',
    date: frontmatter.date || new Date().toISOString().split('T')[0],
    boardUrl: frontmatter.board_url || '',
    stats: statsHtml,
    body: bodyHtml
  });
}

function processCards(content) {
  // Match ::: card type "title" ... :::
  const cardRegex = /^::: card (\w+)(?: "([^"]*)")?\s*\n([\s\S]*?)^:::/gm;

  return content.replace(cardRegex, (match, type, title, inner) => {
    const cardClass = getCardClass(type);
    const titleHtml = title ? `<div class="card-title">${title}</div>` : '';

    // Process issues in card: - #123 [Title](url)
    const processedInner = processIssues(inner);

    return `<div class="card ${cardClass}">${titleHtml}${marked.parse(processedInner)}</div>`;
  });
}

function processIssues(content) {
  // Convert - #123 [Title](url) to styled issue links
  const issueRegex = /^- #(\d+) \[([^\]]+)\]\(([^)]+)\)/gm;

  return content.replace(issueRegex, (match, num, title, url) => {
    return `<div class="issue"><span class="issue-num">#${num}</span> <a href="${url}">${title}</a></div>`;
  });
}

function getCardClass(type) {
  const classes = {
    'recommend': 'card-recommend',
    'almost': 'card-almost',
    'almost-done': 'card-almost',
    'quick': 'card-quick',
    'quickwin': 'card-quick',
    'infra': 'card-infra',
    'warning': 'card-warning',
    'info': 'card-info'
  };
  return classes[type] || '';
}

function generateStats(stats) {
  const items = [];

  if (stats.todo !== undefined) {
    items.push(`<div class="stat"><div class="stat-value">${stats.todo}</div><div class="stat-label">Todo</div></div>`);
  }
  if (stats.in_progress !== undefined) {
    items.push(`<div class="stat"><div class="stat-value">${stats.in_progress}</div><div class="stat-label">In Progress</div></div>`);
  }
  if (stats.bugs !== undefined) {
    items.push(`<div class="stat"><div class="stat-value">${stats.bugs}</div><div class="stat-label">Bugs</div></div>`);
  }
  if (stats.features !== undefined) {
    items.push(`<div class="stat"><div class="stat-value">${stats.features}</div><div class="stat-label">Features</div></div>`);
  }

  // Custom stats
  for (const [key, value] of Object.entries(stats)) {
    if (!['todo', 'in_progress', 'bugs', 'features'].includes(key)) {
      items.push(`<div class="stat"><div class="stat-value">${value}</div><div class="stat-label">${key}</div></div>`);
    }
  }

  return `<div class="stats">${items.join('')}</div>`;
}

function buildHtml({ title, date, boardUrl, stats, body }) {
  const boardLink = boardUrl ? `<a class="board-link" href="${boardUrl}">Project Board ↗</a>` : '';
  const separator = boardUrl ? ' • ' : '';

  return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    :root {
      --bg-primary: #0a0a0f;
      --bg-secondary: #12121a;
      --bg-glass: rgba(255, 255, 255, 0.03);
      --border-glass: rgba(255, 255, 255, 0.08);
      --text-primary: #f0f0f5;
      --text-secondary: #8888a0;
      --text-muted: #55556a;
      --accent-blue: #3b82f6;
      --accent-cyan: #06b6d4;
      --accent-green: #10b981;
      --accent-yellow: #f59e0b;
      --accent-red: #ef4444;
      --accent-purple: #8b5cf6;
      --gradient-primary: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
      --gradient-green: linear-gradient(135deg, #10b981 0%, #06b6d4 100%);
      --gradient-yellow: linear-gradient(135deg, #f59e0b 0%, #ef4444 100%);
      --shadow-glow: 0 0 60px rgba(59, 130, 246, 0.15);
    }

    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      background: var(--bg-primary);
      color: var(--text-primary);
      line-height: 1.6;
      min-height: 100vh;
      padding: 24px;
    }

    .container {
      max-width: 880px;
      margin: 0 auto;
    }

    /* Header */
    .header {
      margin-bottom: 32px;
      padding-bottom: 24px;
      border-bottom: 1px solid var(--border-glass);
    }

    .header h1 {
      font-size: 2rem;
      font-weight: 700;
      background: var(--gradient-primary);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      margin-bottom: 8px;
    }

    .header-meta {
      color: var(--text-secondary);
      font-size: 0.875rem;
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .board-link {
      color: var(--accent-cyan);
      text-decoration: none;
      transition: color 0.2s;
    }
    .board-link:hover { color: var(--accent-blue); }

    /* Stats Grid */
    .stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
      gap: 16px;
      margin-bottom: 40px;
    }

    .stat {
      background: var(--bg-glass);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border: 1px solid var(--border-glass);
      border-radius: 16px;
      padding: 20px;
      text-align: center;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .stat:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-glow);
    }

    .stat-value {
      font-size: 2.5rem;
      font-weight: 700;
      background: var(--gradient-primary);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      line-height: 1.2;
    }
    .stat-label {
      font-size: 0.75rem;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-top: 4px;
    }

    /* Cards */
    .card {
      background: var(--bg-glass);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border: 1px solid var(--border-glass);
      border-radius: 16px;
      padding: 20px 24px;
      margin: 16px 0;
      position: relative;
      overflow: hidden;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .card:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-glow);
    }

    .card::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: 3px;
      background: var(--border-glass);
      border-radius: 3px 0 0 3px;
    }

    .card-title {
      font-weight: 600;
      font-size: 1.1rem;
      color: var(--text-primary);
      margin-bottom: 12px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .card-recommend::before { background: var(--gradient-green); }
    .card-recommend .card-title::before { content: '✦'; color: var(--accent-green); }

    .card-almost::before { background: var(--gradient-yellow); }
    .card-almost .card-title::before { content: '◐'; color: var(--accent-yellow); }

    .card-quick::before { background: var(--accent-cyan); }
    .card-quick .card-title::before { content: '⚡'; }

    .card-infra::before { background: var(--accent-red); }
    .card-infra .card-title::before { content: '⚙'; color: var(--accent-red); }

    .card-warning::before { background: var(--accent-red); }
    .card-warning { border-color: rgba(239, 68, 68, 0.2); }

    .card-info::before { background: var(--accent-blue); }

    /* Issues */
    .issue {
      padding: 8px 0;
      display: flex;
      align-items: baseline;
      gap: 10px;
      border-bottom: 1px solid var(--border-glass);
    }
    .issue:last-child { border-bottom: none; }

    .issue-num {
      font-family: 'SF Mono', Monaco, monospace;
      font-size: 0.8rem;
      color: var(--text-muted);
      min-width: 45px;
    }

    .issue a {
      color: var(--text-primary);
      text-decoration: none;
      transition: color 0.2s;
    }
    .issue a:hover { color: var(--accent-cyan); }

    /* Typography */
    h2 {
      font-size: 1.25rem;
      font-weight: 600;
      color: var(--text-primary);
      margin: 48px 0 16px;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    h2::before {
      content: '';
      display: block;
      width: 4px;
      height: 20px;
      background: var(--gradient-primary);
      border-radius: 2px;
    }

    h3 {
      font-size: 1rem;
      font-weight: 600;
      color: var(--accent-green);
      margin: 24px 0 8px;
    }

    p { margin: 12px 0; color: var(--text-secondary); }

    ul, ol { margin: 12px 0; padding-left: 20px; color: var(--text-secondary); }
    li { margin: 6px 0; }

    a { color: var(--accent-cyan); text-decoration: none; }
    a:hover { text-decoration: underline; }

    strong { color: var(--text-primary); font-weight: 600; }

    code {
      font-family: 'SF Mono', Monaco, monospace;
      background: var(--bg-secondary);
      padding: 2px 8px;
      border-radius: 6px;
      font-size: 0.875rem;
      color: var(--accent-cyan);
    }

    pre {
      background: var(--bg-secondary);
      padding: 16px 20px;
      border-radius: 12px;
      overflow-x: auto;
      border: 1px solid var(--border-glass);
    }
    pre code { background: none; padding: 0; }

    blockquote {
      border-left: 3px solid var(--accent-purple);
      padding-left: 16px;
      margin: 16px 0;
      color: var(--text-muted);
      font-style: italic;
    }

    hr {
      border: none;
      height: 1px;
      background: var(--border-glass);
      margin: 32px 0;
    }

    /* Responsive */
    @media (max-width: 640px) {
      body { padding: 16px; }
      .header h1 { font-size: 1.5rem; }
      .stat { padding: 16px; }
      .stat-value { font-size: 2rem; }
      .card { padding: 16px; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${title}</h1>
      <div class="header-meta">
        <span>${date}</span>
        ${separator}${boardLink}
      </div>
    </div>
    ${stats}
    <div class="content">
      ${body}
    </div>
  </div>
</body>
</html>`;
}

module.exports = { generateReport };
