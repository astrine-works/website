// Live demo of dynamo's JavaScript rewriter (vendor/dynamo/js.js).
import { rewriteJs, unrewriteJs } from './vendor/dynamo/js.js';

const SAMPLES = {
	location: `if (location.hostname !== 'example.com') {
  top.location.href = 'https://example.com/';
}
console.log(window.location.origin);`,
	messages: `frame.contentWindow.postMessage({ hello: true }, '*');
addEventListener('message', (e) => e.source.postMessage('hi', e.origin));`,
	minified: `var w=window,k="loca"+"tion";w[k].assign("/next");eval(payload)`,
	untouched: `// "location" in strings and comments is left alone
const note = "set your location";
const user = { location: 'Earth', top: 10 };
export const add = (a, b) => a + b;`,
};

const input = document.getElementById('js-in');
const output = document.querySelector('#js-out code');
const stats = document.getElementById('js-stats');
const chips = document.querySelectorAll('#rewriter [data-sample]');

function run() {
	const source = input.value;
	const start = performance.now();
	const result = rewriteJs(source);
	const ms = performance.now() - start;

	// dynamo's inserted names all start with $dy$; highlight them
	const parts = result.split(/(\/\*\$dy\$.*?\*\/|\$dy\$[\w$]*)/);
	output.replaceChildren(...parts.map((part, i) => {
		if (i % 2 === 0) return part;
		const mark = document.createElement('mark');
		mark.textContent = part;
		return mark;
	}));

	const time = ms < 0.1 ? 'under 0.1 ms' : `${ms.toFixed(1)} ms`;
	stats.textContent = result === source
		? `Nothing to change: the very same string comes back. ${time}.`
		: `Rewritten in ${time}. ${unrewriteJs(result) === source ? 'Reverses back to your exact source.' : 'Does not reverse cleanly: please report this!'}`;
}

function load(name) {
	input.value = SAMPLES[name];
	for (const chip of chips) chip.setAttribute('aria-pressed', chip.dataset.sample === name);
	run();
}

for (const chip of chips) chip.addEventListener('click', () => load(chip.dataset.sample));
input.addEventListener('input', () => {
	for (const chip of chips) chip.setAttribute('aria-pressed', 'false');
	run();
});
load('location');
