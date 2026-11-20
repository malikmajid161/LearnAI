"""Deterministic editable style-locked Month 1 assets; no generated image dependency."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
IMAGES = (
    ROOT
    / "content/chapters/ch03_how_machines_learn/lesson03_01_learning_from_examples/activities/mango_sorting/images"
)
REFERENCE = ROOT / "content/reference"


def svg(body: str, width: int = 1024, height: int = 1024) -> str:
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" '
        f'viewBox="0 0 {width} {height}" fill="none" stroke="#243B38" stroke-width="6" '
        f'stroke-linecap="round" stroke-linejoin="round">{body}</svg>'
    )


def create() -> None:
    IMAGES.mkdir(parents=True, exist_ok=True)
    REFERENCE.mkdir(parents=True, exist_ok=True)
    robot = svg("""<g id="armL"><rect x="204" y="530" width="120" height="245" rx="60" fill="#7FCBC2"/></g>
    <g id="armR"><rect x="700" y="530" width="120" height="245" rx="60" fill="#7FCBC2"/></g>
    <g id="body"><rect x="316" y="503" width="390" height="330" rx="95" fill="#7FCBC2"/><rect x="365" y="822" width="115" height="110" rx="28" fill="#2B6B5B"/><rect x="546" y="822" width="115" height="110" rx="28" fill="#2B6B5B"/><circle cx="512" cy="650" r="54" fill="#F5CD72"/></g>
    <g id="head"><path d="M512 207V123"/><circle cx="512" cy="109" r="32" fill="#F5CD72"/><rect x="248" y="216" width="528" height="323" rx="103" fill="#7FCBC2"/><rect x="290" y="258" width="444" height="232" rx="80" fill="#FFF7DF"/></g>
    <g id="face"><ellipse cx="405" cy="351" rx="25" ry="39" fill="#243B38"/><ellipse cx="619" cy="351" rx="25" ry="39" fill="#243B38"/><path d="M450 424Q512 466 574 424"/></g>""")
    for name, outfit, beard in [
        ("ali", "#7FCBC2", ""),
        (
            "abbu",
            "#FFF7DF",
            '<path d="M386 388Q512 510 638 388Q614 536 512 552Q410 536 386 388Z" fill="#243B38"/>',
        ),
    ]:
        person = svg(f'''<g id="armL"><path d="M317 529Q355 498 392 551L301 806Q264 845 224 796Z" fill="{outfit}"/><circle cx="257" cy="816" r="39" fill="#E6AD90"/></g>
        <g id="armR"><path d="M707 529Q669 498 632 551L723 806Q760 845 800 796Z" fill="{outfit}"/><circle cx="766" cy="816" r="39" fill="#E6AD90"/></g>
        <g id="body"><path d="M354 510Q512 468 670 510L691 839H333Z" fill="{outfit}"/><rect x="372" y="833" width="115" height="132" rx="30" fill="#243B38"/><rect x="537" y="833" width="115" height="132" rx="30" fill="#243B38"/></g>
        <g id="head"><ellipse cx="512" cy="330" rx="158" ry="181" fill="#E6AD90"/><path d="M356 291Q342 133 509 133Q673 125 670 291Q536 215 356 291Z" fill="#243B38"/>{beard}</g>
        <g id="face"><circle cx="447" cy="330" r="15" fill="#243B38"/><circle cx="577" cy="330" r="15" fill="#243B38"/><path d="M465 408Q512 438 558 408"/></g>''')
        (IMAGES / f"{name}.svg").write_text(person, encoding="utf-8")
        (REFERENCE / f"{name}_master.svg").write_text(person, encoding="utf-8")
    (IMAGES / "robo.svg").write_text(robot, encoding="utf-8")
    (REFERENCE / "robo_master.svg").write_text(robot, encoding="utf-8")
    (IMAGES / "mango.svg").write_text(
        svg(
            """<g id="body"><path d="M331 135C440 162 480 301 393 414C328 493 159 486 117 394C63 273 148 123 253 142Q296 145 331 135Z" fill="#F5CD72"/><path d="M287 157Q272 96 326 64"/><path d="M319 95Q396 35 441 102Q380 144 319 95Z" fill="#B7D58E"/></g>""",
            512,
            512,
        ),
        encoding="utf-8",
    )
    sky = svg(
        """<g id="sky"><rect width="1920" height="1080" fill="#DDEFF1" stroke="none"/><circle cx="1610" cy="170" r="90" fill="#FFF7DF" stroke="none"/><path d="M100 210Q180 100 280 210Q390 160 455 240H100Z" fill="#FFFFFF" stroke="none"/></g>""",
        1920,
        1080,
    )
    middle = svg(
        """<g id="middle"><path d="M0 1020V490H380V340H630V540H1280V330H1620V480H1920V1080Z" fill="#DDEEDD"/><path d="M0 1080V820H1920V1080Z" fill="#FFF7DF"/><rect x="64" y="600" width="330" height="265" fill="#E6AD90"/><path d="M40 585L220 440L414 585Z" fill="#7FCBC2"/><rect x="1490" y="575" width="370" height="290" fill="#E6AD90"/><path d="M1468 565L1675 410L1883 565Z" fill="#7FCBC2"/></g>""",
        1920,
        1080,
    )
    front = svg(
        """<g id="front"><rect x="20" y="956" width="322" height="124" rx="12" fill="#E6AD90"/><path d="M25 998H340M90 956V1080M180 956V1080M270 956V1080"/><rect x="1610" y="924" width="290" height="156" rx="12" fill="#E6AD90"/><path d="M1615 975H1895M1660 924V1080M1760 924V1080M1850 924V1080"/></g>""",
        1920,
        1080,
    )
    for name, content in [("sky", sky), ("middle", middle), ("front", front)]:
        (IMAGES / f"mandi_{name}.svg").write_text(content, encoding="utf-8")


if __name__ == "__main__":
    create()
    print("Generated 7 local SVG assets and 3 master references.")
