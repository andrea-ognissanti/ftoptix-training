"""Generate the public course and the separate instructor companion."""
import argparse
import hashlib
import html
import json
import re
from dataclasses import dataclass, field
from html.parser import HTMLParser
from pathlib import Path

from curriculum import ROOT, TIERS, load_curriculum, parse_csv

VOID = {"br", "hr", "img", "input", "meta", "link", "wbr", "source", "area", "col"}


@dataclass
class Element:
    tag: str
    attrs: dict = field(default_factory=dict)
    children: list = field(default_factory=list)

    def find(self, tag=None, attribute=None):
        result = []
        for child in self.children:
            if isinstance(child, Element):
                if (tag is None or child.tag == tag) and (attribute is None or attribute in child.attrs):
                    result.append(child)
                result.extend(child.find(tag, attribute))
        return result

    def text(self):
        return " ".join(child.text() if isinstance(child, Element) else child for child in self.children)

    def render(self):
        attrs = "".join(f' {key}="{html.escape(value, quote=True)}"' for key, value in self.attrs.items())
        inner = "".join(child.render() if isinstance(child, Element) else html.escape(child) for child in self.children)
        if self.tag == "root":
            return inner
        return f"<{self.tag}{attrs}>" + ("" if self.tag in VOID else f"{inner}</{self.tag}>")


class Fragment(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.root = Element("root")
        self.stack = [self.root]
        self.feed(source)
        self.close()
        if len(self.stack) != 1:
            raise ValueError(f"Unclosed HTML element: {self.stack[-1].tag}")

    def handle_starttag(self, tag, attrs):
        node = Element(tag, {key: value or "" for key, value in attrs})
        if tag in {"script", "iframe", "object", "embed", "style", "html", "body"}:
            raise ValueError(f"Disallowed authored element: {tag}")
        for key, value in node.attrs.items():
            if key.startswith("on") or key == "style" or (key in {"href", "src"} and re.match(r"\s*(javascript|data):", value, re.I)):
                raise ValueError(f"Unsafe authored attribute: {key}")
        self.stack[-1].children.append(node)
        if tag not in VOID:
            self.stack.append(node)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID:
            self.handle_endtag(tag)

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if len(self.stack) < 2 or self.stack[-1].tag != tag:
            raise ValueError(f"Mismatched closing tag: {tag}")
        self.stack.pop()

    def handle_data(self, data):
        self.stack[-1].children.append(data)


def compact(text):
    return " ".join(text.split())


def esc(value):
    return html.escape(str(value), quote=True)


def sources_registry():
    result = {}
    for path in sorted((ROOT / "course").glob("sources-t*.json")):
        for identifier, source in json.loads(path.read_text(encoding="utf-8")).items():
            if identifier in result:
                raise ValueError(f"Duplicate source ID {identifier}")
            if not source["url"].startswith("https://") or source["status"] not in {"reviewed-documentation", "curriculum-reference"}:
                raise ValueError(f"Invalid source {identifier}")
            result[identifier] = source
    return result


def validate_content(chapter, public_text, private_text, sources):
    public, private = Fragment(public_text).root, Fragment(private_text).root
    topics = public.find(attribute="data-topic")
    expected = [topic["id"] for topic in chapter["topics"]]
    if [topic.attrs["data-topic"] for topic in topics] != expected:
        raise ValueError(f"{chapter['id']}: topic order or count differs from CSV")
    notes = {}
    for note in private.find(attribute="data-slide"):
        identifier = note.attrs["data-slide"]
        if identifier in notes:
            raise ValueError(f"Duplicate notes for {identifier}")
        notes[identifier] = note
    slide_ids = []
    for topic in topics:
        attrs = topic.attrs
        for key in ("data-title", "data-kind", "data-objective", "data-sources"):
            if not attrs.get(key):
                raise ValueError(f"{attrs['data-topic']}: missing {key}")
        if attrs["data-kind"] not in {"concept", "practice"}:
            raise ValueError(f"Invalid topic kind {attrs['data-topic']}")
        if any(identifier not in sources for identifier in attrs["data-sources"].split()):
            raise ValueError(f"Unknown source in {attrs['data-topic']}")
        slides = topic.find("article")
        if not slides:
            raise ValueError(f"No teaching slides for {attrs['data-topic']}")
        for index, slide in enumerate(slides, 1):
            identifier = f"{attrs['data-topic']}-s{index:02}"
            figures = slide.find("figure")
            scenes = slide.find("figure", "data-scene")
            if slide.find(attribute="data-visual") or len(scenes) != len(figures) or len(scenes) > 1:
                raise ValueError(f"{identifier}: figures must be a single data-scene")
            if attrs["data-kind"] == "concept" and not scenes:
                raise ValueError(f"{identifier}: concept slide needs an animated data-scene figure")
            for figure in scenes:
                validate_scene(figure, identifier)
            if slide.attrs.get("id") != identifier:
                raise ValueError(f"Expected slide ID {identifier}")
            if not slide.find("h2") or not any("claim" in node.attrs.get("class", "").split() for node in slide.find("p")):
                raise ValueError(f"Missing title/explanation in {identifier}")
            if identifier not in notes or len(compact(notes[identifier].text()).split()) < 25:
                raise ValueError(f"Missing substantive speaker notes for {identifier}")
            if len(compact(slide.text()).split()) < 20:
                raise ValueError(f"Slide contains too little teaching content: {identifier}")
            slide_ids.append(identifier)
    if set(notes) != set(slide_ids):
        raise ValueError(f"{chapter['id']}: orphan or missing speaker notes")
    ids = [node.attrs["id"] for node in public.find(attribute="id")]
    if len(ids) != len(set(ids)):
        raise ValueError(f"{chapter['id']}: duplicate HTML IDs")
    return topics, notes


def source_links(topic, sources):
    links = "".join(f'<li><a href="{esc(sources[key]["url"])}" target="_blank" rel="noopener">{esc(sources[key]["title"])}</a></li>'
                    for key in topic.attrs["data-sources"].split())
    return f'<details class="references"><summary>Sources and further reading</summary><ul>{links}</ul></details>'


ICONS = {
    "chevron": "M6 9l6 6 6-6",
    "left": "M15 6l-6 6 6 6",
    "right": "M9 6l6 6-6 6",
    "external": "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5",
    "search": "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",
    "theme": "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z",
    "book": "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M8 7h7",
    "checklist": "M10 6h10M10 12h10M10 18h10M4 6l1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17",
    "help": "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7M12 17h.01",
    "repo": "M6 3h12v14H7a2 2 0 0 0-2 2V4a1 1 0 0 1 1-1zM5 19a2 2 0 0 0 2 2h11v-4M9 7h5",
    "code": "M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14",
    "play": "M3 7a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM10 9l5 3-5 3z",
    "chat": "M4 5h16v11H9l-5 4z",
    "cloud": "M7 18h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.4 1A3.5 3.5 0 0 0 7 18z",
    "layers": "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5",
}

RESOURCES = [
    ("book", "Component Reference", "Properties and behaviour of the UI components used in the course.", "component-reference/component-reference.html"),
    ("checklist", "Post-Training Exercises", "Hands-on exercises to consolidate each tier after delivery.", "exercises/exercises.html"),
    ("help", "Online Help & Install Guide", "Official FactoryTalk Optix documentation and installation guide.", "https://www.rockwellautomation.com/en-us/docs/factorytalk-optix/current/contents-ditamap.html"),
    ("repo", "GitHub FT Optix samples", "Official sample applications, libraries and templates.", "https://github.com/orgs/FactoryTalk-Optix/repositories"),
    ("code", "NetLogic CheatSheet", "C# NetLogic patterns: threading, nodes, logging and more.", "https://github.com/FactoryTalk-Optix/NetLogic_CheatSheet"),
    ("play", "YouTube", "FactoryTalk Optix video playlist.", "https://www.youtube.com/playlist?list=PL3K_BigUXJ1M1-JpRiwIIhzJUbhwtK3yy"),
    ("chat", "Engage", "Rockwell Automation community forum.", "https://engage.rockwellautomation.com/"),
    ("cloud", "FactoryTalk Hub", "Organizations, entitlements and cloud services.", "https://home.cloud.rockwellautomation.com/"),
    ("layers", "Learning FactoryTalk Optix", "Learning hub with guides, labs and references.", "https://massimovar.github.io/LearningFTOptix/"),
]

SCENE_SHAPES = {
    "device", "motor", "node", "type", "screen", "server", "client", "phone", "browser", "web", "broker",
    "network", "cloud", "db", "table", "chart", "doc", "folder", "package", "code", "gear", "event",
    "alarm", "timer", "user", "key", "lock", "cert", "shield", "git", "mail", "tag", "language",
}
SCENE_VERBS = {"flow", "set", "glow", "ok", "warn", "fail", "dim", "clear", "show", "hide", "link", "unlink", "cut"}
DEMOS = {"binding", "link-mode", "alias", "certificate", "buffer", "failover", "entitlement", "runtime-timer", "mqtt"}
SCENE_ID = re.compile(r"[a-z][a-z0-9]*(?:-[a-z0-9]+)*")


def icon(name, cls="icon"):
    return f'<svg class="{cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="{ICONS[name]}"/></svg>'


def new_tab():
    return '<span class="visually-hidden"> (opens in a new tab)</span>'


def parse_scene_clause(clause):
    parts = clause.split()
    if not parts:
        raise ValueError("Empty scene action")
    verb, args = parts[0], parts[1:]
    if verb not in SCENE_VERBS:
        raise ValueError(f"Unknown scene verb: {verb}")
    if verb == "flow" and len(args) >= 2:
        return verb, args[:2], " ".join(args[2:])
    if verb == "set" and len(args) >= 2:
        return verb, args[:1], " ".join(args[1:])
    if verb in {"link", "unlink", "cut"} and len(args) == 2:
        return verb, args, ""
    if verb not in {"flow", "set", "link", "unlink", "cut"} and args:
        return verb, args, ""
    raise ValueError(f"Wrong arguments for scene verb: {clause}")


def elements(node, tag=None):
    items = [child for child in node.children if isinstance(child, Element)]
    if tag and any(item.tag != tag for item in items):
        raise ValueError(f"Only <{tag}> items are allowed in <{node.tag}>")
    return items


def validate_scene(figure, where):
    size = re.fullmatch(r"([1-6])x([1-3])", figure.attrs.get("data-scene", ""))
    if not size:
        raise ValueError(f"{where}: data-scene must be COLSxROWS, at most 6x3")
    cols, rows = int(size.group(1)), int(size.group(2))
    if figure.attrs.get("data-demo", "") and figure.attrs["data-demo"] not in DEMOS:
        raise ValueError(f"{where}: unknown simulation {figure.attrs['data-demo']}")
    parts = elements(figure)
    kinds = [("actors" if part.tag == "ul" and "data-actors" in part.attrs else
              "wires" if part.tag == "ul" and "data-wires" in part.attrs else
              "steps" if part.tag == "ol" and "data-steps" in part.attrs else part.tag) for part in parts]
    if kinds not in (["actors", "wires", "steps", "figcaption"], ["actors", "steps", "figcaption"]):
        raise ValueError(f"{where}: scene must contain data-actors, optional data-wires, data-steps, figcaption")
    named = dict(zip(kinds, parts))
    actors, cells = {}, set()
    for actor in elements(named["actors"], "li"):
        identifier = actor.attrs.get("data-id", "")
        at = re.fullmatch(r"([1-6]),([1-3])", actor.attrs.get("data-at", ""))
        label = compact(actor.text())
        if not SCENE_ID.fullmatch(identifier) or identifier in actors:
            raise ValueError(f"{where}: invalid or duplicate actor id {identifier!r}")
        if not at or int(at.group(1)) > cols or int(at.group(2)) > rows or at.group(0) in cells:
            raise ValueError(f"{where}: actor {identifier} is outside the grid or overlaps another actor")
        if actor.attrs.get("data-shape") not in SCENE_SHAPES:
            raise ValueError(f"{where}: unknown shape for actor {identifier}")
        if not 1 <= len(label) <= 30 or len(actor.attrs.get("data-value", "")) > 18:
            raise ValueError(f"{where}: actor {identifier} label must be 1-30 characters, value at most 18")
        cells.add(at.group(0))
        actors[identifier] = actor
    if len(actors) < 2:
        raise ValueError(f"{where}: a scene needs at least two actors")
    wires = set()
    for wire in elements(named["wires"], "li") if "wires" in named else []:
        pair = frozenset((wire.attrs.get("data-from"), wire.attrs.get("data-to")))
        if len(pair) != 2 or not pair <= actors.keys() or pair in wires or len(compact(wire.text())) > 22:
            raise ValueError(f"{where}: invalid wire {sorted(map(str, pair))}")
        wires.add(pair)
    steps = elements(named["steps"], "li")
    if not 2 <= len(steps) <= 6:
        raise ValueError(f"{where}: a scene needs 2-6 steps")
    for step in steps:
        words = len(compact(step.text()).split())
        if not (step.attrs.get("data-act") or "data-demo" in figure.attrs) or not 1 <= words <= 32:
            raise ValueError(f"{where}: each step needs data-act and 1-32 words of narration")
        for clause in filter(str.strip, step.attrs.get("data-act", "").split(";")):
            verb, targets, text = parse_scene_clause(clause)
            if any(target not in actors for target in targets):
                raise ValueError(f"{where}: unknown actor in '{clause.strip()}'")
            if verb in {"flow", "link", "unlink", "cut"} and frozenset(targets) not in wires:
                raise ValueError(f"{where}: no wire for '{clause.strip()}'")
            if len(text) > 18:
                raise ValueError(f"{where}: text in '{clause.strip()}' exceeds 18 characters")


def page(title, body, prefix="", chapter_id="", private=False, kind="", tier=None):
    asset = f"{prefix}assets/"
    home = "" if kind == "home" else f"{prefix}index.html"
    tiers = []
    for index, name in enumerate(TIERS, 1):
        code, label = name.split(" ", 1)
        current = ' aria-current="true"' if name == tier else ""
        tiers.append(f'<a href="{home}#tier-{index}"{current}><b>{code}</b> {esc(label)}</a>')
    scripts = (f'<script defer src="{asset}course-data.js"></script>\n' if kind == "home" else "") + f'<script defer src="{asset}course.js"></script>'
    if kind == "chapter":
        scripts += f'\n<script defer src="{asset}visuals.js"></script>'
    footer = "" if kind == "chapter" else '<footer class="course-footer">FactoryTalk Optix Technical Training &middot; English &middot; Documentation baseline 1.8 &middot; Interactive figures are teaching simulations, not connected equipment.</footer>\n'
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)} | FactoryTalk Optix Training</title>
<link rel="stylesheet" href="{asset}course.css">
{scripts}</head>
<body class="{kind or 'content'}-page" data-root="{esc(prefix)}" data-chapter="{esc(chapter_id)}" data-private="{str(private).lower()}">
<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header"><div class="header-inner">
<a class="brand" href="{prefix}index.html"><img src="{asset}logo_FTOptix_white.svg" alt="FactoryTalk Optix" width="68" height="38"><span><strong>Technical Training</strong><small>Instructor-led course &middot; Optix 1.8 baseline</small></span></a>
<nav class="tier-nav" aria-label="Course tiers">{"".join(tiers)}</nav>
<form class="search-form" role="search" action="{prefix}index.html" method="get"><label class="visually-hidden" for="course-search">Search chapters, topics and tags</label>{icon("search", "search-icon")}<input id="course-search" name="q" type="search" placeholder="Search chapters, topics, tags" autocomplete="off" enterkeyhint="search"><kbd aria-hidden="true">/</kbd></form>
<button class="theme-button" type="button" aria-label="Switch colour theme" title="Switch colour theme" data-theme-toggle>{icon("theme")}</button>
</div></header>
{body}
{footer}</body></html>
'''


def prerequisite_items(chapter, lookup, prefix):
    return "".join(f'<li><a href="{prefix}{key}.html" target="_blank" rel="noopener"><span class="chapter-number">{lookup[key]["number"]:02}</span> {esc(lookup[key]["title"])}{new_tab()}</a></li>'
                   for key in chapter["prerequisites"])


def chapter_tile(chapter, lookup):
    code = chapter["tier"].split(" ", 1)[0]
    items = prerequisite_items(chapter, lookup, "chapters/")
    prerequisites = f'<ul class="prereq-list">{items}</ul>' if items else '<span class="prereq-none">none</span>'
    tags = "".join(f'<li><button type="button" class="tag" data-tag="{esc(tag)}">{esc(tag)}</button></li>' for tag in chapter["tags"])
    return f'''<li class="chapter-tile" data-chapter="{chapter['id']}">
<div class="tile-head"><h3 class="tile-title"><a class="tile-link" href="chapters/{chapter['id']}.html"><span class="chapter-number">{chapter['number']:02}</span> {esc(chapter['title'])}</a></h3><span class="tile-tier">{code}</span><span class="tile-meta">{len(chapter['topics'])} topic{"" if len(chapter['topics']) == 1 else "s"} &middot; {esc(chapter['hours'])} h</span></div>
<div class="tile-row"><span class="context-pill"><span>Data context</span>{esc(chapter['context'])}</span><ul class="tag-list" aria-label="Tags">{tags}</ul></div>
<div class="tile-row tile-prereq"><span class="tile-label">Prerequisites</span>{prerequisites}</div>
<div class="tile-row tile-matches" hidden><span class="tile-label">Matching topics</span><ul class="match-list"></ul></div>
</li>'''


def catalog(chapters):
    lookup = {chapter["id"]: chapter for chapter in chapters}
    sections = []
    for index, tier in enumerate(TIERS, 1):
        members = [chapter for chapter in chapters if chapter["tier"] == tier]
        code, name = tier.split(" ", 1)
        topics = sum(len(chapter["topics"]) for chapter in members)
        sections.append(f'''<section class="tier-block" id="tier-{index}" data-tier="{index}">
<h2 class="block-heading"><button class="block-toggle" type="button" aria-expanded="true" aria-controls="tier-{index}-list"><span class="tier-code">{code}</span><span class="block-title">{esc(name)}</span><span class="block-meta">{len(members)} chapters &middot; {topics} topics</span>{icon("chevron", "chevron")}</button></h2>
<ol class="chapter-list" id="tier-{index}-list">{"".join(chapter_tile(chapter, lookup) for chapter in members)}</ol></section>''')
    cards = []
    for name, title, description, url in RESOURCES:
        external = url.startswith("https://")
        target = ' target="_blank" rel="noopener"' if external else ""
        cards.append(f'<li><a class="resource-card" href="{url}"{target}>{icon(name, "resource-icon")}<span class="resource-title">{esc(title)}{icon("external", "external-icon") if external else ""}</span><span class="resource-desc">{esc(description)}</span>{new_tab() if external else ""}</a></li>')
    total = sum(len(chapter["topics"]) for chapter in chapters)
    return page("Course", f'''<main id="main" class="home">
<div class="home-bar"><h1>Course chapters</h1><p class="search-status" data-search-status role="status" data-default="{len(TIERS)} tiers &middot; {len(chapters)} chapters &middot; {total} topics">{len(TIERS)} tiers &middot; {len(chapters)} chapters &middot; {total} topics</p>
<div class="home-actions"><button type="button" class="text-button" data-clear-search hidden>Clear search</button><button type="button" class="text-button" data-expand-all>Expand all</button><button type="button" class="text-button" data-collapse-all>Collapse all</button></div></div>
<ol class="chapter-list search-list" data-search-results aria-label="Search results" hidden></ol>
<div class="tiers">{"".join(sections)}</div>
<section class="tier-block resources-block" id="resources" data-tier="resources">
<h2 class="block-heading"><button class="block-toggle" type="button" aria-expanded="true" aria-controls="resources-list"><span class="block-title">Resources and useful links</span><span class="block-meta">{len(RESOURCES)} links</span>{icon("chevron", "chevron")}</button></h2>
<ul class="resource-grid" id="resources-list">{"".join(cards)}</ul></section></main>''', kind="home")


def chapter_page(chapter, topics, chapters, sources):
    lookup = {item["id"]: item for item in chapters}
    links, content = [], []
    for number, topic in enumerate(topics, 1):
        slides = topic.find("article")
        tid = topic.attrs["data-topic"]
        title = esc(topic.attrs["data-title"])
        links.append(f'<li><a href="#{slides[0].attrs["id"]}" data-topic-link="{tid}" title="{title}"><span class="topic-index">{number:02}</span><span class="topic-title">{title}</span></a></li>')
        for slide in slides:
            slide.attrs["data-topic-id"] = tid
            slide.attrs["data-topic-title"] = topic.attrs["data-title"]
            slide.attrs["data-kind"] = topic.attrs["data-kind"]
            content.append(slide.render() + source_links(topic, sources))
    items = prerequisite_items(chapter, lookup, "")
    code = chapter["tier"].split(" ", 1)[0]
    tier_index = TIERS.index(chapter["tier"]) + 1
    heading = f'<span class="chapter-number">{chapter["number"]:02}</span> {esc(chapter["title"])}'
    static = f'<section class="prerequisite-static"><h2>Prerequisites</h2><ul>{items}</ul></section>' if items else ""
    dialog = f'''<dialog class="prerequisites" aria-labelledby="prerequisite-title"><form method="dialog"><h2 id="prerequisite-title">Prerequisites</h2><p class="dialog-chapter">{heading}</p><ul class="prereq-list">{items}</ul><button class="primary-button" value="ok" autofocus>I understand</button></form></dialog>''' if items else ""
    index = chapters.index(chapter)
    if index + 1 < len(chapters):
        following = chapters[index + 1]
        next_link = f'<a class="next-chapter" href="{following["id"]}.html" hidden>Next chapter: {following["number"]:02} {esc(following["title"])}{icon("right")}</a>'
    else:
        next_link = '<a class="next-chapter" href="../index.html" hidden>Back to the course</a>'
    return page(f'{chapter["number"]:02} {chapter["title"]}', f'''<div class="chapter-bar"><a class="crumb" href="../index.html#tier-{tier_index}">{code} {esc(chapter["tier"].split(" ", 1)[1])}</a>{icon("right", "crumb-separator")}<h1>{heading}</h1><span class="context-pill"><span>Data context</span>{esc(chapter["context"])}</span>
<button class="topics-toggle" type="button" aria-expanded="false" aria-controls="topic-sidebar">Topics</button></div>
<div class="chapter-layout"><nav class="topic-sidebar" id="topic-sidebar" aria-label="Chapter topics"><h2 class="visually-hidden">Topics</h2><ol>{"".join(links)}</ol></nav>
<main id="main" class="deck"><div class="route-error" role="alert" hidden><h2>Slide not found</h2><p>This link does not identify a slide in this chapter. Select a topic from the menu.</p></div>
{static}<div class="slides">{"".join(content)}</div>
<div class="slide-controls"><button type="button" class="nav-button" data-prev>{icon("left")}Previous</button><p data-progress role="status" aria-live="polite"></p><button type="button" class="text-button" data-sources-open aria-haspopup="dialog">Sources</button>{next_link}<button type="button" class="nav-button primary-button" data-next>Next{icon("right")}</button></div></main></div>
<dialog class="sources-dialog" aria-labelledby="sources-title"><form method="dialog"><h2 id="sources-title">Sources and further reading</h2><p class="dialog-chapter" data-sources-topic></p><ul data-sources-list></ul><button class="primary-button" value="close">Close</button></form></dialog>
{dialog}''', "../", chapter["id"], kind="chapter", tier=chapter["tier"])


def private_page(chapter, topics, notes):
    entries = []
    for topic in topics:
        for slide in topic.find("article"):
            identifier = slide.attrs["id"]
            title = compact(slide.find("h2")[0].text())
            entries.append(f'<article class="note-card" id="{identifier}"><h2>{esc(title)}</h2><p><a href="../../workbook/chapters/{chapter["id"]}.html#{identifier}">Open participant slide</a></p><details open><summary>Speaker notes</summary>{notes[identifier].render()}</details></article>')
    return page("Trainer companion: " + chapter["title"], f'<main id="main" class="notes-page"><p class="eyebrow">Trainer companion - not included in Pages</p><h1>{esc(chapter["title"])}</h1><p><a href="../index.html">All trainer chapters</a></p><p>Documentation-grounded explanations. Product exercises must be validated on the actual training target; browser figures are simulations.</p>{"".join(entries)}</main>', "../../workbook/", private=True)


def sync_csv(path):
    data = path.read_bytes()
    incoming = parse_csv(data)
    target = ROOT / "course" / "curriculum.csv"
    if target.exists():
        current = load_curriculum()
        old = [(chapter["id"], [topic["fingerprint"] for topic in chapter["topics"]]) for chapter in current]
        new = [(chapter["id"], [topic["fingerprint"] for topic in chapter["topics"]]) for chapter in incoming]
        if old != new:
            raise ValueError("Curriculum topics changed. Review topic mappings before replacing the tracked snapshot.")
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(data)


def build():
    chapters = load_curriculum()
    sources = sources_registry()
    outputs, coverage, metadata = {}, [], []
    identity = [{"chapter": chapter["id"], "topics": [topic["fingerprint"] for topic in chapter["topics"]]} for chapter in chapters]
    lock_path = ROOT / "course" / "curriculum-lock.json"
    if lock_path.exists() and json.loads(lock_path.read_text(encoding="utf-8")) != identity:
        raise ValueError("Curriculum identity changed. Review authored topic mappings and explicitly update curriculum-lock.json before building.")
    outputs["course/curriculum-lock.json"] = json.dumps(identity, indent=2) + "\n"
    curriculum_hash = hashlib.sha256((ROOT / "course" / "curriculum.csv").read_bytes()).hexdigest()
    for chapter in chapters:
        ch_id = chapter["id"]
        public = (ROOT / "course" / "en" / "chapters" / f"{ch_id}.html").read_text(encoding="utf-8")
        private = (ROOT / "course" / "en" / "notes" / f"{ch_id}.html").read_text(encoding="utf-8")
        topics, notes = validate_content(chapter, public, private, sources)
        outputs[f"workbook/chapters/{ch_id}.html"] = chapter_page(chapter, topics, chapters, sources)
        outputs[f"trainer/chapters/{ch_id}.html"] = private_page(chapter, topics, notes)
        topic_metadata = []
        for raw, topic in zip(chapter["topics"], topics):
            slide_ids = [slide.attrs["id"] for slide in topic.find("article")]
            coverage.append({
                "chapter": ch_id, "topic": raw["id"], "fingerprint": raw["fingerprint"],
                "objective": topic.attrs["data-objective"], "kind": topic.attrs["data-kind"],
                "slides": slide_ids, "notes": f"course/en/notes/{ch_id}.html",
                "sources": topic.attrs["data-sources"].split(),
                "subpoints": [{"text": point, "slides": slide_ids, "noteSections": slide_ids} for point in raw["subpoints"]],
                "verification": "Authored explanation; documentation sources recorded; target execution not verified",
            })
            topic_metadata.append({"id": raw["id"], "title": topic.attrs["data-title"], "text": compact(raw["raw"]),
                                   "href": f"chapters/{ch_id}.html#{slide_ids[0]}"})
        metadata.append({key: value for key, value in chapter.items() if key != "topics"} | {"topics": topic_metadata})
    outputs["workbook/index.html"] = catalog(chapters)
    outputs["workbook/assets/course-data.js"] = "window.COURSE_DATA = " + json.dumps(metadata, ensure_ascii=True) + ";\n"
    outputs["course/sources.json"] = json.dumps(sources, indent=2, ensure_ascii=True) + "\n"
    outputs["course/coverage.json"] = json.dumps({"curriculumSha256": curriculum_hash, "topics": coverage}, indent=2, ensure_ascii=True) + "\n"
    trainer_links = "".join(f'<li><a href="chapters/{chapter["id"]}.html">{chapter["number"]}. {esc(chapter["title"])}</a></li>' for chapter in chapters)
    outputs["trainer/index.html"] = page("Trainer companion", f'<main id="main" class="notes-page"><p class="eyebrow">Private delivery companion</p><h1>Teach the course</h1><p>Keep this companion on the trainer display. Share only the participant workbook. Repository visibility determines who can read these files.</p><ol>{trainer_links}</ol></main>', "../workbook/", private=True)
    legacy_path = ROOT / "course" / "legacy-routes.json"
    if legacy_path.exists():
        chapter_lookup = {chapter["id"]: chapter for chapter in chapters}
        for filename, mapping in json.loads(legacy_path.read_text(encoding="utf-8")).items():
            if not re.fullmatch(r"m\d{2}-[\w-]+\.html", filename):
                raise ValueError(f"Invalid legacy filename: {filename}")
            entries = []
            for anchor, targets in mapping["sections"].items():
                links = []
                for target in targets:
                    chapter = chapter_lookup[target[:4]]
                    fragment = ""
                    if target != chapter["id"]:
                        if target not in {topic["id"] for topic in chapter["topics"]}:
                            raise ValueError(f"Invalid legacy topic: {target}")
                        fragment = f"#{target}-s01"
                    links.append(f'<li><a href="../chapters/{chapter["id"]}.html{fragment}">{chapter["number"]}. {esc(chapter["title"])}</a></li>')
                entries.append(f'<section id="{esc(anchor)}"><h2>{esc(anchor.replace("-", " ").capitalize())}</h2><ul>{"".join(links)}</ul></section>')
            outputs[f"workbook/modules/{filename}"] = page(mapping["title"], f'<main id="main" class="legacy-page"><p class="eyebrow">This module has moved</p><h1>{esc(mapping["title"])}</h1><p>The course now follows the three-tier curriculum. These links replace the former module sections.</p>{"".join(entries)}</main>', "../")
    return outputs


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--sync-csv", type=Path)
    args = parser.parse_args()
    try:
        if args.sync_csv:
            if args.check:
                parser.error("--check cannot synchronize the CSV")
            sync_csv(args.sync_csv)
        outputs = build()
        stale = []
        for relative, content in outputs.items():
            target = ROOT.joinpath(*relative.split("/"))
            if args.check:
                if not target.exists() or target.read_text(encoding="utf-8") != content:
                    stale.append(relative)
            else:
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_text(content, encoding="utf-8", newline="\n")
        if stale:
            raise ValueError("Stale generated files:\n" + "\n".join(stale))
        print(f"{'Checked' if args.check else 'Generated'} {len(outputs)} files; complete CSV curriculum and private notes validated.")
    except (ValueError, OSError, KeyError) as error:
        parser.exit(1, f"Course build failed: {error}\n")


if __name__ == "__main__":
    main()
