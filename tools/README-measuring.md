# Measuring anything that depends on text size

Every measurement of a label, a chip, a table cell or a line of text in a browser harness must be
taken with **Roboto** as the resolved font. Not because Roboto is prettier, but because it is the
font the phone actually draws with, and the numbers are worthless in any other font.

## Why this is written down

On 2026-12-23 `tools/measure_edges.js` reported **22 labels past their canvas** on the figure pack
that its author had measured at **0**. Both runs used the same script and the same widths. The
difference was the font: the figure CSS asks for

    system-ui, -apple-system, Segoe UI, Noto Sans Arabic, DejaVu Sans

and on this machine `system-ui`, `Segoe UI` and `sans-serif` all resolved to **DejaVu Sans**, which
is much wider than the Roboto an Android WebView picks. With Roboto the same four lectures measured
**0 past canvas**. The "failures" were the harness, not the artwork.

## How the harness is set up

    mkdir -p ~/.fonts && cd ~/.fonts
    curl -sL -o Roboto-Regular.ttf \
      https://github.com/googlefonts/roboto-2/raw/main/src/hinted/Roboto-Regular.ttf
    fc-cache -f

    mkdir -p ~/.config/fontconfig
    cat > ~/.config/fontconfig/fonts.conf <<'XML'
    <?xml version="1.0"?>
    <!DOCTYPE fontconfig SYSTEM "fonts.dtd">
    <fontconfig>
      <alias binding="same"><family>system-ui</family><prefer><family>Roboto</family></prefer></alias>
      <alias binding="same"><family>Segoe UI</family><prefer><family>Roboto</family></prefer></alias>
      <alias binding="same"><family>sans-serif</family><prefer><family>Roboto</family></prefer></alias>
    </fontconfig>
    XML
    fc-cache -f

## Check before trusting a number

    fc-match system-ui        # must print Roboto-Regular.ttf
    fc-match sans-serif       # must print Roboto-Regular.ttf
    fc-match "Noto Sans Arabic"

If any of them answers DejaVu Sans, the measurement you are about to take is not the phone's, and
it must not be reported as one.
