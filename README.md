# Global Americas Data Library

Portfolio display copy of a React, TypeScript, Firebase, and Node application
for browsing, uploading, and managing research datasets.

This repository is a standalone interview artifact. It is not connected to the
original organization remote and does not include the original Git history.

## What this project shows

- A searchable public dataset library built with React, TypeScript, Vite, and
  Material UI.
- Dataset detail views with CSV preview support.
- Admin-facing dataset creation and editing workflows.
- Firebase-backed authentication and fallback data access.
- A Node/Express backend structure for API-backed content management.
- GitHub Pages deployment for a live portfolio demo.

## Interview talking points

Use this section to describe your own contributions in first person before you
share the repo. Good prompts:

- Which screens or flows did you build or improve?
- Which bugs did you fix?
- What design or implementation decisions did you make?
- What would you change if you rebuilt this project now?

Draft contribution summary:

> I worked on the Global Americas data library, a web app for making research
> datasets easier to browse and manage. My work focused on turning project
> requirements into usable React interfaces, connecting dataset metadata to the
> app experience, and making the project easier to demo and discuss.

## Run locally

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`.

## Build

```bash
cd frontend
npm run build
```

## Deploy

This copy includes a GitHub Actions workflow for GitHub Pages. After pushing to
your own repository, open the repository settings and set Pages to deploy from
GitHub Actions.

If the app is published from a repository page, the Vite base path is detected
from `GITHUB_REPOSITORY` during the Pages build.
