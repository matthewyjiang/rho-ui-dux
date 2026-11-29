# Fixtures

Real `~/.cache/dms/dms-colors.json` files, as Dux renders them from
`quickshell/matugen/templates/dank.json` (same keys: `colors.dark`,
`colors.light` with every M3 role, and `dank16` with `dark`/`light`/`default`
per slot). Taken unchanged from public dotfiles:

- `green.json`: a wallpaper (dynamic) palette, from
  [Lcarv20/env-linux](https://github.com/Lcarv20/env-linux/blob/master/system/dms/dms-colors.json).
- `catppuccin.json`: Catppuccin as a Dux custom theme, which Dux also renders
  through matugen, from
  [MichaelVessia/nixos-config](https://github.com/MichaelVessia/nixos-config/blob/master/modules/programs/dms/config/dms-colors.json).
  Its light secondary and tertiary fail 4.5:1 on its surface, which the
  tests use.
