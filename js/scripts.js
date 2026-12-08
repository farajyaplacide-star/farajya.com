const searchInput = document.querySelector(".search-box");
const seriesGrid = document.querySelector(".series-grid");
const searchStatus = document.querySelector(".search-status");

if (!searchInput || !seriesGrid || !searchStatus) {
    throw new Error("Series search requires a search field, series grid, and status message.");
}

const seriesCards = Array.from(seriesGrid.querySelectorAll(".card"));

function filterSeries() {
    const query = searchInput.value.trim().toLowerCase();
    let visibleCount = 0;

    seriesCards.forEach((card) => {
        const matches = card.textContent.toLowerCase().includes(query);
        card.hidden = !matches;
        if (matches) visibleCount += 1;
    });

    searchStatus.hidden = visibleCount > 0;
    searchStatus.textContent = `No series found for "${searchInput.value.trim()}".`;
}

searchInput.addEventListener("input", filterSeries);
filterSeries();

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if ("IntersectionObserver" in window && !prefersReducedMotion.matches) {
    document.documentElement.classList.add("js-reveal");

    const cardObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    seriesCards.forEach((card) => cardObserver.observe(card));
}
