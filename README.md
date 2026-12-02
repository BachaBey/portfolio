# Mohamed Amine Bacha · Portfolio

**Live:** https://mohamedaminebacha.vercel.app

Personal portfolio built from scratch with React, Vite and Three.js. Light and dark mode, fully responsive.

- **Particle hero:** a robot arm made of particles that follows the cursor, with three cubes you can grab, throw and stack. As you scroll, the particles morph into a sphere, a chip, a trophy and a galaxy.
- **Project close-ups:** a gallery with the problem, what I built and the result for each project.
- **Lab terminal:** press <kbd>`</kbd> (or the `>_` button) and type `help`. A few hidden commands are in there too.
- **Sound design:** optional, off by default.
- **Custom 404 page** and a link preview card (`public/og.png`) for LinkedIn, WhatsApp and others.

## Run locally
    npm install
    npm run dev        # http://localhost:5173

## Edit content
Everything (text, jobs, clubs, awards, projects, links) is in `src/data.js`.

- **Photo:** `public/photo.webp` (portrait, 4:5 looks best) and `public/avatar.webp`.
- **Project screenshots:** `public/projects/`; each project's `media` in `src/data.js` points to them.
- **Award photos:** `public/wins/`.
- **Resume:** replace `public/Mohamed_Amine_Bacha_Resume.pdf` when it changes.
- **Site address:** `VITE_SITE_URL` in `.env`, used by the link preview card. Rebuild after changing it.

## Deploy
Hosted on Vercel. From this folder: `npx vercel deploy --prod`.
It also works on Netlify or GitHub Pages: build with `npm run build` and publish the `dist` folder (the config uses relative paths).
