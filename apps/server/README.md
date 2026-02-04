# Server

# Envirionment Variables

The app relies on a `.env` file to handle different settings in different environments.
To get the app running on staging or production builds you need to override the `.env` file in the ci and place it in the `dist/assets` directory.

## Code Quality

The project gets scanned via sonarcloud on every push oder pull-request and needs to have at leas 80% of the new code get covered to pass the quality gate.

## Swagger

The project uses swagger from the [shared-nest project](./libs/shared-nest/README.md).

# Prerequirements

Install ffmpeg

```bash
    brew install ffmpeg
```

## How to run

To start the application simply run from the root of the repository

```bash
npx nx run server:development
```
