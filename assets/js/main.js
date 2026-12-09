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
})();
