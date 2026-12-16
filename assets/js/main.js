(() => {
	const root = document.documentElement;

	// Mobile menu
	const toggle = document.querySelector('[data-nav-toggle]');
	const nav = document.querySelector('[data-nav]');
	if (toggle && nav) {
		const label = toggle.querySelector('.nav-toggle__label');
		const setOpen = (open) => {
			toggle.setAttribute('aria-expanded', String(open));
			nav.classList.toggle('is-open', open);
			root.classList.toggle('nav-open', open);
			if (label) label.textContent = open ? 'Close' : 'Menu';
		};
		toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
		nav.addEventListener('click', (event) => {
			if (event.target.closest('a')) setOpen(false);
		});
		document.addEventListener('keydown', (event) => {
			if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
				setOpen(false);
				toggle.focus();
			}
		});
		window.matchMedia('(min-width: 821px)').addEventListener('change', (event) => {
			if (event.matches) setOpen(false);
		});
	}

	// Reveal on scroll
	const items = document.querySelectorAll('[data-reveal]');
	if (!('IntersectionObserver' in window)) {
		items.forEach((el) => el.classList.add('is-in'));
		return;
	}
	const observer = new IntersectionObserver(
		(entries) => {
			entries.forEach((entry) => {
				if (!entry.isIntersecting) return;
				entry.target.classList.add('is-in');
				observer.unobserve(entry.target);
			});
		},
		{ rootMargin: '0px 0px -6% 0px', threshold: 0.05 }
	);
	items.forEach((el) => observer.observe(el));

	// Project previews. Only the featured card plays without an interaction.
	const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
	document.querySelectorAll('template[data-preview]').forEach((template) => {
		const media = template.parentElement;
		const card = media.closest('.card');
		const control = media.querySelector('.card__toggle');
		const frames = [media.querySelector('img'), ...template.content.querySelectorAll('img')];
		let visible = false;
		let paused = false;
		let current = 0;
		let timer;

		const show = (index) => {
			frames[current].classList.remove('is-current');
			current = index;
			frames[current].classList.add('is-current');
		};
		const advance = () => {
			// Keep the current image visible if the next one is slow or unavailable.
			for (let offset = 1; offset < frames.length; offset++) {
				const next = (current + offset) % frames.length;
				if (frames[next].complete && frames[next].naturalWidth) {
					show(next);
					break;
				}
			}
		};
		const update = () => {
			const active = control ? !paused : card.matches(':hover, :focus-within');
			if (!motion.matches || !visible || document.hidden || !active) {
				clearInterval(timer);
				timer = null;
				if (current && (!control || !motion.matches)) show(0);
				return;
			}
			if (timer) return;
			if (template.isConnected) {
				show(0);
				template.replaceWith(template.content);
			}
			timer = setInterval(advance, control ? 4000 : 2500);
			if (!control) advance();
		};

		if (control) {
			control.hidden = false;
			control.addEventListener('click', () => {
				paused = !paused;
				control.classList.toggle('is-paused', paused);
				control.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
				update();
			});
		} else {
			// On first hover, show the second frame as soon as it loads.
			frames[1].addEventListener('load', () => {
				if (timer && !current) advance();
			}, { once: true });
			for (const event of ['mouseenter', 'mouseleave', 'focusin', 'focusout']) {
				card.addEventListener(event, update);
			}
		}
		motion.addEventListener('change', update);
		document.addEventListener('visibilitychange', update);
		new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
			update();
		}).observe(media);
	});
})();
