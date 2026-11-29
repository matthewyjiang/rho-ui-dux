# rho-ui-dux

A [Dux Shell](https://github.com/duxlabs-dev/dux-shell) plugin that themes
[rho-ui](https://github.com/matthewyjiang/rho-ui) from Dux's matugen palette.
Change your wallpaper or Dux theme and rho-ui follows within a moment, in both
dark and light.

The plugin is a background daemon with no UI. It writes one rho-ui theme file;
rho-ui itself knows nothing about Dux.

## Install

Needs Dux with matugen installed (Dux uses it for its own colors), and
rho-ui 0.4.0 or newer, the first version with custom themes
([install guide](https://matthewyjiang.github.io/rho-ui/guide/install)).

Clone into a temp folder first, then move the finished folder into place.
Dux reads `plugin.json` the moment a plugin folder appears; a clone straight
into the plugins folder isn't finished yet, and Dux won't try again until it
restarts.

```sh
tmp=$(mktemp -d)
git clone https://github.com/matthewyjiang/rho-ui-dux "$tmp/RhoUiDux"
mkdir -p ~/.config/dms/plugins
mv "$tmp/RhoUiDux" ~/.config/dms/plugins/RhoUiDux
dms ipc plugin-scan scan
```

Then turn it on. In Dux, open **Settings → Plugins** and turn on **rho-ui
Theme** (set Filter to All if it isn't listed). Or from a terminal:

```sh
dms ipc plugins enable rhoUiTheme
dms ipc plugin-scan status rhoUiTheme   # prints "loaded"
```

In rho-ui, open **Settings → Appearance** and pick **Dux Dark** for dark mode
and **Dux Light** for light mode. You only do this once: the names stay the
same when the palette changes, so rho-ui keeps your choice.

To update, `git -C ~/.config/dms/plugins/RhoUiDux pull`. To uninstall, turn
the plugin off, delete its folder and delete
`~/.config/rho-ui/themes/dux.json`.

## What it writes

One file, `$XDG_CONFIG_HOME/rho-ui/themes/dux.json`
(`~/.config/rho-ui/themes/dux.json` by default), in GPUI Kit's theme format.
It holds two themes:

| Theme     | Mode  | Starts from | Colors from          |
| --------- | ----- | ----------- | -------------------- |
| Dux Dark  | dark  | rho Dark    | Dux's `colors.dark`  |
| Dux Light | light | rho Light   | Dux's `colors.light` |

Each theme uses rho-ui's `extends` key, so it sets only the keys below and
takes everything else from rho's own theme.

| rho-ui key                                         | Material 3 role                                   |
| -------------------------------------------------- | ------------------------------------------------- |
| `background`                                       | `surface`                                         |
| `foreground`                                       | `on_surface`                                      |
| `muted.foreground`                                 | `on_surface_variant`                              |
| `sidebar.background`, title bar, status bar        | `surface_container_low`                           |
| `popover.background`                               | `surface_container`                               |
| `secondary.background`, `muted.background`         | `surface_container_high`                          |
| `accent.*`, `list.active.background`               | `secondary_container`, `on_secondary_container`   |
| `border`, `input.border`                           | `outline_variant`                                 |
| `ring`, `primary.*`                                | `primary`, `on_primary`                           |
| `danger.*`                                         | `error`, `on_error`                               |
| `selection.background`                             | `primary` at 30%                                  |
| `base.red` … `base.cyan`, and their `.light` forms | Dux's terminal palette (dank16 slots 1–6 and 9–14) |

Keys rho sets to the same color as one of these follow it: the title bar
follows the sidebar, tables follow lists, `chart.bearish` follows danger, and
so on.

A Dux custom theme can leave a role equal to its background. Catppuccin does
this for `outline_variant` and `surface_container_high`, which would make
borders and code blocks vanish. When that happens, the plugin uses the step
matugen's own palettes take instead: the text color at 30% over the
background for borders, 8% for raised surfaces and 11% for the selected row.

Hover and pressed colors use Material 3's state layers: 8% and 10% of the
content color over the control. Success, warning, info, scrollbars and the
other chart colors stay rho's.

Syntax colors come from the palette too: keywords from `primary`, strings from
`tertiary`, functions from `secondary`, comments from `outline`. Each is set
only when it reaches WCAG AA (4.5:1) against both the background and code
blocks (`surface_container_high`). Links follow the same rule. A color that falls short is left out, and rho's own color applies.
Material 3's `outline` often falls short, so comments usually keep rho's gray.

The file is written when Dux's palette changes, and only if its text changed.
Both modes are in the file, so switching Dux between dark and light writes
nothing. The write is atomic (a temp file, then a rename), so rho-ui never
reads half a file. If Dux has no palette (no matugen), the plugin writes
nothing.

## Why a QML daemon and not a matugen template

Dux can also render your own matugen templates on every theme change (drop-in
configs in `~/.config/matugen/dms/configs/`). This plugin doesn't use them:

- **It uses Dux's plugin API and writes nothing else.** It reads
  `Theme.matugenColors`, which Dux already parses from `dms-colors.json`. A
  template would mean writing a config into your matugen folder, which stays
  there after you remove the plugin.
- **Templates can't decide.** A matugen template fills placeholders. It can't
  check contrast and leave a key out, and it can't compute hover colors. Here
  the mapping is a plain JavaScript function that the tests run against real
  palettes.
- **Atomic writes.** Quickshell's `FileView` saves through a temp file and a
  rename, so rho-ui's folder watcher never sees a half-written file.

## Development

The mapping is `rhoTheme.js`, plain JavaScript that QML loads as a library.
The tests run it under Node (22 or later) against two real `dms-colors.json`
files in `tests/fixtures/`:

```sh
node --test tests/*.test.mjs
```

To see what the plugin would write for a palette, without Dux:

```sh
node tools/render.mjs ~/.cache/dms/dms-colors.json
```

`RhoUiTheme.qml` is the daemon: it calls the mapping when
`Theme.matugenColors` changes and saves the result.

## License

MIT
