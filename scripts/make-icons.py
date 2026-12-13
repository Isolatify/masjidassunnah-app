"""Build the app icon set from the supplied artwork.

The source is a white emblem on a green field. The emblem is turned into a
soft-edged white mask so Android can place it on its own adaptive background,
and so the splash screen shows the mark without the square.
"""

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "assets" / "icon-source.jpg"
IMAGES = ROOT / "assets" / "images"

def emblem_mask(source: Image.Image) -> Image.Image:
    """White where the artwork is light, transparent where it is green."""
    rgb = source.convert("RGB")
    mask = Image.new("L", rgb.size, 0)
    pixels = rgb.load()
    out = mask.load()
    width, height = rgb.size
    for y in range(height):
        for x in range(width):
            r, g, b = pixels[x, y]
            low = min(r, g, b)
            if low <= 150:
                continue
            alpha = int(min(255, (low - 150) * 255 / 80))
            out[x, y] = alpha

    white = Image.new("RGBA", rgb.size, (255, 255, 255, 255))
    white.putalpha(mask)
    return white


def main() -> None:
    IMAGES.mkdir(parents=True, exist_ok=True)
    source = Image.open(SOURCE)

    # iOS and the web use the artwork exactly as supplied.
    icon = source.convert("RGB").resize((1024, 1024), Image.LANCZOS)
    icon.save(IMAGES / "icon.png", "PNG")

    source.convert("RGB").resize((64, 64), Image.LANCZOS).save(
        IMAGES / "favicon.png", "PNG"
    )

    mark = emblem_mask(source)

    # Adaptive icon: the emblem sits inside the safe zone, green comes from
    # `android.adaptiveIcon.backgroundColor`.
    scaled = mark.resize((820, 820), Image.LANCZOS)
    foreground = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
    foreground.alpha_composite(scaled, ((1024 - 820) // 2, (1024 - 820) // 2))
    foreground.save(IMAGES / "android-icon-foreground.png", "PNG")

    # Splash: the same mark, sized for the 220pt image in app.json.
    splash = mark.resize((760, 760), Image.LANCZOS)
    canvas = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
    canvas.alpha_composite(splash, ((1024 - 760) // 2, (1024 - 760) // 2))
    canvas.save(IMAGES / "splash-icon.png", "PNG")


if __name__ == "__main__":
    main()
