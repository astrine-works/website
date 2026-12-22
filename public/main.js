import './demo-dynamo.js';
import './demo-abhi.js';

const root = document.documentElement;
const dark = matchMedia('(prefers-color-scheme: dark)');

document.getElementById('theme').addEventListener('click', () => {
	const current = root.dataset.theme || (dark.matches ? 'dark' : 'light');
	root.dataset.theme = current === 'dark' ? 'light' : 'dark';
	try { localStorage.setItem('theme', root.dataset.theme); } catch {}
});

for (const button of document.querySelectorAll('.copy')) {
	let reset;
	button.addEventListener('click', async () => {
		const code = button.previousElementSibling;
		try {
			await navigator.clipboard.writeText(code.textContent);
			button.textContent = 'Copied!';
		} catch {
			// no clipboard access (insecure origin, denied): leave it selected
			getSelection().selectAllChildren(code);
			button.textContent = 'Press Ctrl+C';
		}
		clearTimeout(reset);
		reset = setTimeout(() => (button.textContent = 'Copy'), 1600);
	});
}
