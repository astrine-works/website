// Live demo of abhi's proof of work (vendor/abhi). Workers grind the
// sub-puzzles; this thread then re-checks each answer the way a server would.
import { createScrypt, leadingZeroBits, powInput } from './vendor/abhi/pow.js';

// abhi's defaults
const N = 1024;
const R = 1;
const COUNT = 16;

const panel = document.getElementById('pow');
const button = document.getElementById('pow-run');
const radios = panel.querySelectorAll('input[name=bits]');
const status = document.getElementById('pow-status');
const hashesOut = document.getElementById('pow-hashes');
const timeOut = document.getElementById('pow-time');
const workersOut = document.getElementById('pow-workers');

const threads = Math.min(navigator.hardwareConcurrency || 2, 4);
workersOut.textContent = threads;

// one arc per sub-puzzle
const segments = Array.from({ length: COUNT }, (_, i) => {
	const point = (turn) => {
		const a = (turn / COUNT) * Math.PI * 2 - Math.PI / 2;
		return `${(60 + 52 * Math.cos(a)).toFixed(2)} ${(60 + 52 * Math.sin(a)).toFixed(2)}`;
	};
	const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
	path.setAttribute('d', `M${point(i + 0.2)}A52 52 0 0 1 ${point(i + 0.8)}`);
	document.getElementById('pow-segments').append(path);
	return path;
});

function solve(seed, bits, onProgress) {
	return new Promise((resolve, reject) => {
		const workers = [];
		const nonces = new Array(COUNT);
		const attempts = new Array(COUNT).fill(0);
		let next = 0;
		let solved = 0;
		const stop = () => workers.forEach((w) => w.terminate());
		const give = (w) => {
			if (next < COUNT) w.postMessage({ seed, i: next++, bits, N, r: R });
		};
		for (let t = 0; t < threads; t++) {
			const worker = new Worker(new URL('./demo-abhi-worker.js', import.meta.url), { type: 'module' });
			workers.push(worker);
			worker.onerror = (e) => {
				stop();
				reject(new Error(e.message || 'the solver worker failed to start'));
			};
			worker.onmessage = ({ data }) => {
				attempts[data.i] = data.attempts;
				const done = data.nonce !== undefined;
				if (done) {
					nonces[data.i] = data.nonce;
					segments[data.i].classList.add('done');
					solved++;
					give(worker);
				}
				onProgress(attempts.reduce((a, b) => a + b, 0), solved);
				if (solved === COUNT) {
					stop();
					resolve(nonces);
				}
			};
			give(worker);
		}
	});
}

button.addEventListener('click', async () => {
	const bits = Number(panel.querySelector('input[name=bits]:checked').value);
	const seed = crypto.getRandomValues(new Uint8Array(16));
	button.disabled = true;
	for (const radio of radios) radio.disabled = true;
	panel.classList.remove('verified');
	for (const s of segments) s.classList.remove('done');
	hashesOut.textContent = '0';
	status.textContent = 'checking your browser…';

	const start = performance.now();
	const tick = () => (timeOut.textContent = `${Math.round(performance.now() - start).toLocaleString('en')} ms`);
	const timer = setInterval(tick, 50);
	try {
		const nonces = await solve(seed, bits, (hashes, solved) => {
			hashesOut.textContent = hashes.toLocaleString('en');
			status.textContent = `checking your browser… ${solved}/${COUNT}`;
		});
		tick();
		const scrypt = createScrypt(N, R);
		const valid = nonces.every((nonce, i) => leadingZeroBits(scrypt(powInput(seed, i, nonce), seed)) >= bits);
		panel.classList.toggle('verified', valid);
		status.textContent = valid ? 'verified' : 'verification failed';
		button.textContent = 'Run it again';
	} catch (error) {
		status.textContent = `couldn't run here: ${error.message}`;
	} finally {
		clearInterval(timer);
		button.disabled = false;
		for (const radio of radios) radio.disabled = false;
	}
});
