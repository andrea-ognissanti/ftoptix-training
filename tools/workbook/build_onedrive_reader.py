import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "workbook"
OUT = ROOT / "modules" / "training_onedrive_ipad.html"


def read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8", errors="ignore")


def strip_blocks(html: str) -> str:
    # Remove script blocks and theme toggle controls (OneDrive preview can block scripts).
    html = re.sub(r"<script\b[^>]*>.*?</script>", "", html, flags=re.I | re.S)
    html = re.sub(r"<div\s+class=\"theme-toggle\"[^>]*>.*?</div>", "", html, flags=re.I | re.S)
    html = re.sub(r"<div\s+class=\"breadcrumb\"[^>]*>.*?</div>", "", html, flags=re.I | re.S)
    html = re.sub(r"<div\s+class=\"nav-footer\"[^>]*>.*?</div>", "", html, flags=re.I | re.S)
    return html


def extract_main(html: str) -> str:
    m = re.search(r"<main\s+class=\"main\"[^>]*>(.*?)</main>", html, flags=re.I | re.S)
    if not m:
        return ""
    return m.group(1).strip()


def normalize_module_links(html: str, file_to_anchor: dict[str, str]) -> str:
    def repl(match: re.Match) -> str:
        quote = match.group(1)
        href = match.group(2)
        target = file_to_anchor.get(href, href)
        return f'href={quote}{target}{quote}'

    return re.sub(r'href=("|\')(m\d\d-[^"\']+\.html)("|\')', repl, html)


def module_files() -> list[Path]:
    files = sorted((ROOT / "modules").glob("m*.html"), key=lambda p: p.name)
    return [p for p in files if re.match(r"m\d\d-.*\.html$", p.name)]


def build():
    report_css = read_text(ROOT / "assets" / "report.css")
    training_css = read_text(ROOT / "assets" / "training.css")

    modules = module_files()
    file_to_anchor = {p.name: f"#{p.stem}" for p in modules}

    sections: list[str] = []
    toc_items: list[str] = []

    for p in modules:
        raw = read_text(p)
        raw = strip_blocks(raw)
        main = extract_main(raw)
        if not main:
            continue

        h1 = re.search(r"<h1[^>]*>(.*?)</h1>", main, flags=re.I | re.S)
        title_html = h1.group(1).strip() if h1 else p.stem
        title_text = re.sub(r"<[^>]+>", "", title_html)

        main = normalize_module_links(main, file_to_anchor)

        toc_items.append(f'<li><a href="#{p.stem}">{title_text}</a></li>')
        sections.append(
            f"""
<section class="od-module" id="{p.stem}">
  <h2 class="od-module-title">{title_html}</h2>
  {main}
  <p class="od-backtop"><a href="#top">↑ Back to top</a></p>
</section>
""".strip()
        )

    extra_css = """
:root {
  color-scheme: light;
}
.od-shell {
  max-width: 1100px;
  margin: 0 auto;
  padding: 18px;
}
.od-note {
  border: 1px solid var(--border);
  background: var(--bg-primary);
  border-radius: 12px;
  padding: 12px 14px;
  margin-bottom: 16px;
}
.od-toc {
  border: 1px solid var(--border);
  background: var(--bg-primary);
  border-radius: 12px;
  padding: 12px 14px;
  margin-bottom: 18px;
}
.od-toc ul {
  margin: 8px 0 0 18px;
}
.od-module {
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 16px;
  margin: 14px 0;
  background: var(--bg-primary);
}
.od-module-title {
  margin-top: 0;
  border-bottom: 1px solid var(--border);
  padding-bottom: 10px;
}
.od-backtop {
  margin-top: 12px;
  text-align: right;
}
/* Hide nested page wrappers that exist in original modules */
.od-module .main {
  padding: 0;
}
/* iPad readability */
@media (max-width: 1024px) {
  .page {
    grid-template-columns: 1fr;
  }
  .sidebar {
    display: none;
  }
  .main {
    padding: 0;
  }
}
"""

    html = f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>FT Optix Training - OneDrive iPad Reader</title>
  <style>
{report_css}
{training_css}
{extra_css}
  </style>
</head>
<body>
  <div class="od-shell" id="top">
    <h1>FT Optix Training - OneDrive iPad Reader</h1>
    <div class="od-note">
      <strong>Purpose:</strong> single-file reader optimized for OneDrive preview on iPad.
      External CSS/JS dependencies were removed to avoid rendering issues.
    </div>

    <nav class="od-toc">
      <strong>Modules</strong>
      <ul>
        {''.join(toc_items)}
      </ul>
    </nav>

    {''.join(sections)}
  </div>
</body>
</html>
"""

    OUT.write_text(html, encoding="utf-8")
    print(f"Generated: {OUT}")


if __name__ == "__main__":
    build()
