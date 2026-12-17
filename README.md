# TerraAstra

An astrophotography gallery built with Astro and React. Browse images by catalog (Messier, NGC, IC, and others), look up object details from SIMBAD and the Astronomy API, and check the moon phase for a location and date.

## Tech stack

- Astro 6 with React 19 islands
- Tailwind CSS 4
- TypeScript
- bcryptjs (upload password hashing), probe-image-size (image dimensions), tsparticles (background)

## Requirements

- Node.js 22.23.4 or newer

## Setup

```sh
npm install
```

Create a `.env` file in the project root. It is gitignored, so keep your values there and never commit them:

```sh
API_ID=your-astronomy-api-id
API_SECRET=your-astronomy-api-secret
UPLOAD_PASSWORD_HASH=your-bcrypt-hash
```

- `API_ID` and `API_SECRET` are the Astronomy API credentials used for object info and moon phase lookups.
- `UPLOAD_PASSWORD_HASH` is the bcrypt hash that protects the upload form. Generate it with:

```sh
node generate-password-hash.mjs "your-password-here"
```

Restart the dev server after changing `.env`.

## Commands

All commands are run from the project root:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts the dev server at `localhost:4321`        |
| `npm run build`           | Builds the production site to `./dist/`          |
| `npm run preview`         | Previews the production build locally            |
| `npm run astro ...`       | Runs Astro CLI commands such as `astro check`    |

## Uploads

- Accepted formats are JPEG, PNG, WebP, and TIFF, up to 50 MB. The server checks the file's actual content, not only its declared type.
- Images are saved to `public/images/`, and their metadata is stored in `public/images/index.json`. Both are gitignored, so back them up separately.

## Project structure

```text
src/
├── assets/fonts/   Font files used by the Astro font config
├── components/     React components (gallery, upload form, modals, widgets)
├── layouts/        Astro layouts
├── lib/            Shared logic: API clients, caching, image storage, types
└── pages/
    ├── api/        Server routes (object info, moon phase, upload, password check, cache)
    └── index.astro Main page
public/             Static files, including runtime-generated images
```
