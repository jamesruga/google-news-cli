# 📰 Google News CLI (`gnews`)

A beautiful, feature-rich command-line application to fetch the latest news from Google — right in your terminal.

![Node.js](https://img.shields.io/badge/Node.js-24+-339933?logo=node.js&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-blue)

---

## ✨ Features

- 🔥 **Top Headlines** — Latest breaking news at a glance
- 📂 **Browse by Topic** — World, Business, Technology, Entertainment, Sports, Science, Health
- 🔍 **Search** — Find articles on any keyword or phrase
- 🎨 **Beautiful Terminal UI** — Styled cards, colour-coded badges, relative timestamps
- 🔗 **Clickable Links** — Terminal hyperlinks (VS Code, Windows Terminal, iTerm2)
- 🖥️ **Interactive Mode** — Browse, pick, and open articles in your browser
- 📄 **JSON Output** — Pipe-friendly structured output for scripting
- 🌍 **Multi-locale** — Set country and language codes

---

## 🚀 Quick Start

### Install dependencies

```bash
npm install
```

### Run

```bash
# Top headlines (default)
node bin/cli.js

# Or use npm script
npm start
```

---

## 📖 Usage

```
gnews [command] [options]

Commands:
  top                    Fetch top headlines
  topic <category>       Fetch news by topic
  search <query>         Search Google News

Options:
  -l, --limit <number>   Number of articles (default: 10)
  -c, --country <code>   Country code — US, GB, IN, CA, AU, DE (default: US)
      --lang <code>      Language code — en, es, fr, de, hi (default: en)
  -j, --json             Output as JSON
  -i, --interactive      Launch interactive browsing mode
  -V, --version          Show version
  -h, --help             Display help
```

### Examples

```bash
# Top 5 headlines
node bin/cli.js top -l 5

# Technology news from the UK
node bin/cli.js topic technology -c GB

# Search for "artificial intelligence"
node bin/cli.js search "artificial intelligence"

# Interactive mode
node bin/cli.js -i

# JSON output for scripting
node bin/cli.js top --json | jq '.[0].title'

# Indian news in Hindi
node bin/cli.js -c IN --lang hi
```

### Available Topics

| Topic           | Command                        |
| --------------- | ------------------------------ |
| 🌍 World        | `node bin/cli.js topic world`         |
| 💼 Business     | `node bin/cli.js topic business`      |
| 💻 Technology   | `node bin/cli.js topic technology`    |
| 🎬 Entertainment| `node bin/cli.js topic entertainment` |
| ⚽ Sports       | `node bin/cli.js topic sports`        |
| 🔬 Science      | `node bin/cli.js topic science`       |
| 🏥 Health       | `node bin/cli.js topic health`        |

---

## 🔧 Global Install (optional)

To use `gnews` as a global command anywhere in your terminal:

```bash
npm link
```

Then simply run:

```bash
gnews
gnews topic technology
gnews search "SpaceX"
gnews -i
```

---

## 📦 Tech Stack

| Package              | Purpose                         |
| -------------------- | ------------------------------- |
| `commander`          | CLI argument parsing            |
| `rss-parser`         | Google News RSS feed parsing    |
| `chalk`              | Terminal colour styling         |
| `boxen`              | Bordered card boxes             |
| `ora`                | Loading spinners                |
| `date-fns`           | Relative time formatting        |
| `@inquirer/prompts`  | Interactive terminal prompts    |
| `open`               | Open URLs in default browser    |

---

## 📄 License

MIT
