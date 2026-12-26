# Anchorlane website

The public page for [Anchorlane](https://github.com/anchor-lane/anchorlane), at
<https://anchor-lane.github.io>. React and Vite, with no backend.

```bash
pnpm install
pnpm dev      # work on it
pnpm build    # type-check and build into dist/
```

Every push to `main` is deployed to GitHub Pages by `.github/workflows/deploy.yml`.

- Words, numbers and the preview's naming rules are in `src/content.ts`. The numbers come from
  [docs/metrics.md](https://github.com/anchor-lane/anchorlane/blob/main/docs/metrics.md); change them there first.
- Screenshots are in `src/img/`, the demo video in `public/media/`.

## License

Not open source: ask for permission before you reuse this site or Anchorlane. See [LICENSE](LICENSE).
