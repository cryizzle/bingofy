# Configurable Bingo

A static 5x5 bingo page for GitHub Pages. Add 24 entries in the config file, and the center square is automatically set to `FREE SPACE`. Board order, marked boxes, and completed bingo lines are saved in `localStorage`.

## Customize

Edit [config/bingo-config.js](config/bingo-config.js):

- `headerImage.src`: path to the header image.
- `headerImage.alt`: accessible image label.
- `title`: main bingo title.
- `colors`: theme hex codes and confetti colors.
- `entries`: the 24 randomized bingo entries.
- `boardId`: change this when you want users to get a fresh saved board after changing entries.

To use your own image, add it to `assets/` and update:

```js
headerImage: {
  src: "assets/your-image.png",
  alt: "Your image description"
}
```

## Local use

Run a static server from this folder:

```bash
python3 -m http.server 4173
```

Then open:

```text
http://localhost:4173/
```

## GitHub Pages

1. Create a GitHub repository.
2. Push these files to the repository root.
3. In GitHub, go to **Settings > Pages**.
4. Set **Source** to **Deploy from a branch**.
5. Select the `main` branch and `/ (root)`, then save.

The page will be available at:

```text
https://<your-github-username>.github.io/<repo-name>/
```
