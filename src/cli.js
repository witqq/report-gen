#!/usr/bin/env node

const { program } = require('commander');
const fs = require('fs');
const path = require('path');
const { generateReport } = require('./generator');

program
  .name('report-gen')
  .description('Generate beautiful HTML reports from markdown')
  .version('1.0.0')
  .argument('[input]', 'Input markdown file (or stdin)')
  .option('-o, --output <file>', 'Output HTML file (default: report.html)')
  .option('--stdout', 'Print to stdout instead of file')
  .action(async (input, options) => {
    try {
      let markdown;

      if (input) {
        markdown = fs.readFileSync(path.resolve(input), 'utf-8');
      } else {
        // Read from stdin
        markdown = fs.readFileSync(0, 'utf-8');
      }

      const html = generateReport(markdown);

      if (options.stdout) {
        console.log(html);
      } else {
        const outputFile = options.output || 'report.html';
        fs.writeFileSync(path.resolve(outputFile), html);
        console.log(`${outputFile}`);
      }
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('help-format')
  .description('Show markdown format reference')
  .action(() => {
    console.log(`
report-gen - Markdown Format Reference

FRONTMATTER (YAML)
──────────────────
---
title: Report Title
date: 2025-01-15
board_url: https://github.com/user/repo/projects/1
stats:
  todo: 45
  in_progress: 6
  bugs: 12
  features: 33
---

CARDS
─────
::: card TYPE "Title"
- #123 [Issue title](url)
- #124 [Another issue](url)

Free text description.
:::

Card types:
  recommend    Priority blocks (green ✦)
  almost       Nearly complete (yellow ◐)
  quick        Quick wins (cyan ⚡)
  infra        Infrastructure (red ⚙)
  warning      Warnings (red border)
  info         Information (blue)

ISSUES
──────
Inside cards: - #123 [Title](url)

MARKDOWN
────────
Standard markdown: headings, lists, links, bold, code, blockquotes

Full docs: https://github.com/user/report-gen
`);
  });

program.parse();
