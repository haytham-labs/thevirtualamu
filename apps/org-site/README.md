# Haytham Labs

This is a standalone, dependency-free static site for the Haytham Labs
organization. It lives alongside The Virtual AMU and does not change the
existing application.

## Deploy to Netlify

The repository-root `netlify.toml` sets `apps/org-site` as the Netlify base
directory and publishes its `public` folder. Connect this repository to a
Netlify site and deploy the `main` branch; no environment variables or build
plugins are required.

To preview locally, serve the `public` directory with any static file server.
