# BlackOut

[Open the development journal](https://context-reviewer.github.io/BlackOut/) · [Explore routes](https://context-reviewer.github.io/BlackOut/#routes) · [Download a playable build](https://context-reviewer.github.io/BlackOut/#archive)

A community 6v6 Team Deathmatch map for SkillWarz, set in a water treatment plant. This public repository contains the static website, display data, playable exports and site publishing helpers. The map authoring project stays separate.

## Play

Extract both files in a download to Documents/SkillWarz/Maps. Select the matching custom Team Deathmatch map. These are B13 development exports. Please report the version, location, direction of travel and steps to reproduce any problems in [Issues](https://github.com/Context-Reviewer/BlackOut/issues).

## Preview

Run `python -m http.server 8080 --directory site --bind 127.0.0.1` and visit http://127.0.0.1:8080/. The site uses relative links and needs an HTTP server to fetch its data.

## Update the journal

1. Finish the B13 export, matched renders and static route audit in a separate release folder. Keep the source folder outside this checkout.
2. Install Pillow locally and run `python tools/import_release.py PATH_TO_RELEASE VERSION` using a new dotted version. The helper checks the export hash and route results, converts the five comparison pairs to WebP, extracts route data and packages just the named GLB and SWM. The public GLB contains the geometry and textures needed to play.
3. Prepend an entry in site/releases.json with a short summary, the previous version, notes and view labels. Update the feedback log and any changed map coordinates in site/app.js. The plan assumes the existing coordinate system, eight sightline samples and 13 surface destinations.
4. Run `python tools/check.py`, preview the site and inspect the staged files. Pushing to main runs validation and deploys only site/ through GitHub Actions.

Route times assume constant movement on a sampled surface graph. They exclude jumps, ladders and the underground passage. Geometry checks cannot predict frame rate or match balance.

Fonts are self-hosted with their respective licenses in site/fonts. This is an independent community project.
