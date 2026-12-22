# astrine.works

The website for [astrine](https://github.com/astrine-works). Plain HTML, CSS and JavaScript: no build step, no dependencies, no third-party requests.

Deploy the `public/` directory to any static host, at the root of the domain.

```sh
python3 -m http.server -d public 8000   # preview at http://localhost:8000
scripts/vendor.sh                       # refresh demo code from ../dynamo and ../abhi
```

The live demos run the projects' own code, copied into `public/vendor/`. The stats on the page come from each project's README, so update them together.
