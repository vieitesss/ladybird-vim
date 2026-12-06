# ladybird-vim

Vimium-style keyboard control for [Ladybird](https://ladybird.org)'s terminal
mode. Scroll, follow links with hints, search the page and open URLs without
leaving the keyboard.

Ladybird has no extension system. `ladybird-vim` starts Ladybird with
`--headless=terminal` and its DevTools server on a free localhost port, then
injects `vimium.js` into every page that loads.

## Requirements

- Ladybird with terminal mode (`ladybird --headless=terminal`)
- A terminal that supports the kitty graphics protocol, such as kitty or Ghostty
- Python 3

## Install

With Homebrew:

```sh
brew install vieitesss/tap/ladybird-vim
```

From source:

```sh
git clone https://github.com/vieitesss/ladybird-vim
ln -s "$PWD/ladybird-vim/ladybird-vim" ~/.local/bin/ladybird-vim
```

Keep `vimium.js` next to the `ladybird-vim` script. The launcher follows
symlinks to find it.

## Usage

```sh
ladybird-vim https://example.com
```

Arguments are passed through to Ladybird. Use them to set the viewport size:

```sh
ladybird-vim --window-width 1280 --window-height 800 --device-pixel-ratio 2 https://example.com
```

`ladybird-vim` looks for Ladybird in this order:

1. The `LADYBIRD` environment variable
2. `ladybird` or `Ladybird` on `PATH`
3. `/Applications/Ladybird.app/Contents/MacOS/ladybird`

## Keys

| Keys | Action |
|---|---|
| `j` `k` | Scroll down / up |
| `h` `l` | Scroll left / right |
| `d` `u` | Half page down / up |
| `gg` `G` | Go to top / bottom |
| `H` `L` | History back / forward |
| `r` | Reload |
| `f` | Show hints for links, buttons and inputs |
| `gi` | Focus the first text input |
| `o` | Open a URL, or search DuckDuckGo |
| `/` | Find in page |
| `n` `N` | Next / previous match |
| `Esc` | Leave a text input, close hints or the prompt |

Ctrl and Alt combinations stay with Ladybird: `ctrl-l` opens the URL bar,
`ctrl-r` reloads, `alt-←` / `alt-→` move through history and `ctrl-q` quits.

## Limitations

- One tab. Hints open links in the current tab.
- Hints do not reach elements inside iframes.
- If injection fails, pages load without the keys. Errors go to
  `ladybird-vim.log` in the system temporary directory.

## Security

While Ladybird runs, its DevTools server listens on `127.0.0.1`. Any process
running as your user can connect to it and run JavaScript in your open pages.
`ladybird-vim` holds the only connection Ladybird accepts, which limits this
but does not remove it.

## License

[MIT](LICENSE)
