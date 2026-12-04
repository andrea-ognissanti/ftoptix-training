"""Build an offline, script-free reader from participant-safe chapter fragments."""
import argparse
import re

from build_course import Fragment, esc, sources_registry, source_links
from curriculum import ROOT, load_curriculum

OUT = ROOT / "workbook" / "modules" / "training_onedrive_ipad.html"


def build():
    chapters = load_curriculum()
    sources = sources_registry()
    sections, toc = [], []
    for chapter in chapters:
        identifier = chapter["id"]
        fragment = Fragment((ROOT / "course" / "en" / "chapters" / f"{identifier}.html").read_text(encoding="utf-8")).root
        topics = fragment.find(attribute="data-topic")
        if [topic.attrs["data-topic"] for topic in topics] != [topic["id"] for topic in chapter["topics"]]:
            raise ValueError(f"{identifier}: reader topic coverage differs from curriculum")
        title = f'{chapter["number"]}. {chapter["title"]}'
        toc.append(f'<li><a href="#{identifier}">{esc(title)}</a></li>')
        slides = []
        for topic in topics:
            for link in topic.find("a"):
                href = link.attrs.get("href", "")
                internal = re.fullmatch(r"(?:\.\./chapters/)?(ch\d{2})\.html(?:#(ch\d{2}-t\d{2}-s\d{2}))?", href)
                if internal:
                    link.attrs["href"] = "#" + (internal.group(2) or internal.group(1))
            slides.append(topic.render() + source_links(topic, sources))
        sections.append(f'<section class="reader-chapter" id="{identifier}"><h2>{esc(title)}</h2><p>{esc(chapter["tier"])} / {esc(chapter["context"])}</p>{"".join(slides)}<p><a href="#top">Back to contents</a></p></section>')
    css = (ROOT / "workbook" / "assets" / "course.css").read_text(encoding="utf-8")
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>FactoryTalk Optix - complete course reader</title><style>{css}
.reader {{max-width:1100px; margin:auto; padding:24px;}}
.reader-chapter {{margin-top:48px;}}
.reader .slide {{margin-top:20px;}}
</style></head><body><main class="reader" id="top"><h1>FactoryTalk Optix course reader</h1>
<p>All participant slides in curriculum order. Figures show their complete static explanation. No scripts, server, live equipment or trainer notes are included.</p>
<nav aria-label="Course chapters"><ol>{"".join(toc)}</ol></nav>{"".join(sections)}</main></body></html>
'''


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    content = build()
    if args.check:
        if not OUT.exists() or OUT.read_text(encoding="utf-8") != content:
            parser.exit(1, "Reader is missing or stale. Run build_onedrive_reader.py.\n")
        print("Checked complete participant reader.")
    else:
        OUT.write_text(content, encoding="utf-8", newline="\n")
        print(f"Generated: {OUT}")


if __name__ == "__main__":
    main()
