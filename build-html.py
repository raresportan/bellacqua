import argparse
import base64
from pathlib import Path
import shutil


ROOT = Path(__file__).resolve().parent
SOURCES = ("city", "paint", "lagoon", "hud", "navy", "fleet", "services", "play")
FONTS = (("Title", "cormorant"), ("Label", "josefin"), ("Prose", "alegreya"))
PAGE = '''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Bellacqua</title>
<style>
{fonts}
body{{margin:0;background:#56c6c1;overflow:hidden;-webkit-user-select:none}}
canvas{{display:block;width:100vw;height:100vh}}
</style>
</head>
<body>
{loading_screen}
<canvas></canvas>
<script>window.onerror=(message,url,line)=>window.report=message+" "+line</script>
{game_script}
</body>
</html>
'''


def font_css(browser):
    rules = []
    for family, prefix in FONTS:
        font = next((ROOT / "fonts").glob(f"{prefix}*.woff2"))
        if browser:
            source = f"fonts/{font.name}"
        else:
            source = "data:font/woff2;base64," + base64.b64encode(font.read_bytes()).decode()
        rules.append(f'@font-face{{font-family:{family};src:url("{source}") format("woff2")}}')
    return "\n".join(rules)


def main():
    parser = argparse.ArgumentParser(description="Build the Bellacqua game page.")
    parser.add_argument("output", type=Path)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--browser", action="store_true")
    mode.add_argument("--test-source", type=Path)
    args = parser.parse_args()

    scripts = [(ROOT / "src" / f"{name}.js").read_text(encoding="utf-8") for name in SOURCES]
    if args.test_source:
        scripts.append(args.test_source.read_text(encoding="utf-8"))
    script = "\n".join(scripts)

    args.output.parent.mkdir(parents=True, exist_ok=True)
    if args.browser:
        directory = args.output.parent
        shutil.copytree(ROOT / "fonts", directory / "fonts", dirs_exist_ok=True)
        shutil.copyfile(ROOT / "web" / "loading.js", directory / "loading.js")
        (directory / "game.js").write_text(script, encoding="utf-8")
        loading_screen = (ROOT / "web" / "loading.html").read_text(encoding="utf-8")
        game_script = ""
    else:
        loading_screen = ""
        game_script = f"<script>{script}</script>"

    args.output.write_text(
        PAGE.format(fonts=font_css(args.browser), loading_screen=loading_screen, game_script=game_script),
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
