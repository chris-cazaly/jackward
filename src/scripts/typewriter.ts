import { typewriterPhrases, typewriterTiming } from '../data/typewriter';
import { getDesignVersion, onDesignVersionChange } from './design-version';

const phrases = [...typewriterPhrases];

let started = false;

export function initTypewriter(): void {
	if (started) return;
	const root = document.querySelector<HTMLElement>('[data-typewriter]');
	const text = root?.querySelector<HTMLElement>('[data-typewriter-text]');
	if (!root || !text || phrases.length === 0) return;

	started = true;
	const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
	let phraseIndex = 0;
	let charIndex = 0;
	let active = false;
	let generation = 0;
	let timeoutId = 0;

	const reduced = () => motion.matches;

	const clearTimer = () => {
		window.clearTimeout(timeoutId);
		timeoutId = 0;
	};

	const setText = (value: string) => {
		text.textContent = value;
	};

	const schedule = (delay: number, action: () => void) => {
		clearTimer();
		if (!active) return;
		const token = generation;
		timeoutId = window.setTimeout(() => {
			timeoutId = 0;
			if (!active || token !== generation) return;
			action();
		}, delay);
	};

	const typeDelay = () =>
		typewriterTiming.typeMinMs +
		Math.random() * (typewriterTiming.typeMaxMs - typewriterTiming.typeMinMs);

	const typeNext = () => {
		const phrase = phrases[phraseIndex] ?? '';
		if (charIndex < phrase.length) {
			charIndex += 1;
			setText(phrase.slice(0, charIndex));
			schedule(typeDelay(), typeNext);
			return;
		}
		schedule(typewriterTiming.holdMs, deleteNext);
	};

	const deleteNext = () => {
		if (charIndex > 0) {
			charIndex -= 1;
			setText((phrases[phraseIndex] ?? '').slice(0, charIndex));
			schedule(typewriterTiming.deleteMs, deleteNext);
			return;
		}
		phraseIndex = (phraseIndex + 1) % phrases.length;
		schedule(typewriterTiming.gapMs, typeNext);
	};

	const halt = () => {
		generation += 1;
		active = false;
		clearTimer();
		phraseIndex = 0;
		charIndex = 0;
		setText('');
	};

	const showStatic = () => {
		generation += 1;
		active = false;
		clearTimer();
		phraseIndex = 0;
		charIndex = phrases[0].length;
		setText(phrases[0]);
	};

	const start = () => {
		generation += 1;
		clearTimer();
		active = true;
		phraseIndex = 0;
		charIndex = 0;
		setText('');
		schedule(typeDelay(), typeNext);
	};

	const apply = () => {
		if (getDesignVersion() !== 'v2') {
			halt();
			return;
		}
		if (reduced()) showStatic();
		else start();
	};

	const unsubscribe = onDesignVersionChange(apply);
	const onMotion = () => apply();
	motion.addEventListener('change', onMotion);
	window.addEventListener('pagehide', () => {
		halt();
		unsubscribe();
		motion.removeEventListener('change', onMotion);
	});

	apply();
}
