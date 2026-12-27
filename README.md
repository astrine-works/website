# astrine.works

The website for [astrine](https://github.com/astrine-works). Plain HTML, CSS and JavaScript: no build step, no dependencies, no third-party requests.

Deploy the `public/` directory to any static host, at the root of the domain.

```sh
python3 -m http.server -d public 8000   # preview at http://localhost:8000
scripts/vendor.sh                       # refresh demo code from ../dynamo and ../abhi
node scripts/people.mjs                 # refresh the People section from GitHub
```

The People section is generated: an [hourly workflow](.github/workflows/people.yml) lists everyone who has committed to a project repository, copies their avatars into `public/assets/avatars/`, and commits any changes. Edits between the `people` markers in `index.html` are overwritten.

The live demos run the projects' own code, copied into `public/vendor/`. The Wyvern picture is `docs/images/fleet.png` from its repository, made by its `scripts/screenshot.ts`. The stats for dynamo and abhi come from their READMEs, and Wyvern's from its README, `package.json`, `scripts/fixtures.ts` and the size of its npm tarball, so update them together.
