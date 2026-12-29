<p align="center">
  <img src="assets/banner.svg" width="100%" alt="GNOME Shell Tweaks — Small Extensions for GNOME Shell 51" />
</p>

Two crisp, single-purpose **GNOME Shell 51** extensions that polish daily overview interactions without pulling in a massive tweak suite.

---

## Included Extensions

| Extension | What it does |
| --- | --- |
| [**`overview-rainbow-close@voidnode`**](overview-rainbow-close@voidnode/) | Adds animated rainbow close buttons on the active workspace in the Activities overview. |
| [**`web-app-search-first@voidnode`**](web-app-search-first@voidnode/) | Surfaces matching Brave & browser-installed web apps ahead of native apps in overview/app-drawer search (preserving group order; `Kitty` stays above web apps). Uses GNOME 51's `AppSearchProvider` and `InjectionManager` cleanly — disabling restores original ranking. |

---

## Install

```sh
git clone https://github.com/ScaraMouche-Wanderer/gnome-shell-tweaks.git
cd gnome-shell-tweaks

mkdir -p ~/.local/share/gnome-shell/extensions
cp -r overview-rainbow-close@voidnode web-app-search-first@voidnode ~/.local/share/gnome-shell/extensions/
```

Sign out and back in once, then enable either extension in **Extension Manager** (or via `gnome-extensions enable <uuid>`).

---

## Larger Companion Extensions

- `latto-shell@voidnode` lives in [**latto-studio**](https://github.com/ScaraMouche-Wanderer/latto-studio)
- `dock-flow@local` lives in [**dock-studio**](https://github.com/ScaraMouche-Wanderer/dock-studio)
- `sideclick@local` lives in [**sideclick**](https://github.com/ScaraMouche-Wanderer/sideclick)
