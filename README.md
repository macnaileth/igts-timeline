## IGTS Timeline - Timeline application for the IGTS - IG the source plugin to visualize dates to the frontend

## Getting Started
Build the app to fit your needs as frontend app and add your build to the according WordPress Plugin (app directory).

Setup the following env variables:

NEXT_PUBLIC_TL_API_URL=<URL TO YOUR IGTS WP API ENDPOINT>/wp-json/ig-the-source/v1/dates/
NEXT_PUBLIC_TL_START_Y=<YYYY YEAR WHERE THE TIMELINE STARTS>

or, if using vite:

VITE_TL_API_URL=<URL TO YOUR IGTS WP API ENDPOINT>/wp-json/ig-the-source/v1/dates/
VITE_TL_START_Y=<YYYY YEAR WHERE THE TIMELINE STARTS>

It won't run without!

check to use the correct scripts, according to what you want to build and adjust the code.

  "scripts": {
    "dev": "vite",
    "build": "vite build",  
    "dev-next": "next dev",
    "build-next": "next build",
    "start-next": "next start",
    "lint": "eslint"
  },

## == Changelog ==

* 27.12.2026: First release

## = 1.0.0 =

* First release
