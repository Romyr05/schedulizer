# Schedulizer

Turn a screenshot of your class schedule into a phone wallpaper.

**Try it: [schedulizer-delta.vercel.app](https://schedulizer-delta.vercel.app)**

1. **Upload** a screenshot of your schedule, or start blank.
2. **Edit** the classes. Missing details are yellow and overlapping classes are red.
3. **Choose** one of five templates.
4. **Download** it as a JPG.

Your image is read in your browser and is never uploaded to a server.

## Example schedules

**From this screenshot** (made-up classes, [try it yourself](docs/examples/input.png)):

![Class list with subject, section, units and schedule columns](docs/examples/input.png)

**To any of these:**

| Red | Cream | Warm |
| --- | --- | --- |
| ![Red template](docs/examples/red.jpg) | ![Cream template](docs/examples/cream.jpg) | ![Warm template](docs/examples/warm.jpg) |

| Blue list | Plain grid |
| --- | --- |
| ![Blue list template](docs/examples/blue.jpg) | ![Plain grid template](docs/examples/grid.jpg) |

## What it can read

Lists with one subject per row, `Subject` and `Schedule` headers, and lines like
`M Th 08:00-09:00 Lec Room 105`. For other layouts, start blank and type your classes in.

If there is no AM or PM, start times from 1:00 to 6:59 are read as PM.

## Run it locally

You need [Node.js](https://nodejs.org) 24 and [pnpm](https://pnpm.io) 12.

```bash
git clone https://github.com/Romyr05/schedulizer.git
cd schedulizer/client
pnpm install
pnpm dev
```

| Command | What it does |
| --- | --- |
| `pnpm test` | Runs the tests |
| `pnpm lint` / `pnpm lint:fix` | Finds / fixes code problems |
| `pnpm format:check` / `pnpm format` | Checks / fixes formatting |
| `pnpm build` | Builds the site into `client/dist` |

Built with React, Vite, TanStack Router and Query, shadcn/ui, Tailwind CSS and
[PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR).

## Deployment

GitHub Actions checks formatting, lint, tests and the build on every pull request and on `main`.
Vercel deploys `main` through its own GitHub connection.

To deploy from GitHub Actions instead, so `main` only goes live after the checks pass:

1. In the repository, open **Settings > Secrets and variables > Actions**.
2. Add the secret `VERCEL_TOKEN`, created in your Vercel account settings.
3. Add the variables `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID`. Run `vercel link` to get both from
   `.vercel/project.json`.
4. In the Vercel project, disconnect the Git repository so it doesn't deploy twice.

## License

[MIT](LICENSE). The PaddleOCR models are under Apache 2.0 and the fonts are under the SIL Open Font
License.
