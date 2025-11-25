# report-gen

Generate beautiful HTML reports from markdown. Designed for AI agents to create readable project analytics.

## Install

```bash
npm install
npm link
```

## Usage

```bash
# From file
report-gen input.md -o report.html

# From stdin
cat input.md | report-gen -o report.html

# To stdout
report-gen input.md --stdout
```

## Markdown Format

### Frontmatter

```yaml
---
title: Project Analytics
date: 2025-01-15
board_url: https://github.com/user/project/projects/1
stats:
  todo: 45
  in_progress: 6
  bugs: 12
  features: 33
  custom_stat: 10
---
```

### Cards

```markdown
::: card recommend "Block Title"
- #123 [Issue title](https://github.com/...)
- #124 [Another issue](https://github.com/...)

Free text explanation why this matters.
:::
```

**Card types:**
| Type | Use | Icon |
|------|-----|------|
| `recommend` | Priority blocks | ✦ green |
| `almost` / `almost-done` | Nearly complete | ◐ yellow |
| `quick` / `quickwin` | Quick wins | ⚡ cyan |
| `infra` | Infrastructure | ⚙ red |
| `warning` | Warnings | red border |
| `info` | Information | blue |

### Issues

Inside cards, format issues as:
```markdown
- #123 [Title](url)
```

They become clickable links with styled issue numbers.

### Regular Markdown

All standard markdown works:
- Headings (h2, h3)
- Lists
- Links
- Bold/italic
- Code blocks
- Blockquotes

## Example

```markdown
---
title: Sprint Review
date: 2025-01-15
stats:
  todo: 12
  done: 8
---

# Recommended

::: card recommend "Auth System"
- #10 [Login flow](https://github.com/x/y/issues/10)
- #11 [OAuth](https://github.com/x/y/issues/11)

Core functionality, high priority.
:::

# Quick Wins

::: card quick "Easy tasks"
- #15 [Fix typo](https://github.com/x/y/issues/15)
:::

## Notes

Regular markdown text with **formatting**.
```

## Output

Dark theme glassmorphism design:
- Gradient accents
- Glass-effect cards
- Responsive (mobile/desktop)
- Inter font
