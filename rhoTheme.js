.pragma library

// Turns Dux's matugen palette (Theme.matugenColors, the parsed
// ~/.cache/dms/dms-colors.json) into a rho-ui theme file: GPUI Kit's theme
// format, with rho-ui's `extends` key so each theme sets only what the
// palette decides and takes the rest from rho's own theme for its mode.
//
// Pure functions, no QML: RhoUiTheme.qml calls themeFile(), and the tests
// load this file in Node.

// The themes' names. rho-ui's settings remember a theme by name, so these
// never change with the wallpaper.
const DARK_NAME = "Dux Dark";
const LIGHT_NAME = "Dux Light";

// Material 3 state-layer opacities (md.sys.state.hover / pressed): a
// hovered or pressed control is its color with this much of its content
// color over it.
const HOVER = 0.08;
const PRESSED = 0.10;

// WCAG AA for body text. A syntax or link color below this against the
// background or a code block's (surface_container_high) is left out, so
// rho's own applies.
const MIN_TEXT_CONTRAST = 4.5;

// A role that must stand apart from the surface but equals it, as a Dux
// custom theme can leave it (Catppuccin's outline_variant and
// surface_container_high are its base), is on_surface at this opacity over
// the surface instead. The neutral steps are matugen's own, measured on the
// green fixture: high 0.07-0.11, highest 0.09-0.15, outline_variant
// 0.25-0.38 across both modes. Dux falls back to surface_container_high for
// a missing secondary_container, so the active row can equal the surface
// too; it takes highest's step, above a hovered row's 0.08.
const APART = {
    "surface_container_high": 0.08,
    "secondary_container": 0.11,
    "outline_variant": 0.30
};

// Selection and drop-target tints: primary at rho Dark's alphas for its own
// accent (#..4d and #..1f), in both modes. 30% is also what the selection
// was specified at.
const SELECTION = 0.30;
const DROP_TARGET = 0.12;

// The M3 roles the mapping reads. A palette missing any of them is refused.
const ROLES = ["surface", "on_surface", "on_surface_variant", "surface_container_low", "surface_container", "surface_container_high", "surface_container_highest", "secondary_container", "on_secondary_container", "outline_variant", "outline", "primary", "on_primary", "secondary", "tertiary", "error", "on_error"];

// Kit color key <- the scheme `c` (colors.dark or colors.light). Keys rho
// sets to the same color as a mapped one follow it (title bar with the
// sidebar, tables with lists, chart.bearish with danger). success,
// warning, info, overlay, scrollbars and the other chart colors keep rho's.
const COLORS = {
    "background": c => c.surface,
    "accordion.background": c => c.surface,
    "list.background": c => c.surface,
    "table.background": c => c.surface,
    "list.hover.background": c => layer(c.surface, c.on_surface, HOVER),
    "table.hover.background": c => layer(c.surface, c.on_surface, HOVER),

    "foreground": c => c.on_surface,
    "caret": c => c.on_surface,
    "popover.foreground": c => c.on_surface,
    "group_box.foreground": c => c.on_surface,
    "secondary.foreground": c => c.on_surface,
    "sidebar.foreground": c => c.on_surface,
    "tab.active.foreground": c => c.on_surface,
    "description_list.label.foreground": c => c.on_surface,

    "muted.foreground": c => c.on_surface_variant,
    "table.head.foreground": c => c.on_surface_variant,
    "tab.foreground": c => c.on_surface_variant,

    "sidebar.background": c => c.surface_container_low,
    "title_bar.background": c => c.surface_container_low,
    "status_bar.background": c => c.surface_container_low,
    "tab_bar.background": c => c.surface_container_low,
    "list.even.background": c => c.surface_container_low,
    "list.head.background": c => c.surface_container_low,
    "table.even.background": c => c.surface_container_low,
    "table.head.background": c => c.surface_container_low,

    "popover.background": c => c.surface_container,
    "group_box.background": c => c.surface_container,
    "description_list.label.background": c => c.surface_container,

    "secondary.background": c => c.surface_container_high,
    "secondary.hover.background": c => layer(c.surface_container_high, c.on_surface, HOVER),
    "secondary.active.background": c => layer(c.surface_container_high, c.on_surface, PRESSED),
    "tab.active.background": c => c.surface_container_high,
    "tab_bar.segmented.background": c => c.surface_container_high,
    "muted.background": c => c.surface_container_high,
    "skeleton.background": c => c.surface_container_high,
    "switch.background": c => c.surface_container_highest,

    "accent.background": c => c.secondary_container,
    "accent.foreground": c => c.on_secondary_container,
    "list.active.background": c => c.secondary_container,
    "list.active.border": c => c.primary,
    "table.active.background": c => c.secondary_container,
    "table.active.border": c => c.primary,
    "sidebar.accent.background": c => c.secondary_container,
    "sidebar.accent.foreground": c => c.on_secondary_container,

    "border": c => c.outline_variant,
    "input.border": c => c.outline_variant,
    "window.border": c => c.outline_variant,
    "sidebar.border": c => c.outline_variant,
    "title_bar.border": c => c.outline_variant,
    "status_bar.border": c => c.outline_variant,
    "table.row.border": c => c.outline_variant,

    "ring": c => c.primary,
    "drag.border": c => c.primary,
    "drop_target.background": c => withAlpha(c.primary, DROP_TARGET),
    "selection.background": c => withAlpha(c.primary, SELECTION),
    "primary.background": c => c.primary,
    "primary.hover.background": c => layer(c.primary, c.on_primary, HOVER),
    "primary.active.background": c => layer(c.primary, c.on_primary, PRESSED),
    "primary.foreground": c => c.on_primary,
    "sidebar.primary.background": c => c.primary,
    "sidebar.primary.foreground": c => c.on_primary,
    "slider.background": c => c.primary,
    "slider.thumb.background": c => c.on_primary,
    "progress.bar.background": c => c.primary,

    "danger.background": c => c.error,
    "danger.hover.background": c => layer(c.error, c.on_error, HOVER),
    "danger.active.background": c => layer(c.error, c.on_error, PRESSED),
    "danger.foreground": c => c.on_error,
    "chart.bearish": c => c.error
};

// Link colors <- M3 role, set only where readable().
const LINKS = {
    "link": "primary",
    "link.hover": "primary",
    "link.active": "primary"
};

// Syntax scope <- M3 role, set only where readable().
const SYNTAX = {
    "keyword": "primary",
    "string": "tertiary",
    "function": "secondary",
    "comment": "outline",
    "comment.doc": "outline"
};

// Kit's base ANSI colors <- dank16 slots: 1-6 are red..cyan, 9-14 their
// bright forms.
const BASE = {
    "red": 1,
    "green": 2,
    "yellow": 3,
    "blue": 4,
    "magenta": 5,
    "cyan": 6
};

// The theme file's text for `matugen`, Theme.matugenColors. Throws when the
// palette lacks a role or a color doesn't parse, naming which.
function themeFile(matugen) {
    const colors = matugen && matugen.colors;
    const file = {
        "name": "Dux",
        "author": "rho-ui-dux",
        "url": "https://github.com/matthewyjiang/rho-ui-dux",
        "themes": [theme(DARK_NAME, "dark", colors && colors.dark, matugen && matugen.dank16), theme(LIGHT_NAME, "light", colors && colors.light, matugen && matugen.dank16)]
    };
    return JSON.stringify(file, null, 2) + "\n";
}

// One theme: `name` in `mode`, from the M3 scheme `scheme` and Dux's
// dank16 (color0..color15, each {dark, light, default}), if there is one.
function theme(name, mode, scheme, dank16) {
    const c = checkedScheme(mode, scheme);
    const colors = {};
    for (const key in COLORS)
        colors[key] = COLORS[key](c);
    for (const key in LINKS) {
        if (readable(c[LINKS[key]], c))
            colors[key] = c[LINKS[key]];
    }
    const ansi = n => dank16 && dank16["color" + n] && dank16["color" + n][mode];
    for (const hue in BASE) {
        const normal = ansi(BASE[hue]);
        const bright = ansi(BASE[hue] + 8);
        if (isHex(normal))
            colors["base." + hue] = normal.toLowerCase();
        if (isHex(bright))
            colors["base." + hue + ".light"] = bright.toLowerCase();
    }
    const syntax = {};
    for (const scope in SYNTAX) {
        if (readable(c[SYNTAX[scope]], c))
            syntax[scope] = {
                "color": c[SYNTAX[scope]]
            };
    }
    const out = {
        "name": name,
        "mode": mode,
        "extends": mode === "dark" ? "rho Dark" : "rho Light",
        "colors": colors
    };
    if (Object.keys(syntax).length > 0)
        out.highlight = {
            "syntax": syntax
        };
    return out;
}

// `scheme`'s ROLES, lowercased and kept APART from the surface, or an error
// naming the ones missing or unreadable.
function checkedScheme(mode, scheme) {
    const bad = ROLES.filter(role => !scheme || !isHex(scheme[role]));
    if (bad.length > 0)
        throw new Error("colors." + mode + " lacks a #rrggbb color for: " + bad.join(", "));
    const out = {};
    for (const role of ROLES)
        out[role] = scheme[role].toLowerCase();
    for (const role in APART) {
        if (out[role] === out.surface)
            out[role] = layer(out.surface, out.on_surface, APART[role]);
    }
    return out;
}

// Whether text in `color` reaches MIN_TEXT_CONTRAST on both the background
// and a code block in the scheme `c`.
function readable(color, c) {
    return contrast(color, c.surface) >= MIN_TEXT_CONTRAST && contrast(color, c.surface_container_high) >= MIN_TEXT_CONTRAST;
}

function isHex(value) {
    return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value);
}

function channels(hex) {
    return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
}

function toHex(rgb) {
    return "#" + rgb.map(v => Math.round(v).toString(16).padStart(2, "0")).join("");
}

// `top` at `opacity` over the opaque `base`, as one opaque color.
function layer(base, top, opacity) {
    const b = channels(base);
    const t = channels(top);
    return toHex(b.map((v, i) => v + (t[i] - v) * opacity));
}

// `hex` with `opacity` as its alpha byte, #rrggbbaa.
function withAlpha(hex, opacity) {
    return hex + Math.round(opacity * 255).toString(16).padStart(2, "0");
}

// WCAG 2 relative luminance of an opaque #rrggbb.
function luminance(hex) {
    const [r, g, b] = channels(hex).map(v => {
        const s = v / 255;
        return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// WCAG 2 contrast ratio of two opaque colors, 1 to 21.
function contrast(a, b) {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
}
