# ladybird-vim

> [!IMPORTANT]
> ladybird-vim moved into [ladybird-mux](https://github.com/vieitesss/ladybird-mux).
> This repository is archived.

To keep the same keys, install ladybird-mux and set `vim = true` in
`~/.config/ladybird-mux/config.toml`:

```sh
brew install vieitesss/tap/ladybird-mux
```

```toml
vim = true
```

Pass your old `ladybird-vim` options to `ladybird-mux`, or save them in the
config file:

```toml
args = ["--window-width", "1280", "--window-height", "800", "--device-pixel-ratio", "2"]
vim = true
```

`brew upgrade` replaces the `ladybird-vim` formula with `ladybird-mux`.

## License

[MIT](LICENSE)
