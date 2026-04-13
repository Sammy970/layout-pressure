# Layout Pressure

<p align="center">
  <img src="./assets/icon.png" alt="Layout Pressure icon" width="96" height="96" />
</p>

<p align="center">
  <strong>Stress-test your UI with ugly, real-world content.</strong><br />
  A Chrome extension for frontend developers and designers to pressure-test layouts with long names, verbose labels, emails, URLs, prices, missing content, and more.
</p>

<p align="center">
  <a href="https://github.com/Sammy970/layout-pressure/releases/latest">
    <img src="https://img.shields.io/github/v/release/Sammy970/layout-pressure?style=for-the-badge&label=Download&color=6e40c9" alt="Latest release " />
  </a>
  <a href="https://github.com/Sammy970/layout-pressure/releases/latest">
    <img src="https://img.shields.io/badge/Download-Latest%20Release-2ea44f?style=for-the-badge" alt="Download latest release" />
  </a>
  <img src="https://img.shields.io/badge/Chrome%20Extension-Local%20Install-1f6feb?style=for-the-badge" alt="Chrome extension" />
</p>

---

## What is Layout Pressure?

**Layout Pressure** is a visual UI stress-testing tool.

It lets you apply a single **test mode** to a real page and instantly see how the interface behaves when content stops being neat and friendly.

Use it to catch:
- truncation bugs
- broken wrapping
- overflow
- cramped buttons
- layout collapse
- cards and tables that only work with short demo content

Instead of manually editing copy everywhere, you can apply realistic stress profiles like:
- **Long Names**
- **Verbose Labels**
- **Long Emails & URLs**
- **Huge Numbers & Prices**
- **No Spaces**
- **Long Addresses**
- **Empty / Missing**

---

## Why I built it

Most UIs look polished because the content is polite.

Real users are not.

They bring absurdly long names, giant emails, weird URLs, verbose addresses, no-space strings, huge numbers, and missing values. Layout Pressure helps expose those problems early, while you're still building.

---

## Screenshots

### Extension panel

<p>
  <img src="./assets/screenshots/panel.png" alt="Layout Pressure panel" width="200" />
</p>

### In-use on a real page

| Usage 1 | Usage 2 |
|---------|---------|
| <img src="./assets/screenshots/usage-1.png" alt="Layout Pressure usage screenshot" width="500" /> | <img src="./assets/screenshots/usage-2.png" alt="Layout Pressure usage screenshot" width="500" /> |

---

## Features

- Apply **one stress profile at a time**
- See layout issues instantly on real pages
- Clean panel with focused test modes
- Reset back to original content
- Works great on localhost, staging, and real production UIs for inspection
- Visible text only
- No data sent

---

## Test modes

| Mode | What it does |
|---|---|
| **Long Names** | Replaces text with extra-long personal and company names |
| **Verbose Labels** | Expands button and label text into long-winded UI copy |
| **Long Emails & URLs** | Injects long emails, domains, and unbreakable URLs |
| **Huge Numbers & Prices** | Replaces values with large numbers, prices, and counts |
| **No Spaces** | Inserts long strings without natural word breaks |
| **Long Addresses** | Replaces text with verbose multi-part addresses |
| **Empty / Missing** | Replaces values with empty, whitespace, or placeholder-like content |

---

## Installation

### Option 1: Download the latest release
1. Go to the [latest release](https://github.com/Sammy970/layout-pressure/releases/latest)
2. Download the packaged extension files
3. Open `chrome://extensions`
4. Enable **Developer mode**
5. Click **Load unpacked**
6. Select the extracted extension folder

### Option 2: Run locally
```bash
git clone https://github.com/Sammy970/layout-pressure.git
cd layout-pressure
# add your install/build commands here
```

Then load the built extension into Chrome via `chrome://extensions`.

---

## How to use

1. Open a page you want to test
2. Open **Layout Pressure**
3. Pick a **test mode**
4. Watch the page react immediately
5. Inspect where the layout breaks
6. Click **Reset to original** to restore the page

### Good pages to test
- marketing pages
- dashboards
- pricing pages
- tables
- cards
- forms
- nav-heavy layouts
- staging builds before QA

---

## Best use cases

- Checking whether buttons survive long labels
- Stress-testing cards with huge names and prices
- Breaking nav bars with long content
- Finding overflow from unbreakable strings
- Seeing how “missing content” affects spacing
- Testing real UI resilience before release

---

## Repo structure

```text
layout-pressure/
├─ assets/
│  ├─ icon.png
│  ├─ screenshots/
│  │  ├─ panel.png
│  │  ├─ usage-bookmyshow.png
│  │  └─ usage-long-emails.png
│  └─ demo/
│     └─ layout-pressure-demo.gif
├─ src/
├─ public/
└─ README.md
```

---

## Notes

- Best used in Chromium-based browsers
- Some highly dynamic apps may partially re-render content
- Start with visible text surfaces first
- One profile at a time keeps the output readable

---

## Feedback

Found a weird case? Have an idea for a brutal new test mode?

- Open an issue
- Start a discussion
- Share screenshots of broken layouts

---

## Connect

<p>
  <a href="https://x.com/Sammy_970" target="_blank" rel="noreferrer">
    <img src="./assets/x-icon.svg" alt="X icon" width="16" height="16" />
  </a>
  <a href="https://x.com/Sammy_970" target="_blank" rel="noreferrer">@Sammy_970</a>
</p>

---

## License

Add your preferred license here.
