// Grinds one abhi sub-puzzle per message, reporting attempts as it goes.
import { createScrypt, leadingZeroBits, powInput } from './vendor/abhi/pow.js';
import { createScryptWasm } from './vendor/abhi/wasm.js';

let scrypt;

self.onmessage = ({ data: { seed, i, bits, N, r } }) => {
	if (!scrypt) {
		try {
			scrypt = createScryptWasm(N, r);
		} catch {
			scrypt = createScrypt(N, r); // no WebAssembly: abhi's JS fallback
		}
	}
	let nonce = crypto.getRandomValues(new Uint32Array(1))[0];
	let attempts = 1;
	while (leadingZeroBits(scrypt(powInput(seed, i, nonce), seed)) < bits) {
		nonce = (nonce + 1) >>> 0;
		if ((attempts++ & 31) === 0) self.postMessage({ i, attempts });
	}
	self.postMessage({ i, attempts, nonce });
};
