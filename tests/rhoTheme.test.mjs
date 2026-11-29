import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { loadQmlScript } from "./qml-script.mjs";

const rhoTheme = loadQmlScript(new URL("../rhoTheme.js", import.meta.url));

// Real dms-colors.json files, rendered by Dux from matugen/templates/dank.json
// (see fixtures/README.md).
function fixture(name) {
    return JSON.parse(readFileSync(new URL(`fixtures/${name}.json`, import.meta.url), "utf8"));
}
const palettes = { green: fixture("green"), catppuccin: fixture("catppuccin") };

// The written file, parsed, and its theme for `mode`.
function rendered(palette, mode) {
    const file = JSON.parse(rhoTheme.themeFile(palette));
    return file.themes.find(theme => theme.mode === mode);
}

// The mapping as specified: Kit key <- M3 role.
const SPEC = {
    "background": "surface",
    "foreground": "on_surface",
    "muted.foreground": "on_surface_variant",
    "sidebar.background": "surface_container_low",
    "popover.background": "surface_container",
    "secondary.background": "surface_container_high",
    "list.active.background": "secondary_container",
    "accent.background": "secondary_container",
    "accent.foreground": "on_secondary_container",
    "border": "outline_variant",
    "input.border": "outline_variant",
    "ring": "primary",
    "primary.background": "primary",
    "primary.foreground": "on_primary",
    "danger.background": "error",
    "danger.foreground": "on_error"
};

test("the file holds Dux Dark and Dux Light, each extending rho's theme for its mode", () => {
    for (const palette of Object.values(palettes)) {
        const file = JSON.parse(rhoTheme.themeFile(palette));
        const heads = file.themes.map(({ name, mode, extends: base }) => ({ name, mode, base }));
        assert.deepEqual(heads, [
            { name: "Dux Dark", mode: "dark", base: "rho Dark" },
            { name: "Dux Light", mode: "light", base: "rho Light" }
        ]);
    }
});

for (const [paletteName, palette] of Object.entries(palettes)) {
    for (const mode of ["dark", "light"]) {
        const scheme = palette.colors[mode];
        const theme = rendered(palette, mode);

        test(`${paletteName} ${mode}: the mapped keys take their M3 roles`, () => {
            for (const [key, role] of Object.entries(SPEC)) {
                // Roles left equal to the surface are checked below.
                if (role === "surface" || scheme[role] !== scheme.surface)
                    assert.equal(theme.colors[key], scheme[role], key);
            }
            assert.equal(theme.colors["selection.background"], scheme.primary + "4d", "primary at 30%");
        });

        test(`${paletteName} ${mode}: base ANSI colors come from dank16, bright ones from 9-14`, () => {
            assert.equal(theme.colors["base.red"], palette.dank16.color1[mode]);
            assert.equal(theme.colors["base.red.light"], palette.dank16.color9[mode]);
            assert.equal(theme.colors["base.cyan"], palette.dank16.color6[mode]);
            assert.equal(theme.colors["base.cyan.light"], palette.dank16.color14[mode]);
        });

        test(`${paletteName} ${mode}: every mapped key is set, to #rrggbb or #rrggbbaa`, () => {
            for (const key of Object.keys(rhoTheme.COLORS))
                assert.match(theme.colors[key] ?? "unset", /^#[0-9a-f]{6}([0-9a-f]{2})?$/, key);
            for (const style of Object.values(theme.highlight?.syntax ?? {}))
                assert.match(style.color, /^#[0-9a-f]{6}$/);
        });
    }
}

// Which syntax scopes pass 4.5:1 on both the surface and a code block,
// from the fixtures' contrast ratios (keyword/primary, string/tertiary,
// function/secondary, comment/outline).
const SYNTAX_SET = {
    // outline 4.21 dark, 4.06 light on the surface
    "green dark": ["keyword", "string", "function"],
    "green light": ["keyword", "string", "function"],
    // outline 3.36 dark; light: tertiary, secondary 2.81 on the surface,
    // primary 4.79 on the surface but 4.45 on a code block (#e6e9ef)
    "catppuccin dark": ["keyword", "string", "function"],
    "catppuccin light": []
};

test("a role a custom theme leaves equal to the surface stands apart from it", () => {
    // Catppuccin dark: surface #1e1e2e, on_surface #cdd6f4, and
    // outline_variant and surface_container_high both #1e1e2e.
    const colors = rendered(palettes.catppuccin, "dark").colors;
    assert.equal(colors.border, "#535569", "on_surface at 30%");
    assert.equal(colors["secondary.background"], "#2c2d3e", "on_surface at 8%");
    // Roles that differ from the surface are kept, even when darker.
    assert.equal(colors["sidebar.background"], "#181825");

    // Dux falls back to surface_container_high for a missing
    // secondary_container, so the active row can equal the surface too.
    const palette = structuredClone(palettes.catppuccin);
    palette.colors.dark.secondary_container = "#1e1e2e";
    assert.equal(rendered(palette, "dark").colors["list.active.background"], "#313244", "on_surface at 11%");
});

test("a syntax color is set only where it passes WCAG AA on the background and a code block", () => {
    for (const [label, scopes] of Object.entries(SYNTAX_SET)) {
        const [paletteName, mode] = label.split(" ");
        const theme = rendered(palettes[paletteName], mode);
        assert.deepEqual(Object.keys(theme.highlight?.syntax ?? {}), scopes, label);
        if (scopes.length > 0)
            assert.equal(theme.highlight.syntax.keyword.color, palettes[paletteName].colors[mode].primary, label);
    }
});

test("a comment color that passes is set, for doc comments too", () => {
    const palette = structuredClone(palettes.green);
    palette.colors.dark.outline = "#a0a39a"; // 7.5:1 on #0d0f09
    const syntax = rendered(palette, "dark").highlight.syntax;
    assert.equal(syntax.comment.color, "#a0a39a");
    assert.equal(syntax["comment.doc"].color, "#a0a39a");
});

test("a link color that fails AA is left to rho", () => {
    assert.equal(rendered(palettes.green, "light").colors.link, palettes.green.colors.light.primary);
    // primary 4.45:1 on a code block
    assert.equal(rendered(palettes.catppuccin, "light").colors.link, undefined);
});

test("the text depends only on the palette, so a mode switch writes nothing", () => {
    const asDark = { ...palettes.green, mode: "dark" };
    const asLight = { ...palettes.green, mode: "light" };
    assert.equal(rhoTheme.themeFile(asDark), rhoTheme.themeFile(asLight));
    assert.notEqual(rhoTheme.themeFile(palettes.green), rhoTheme.themeFile(palettes.catppuccin));
});

test("without dank16 the base colors are rho's", () => {
    const { dank16, ...palette } = palettes.green;
    const set = Object.keys(rendered(palette, "dark").colors).filter(key => key.startsWith("base."));
    assert.deepEqual(set, []);
});

test("a palette missing a role is refused, naming it", () => {
    const palette = structuredClone(palettes.green);
    delete palette.colors.light.secondary_container;
    palette.colors.light.primary = "red";
    assert.throws(() => rhoTheme.themeFile(palette), /colors\.light lacks a #rrggbb color for: secondary_container, primary/);
    assert.throws(() => rhoTheme.themeFile({}), /colors\.dark lacks/);
});

test("contrast is WCAG 2's ratio", () => {
    assert.equal(rhoTheme.contrast("#000000", "#ffffff"), 21);
    assert.equal(rhoTheme.contrast("#777777", "#777777"), 1);
    assert.equal(rhoTheme.contrast("#767676", "#ffffff").toFixed(2), "4.54");
});
