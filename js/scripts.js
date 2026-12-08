
(() => {
    "use strict";

    // ===== SUPABASE CONFIGURATION =====

    const supabaseUrl =
        "https://mwdlxbsxnediqnwzowkn.supabase.co";

    // Paste your existing Supabase publishable key here.
    const supabaseKey =
        "sb_publishable_JAJXn3meNsP3oRkmBxnqOQ_zNQzdTgx";

    if (!window.supabase) {
        console.error("Supabase library was not loaded.");
        return;
    }

    const supabaseClient = window.supabase.createClient(
        supabaseUrl,
        supabaseKey
    );

    window.supabaseClient = supabaseClient;

    console.log("Supabase client initialized successfully!");

    // ===== WEBSITE ELEMENTS =====

    const searchInput = document.querySelector(".search-box");
    const seriesGrid = document.querySelector(".series-grid");
    const searchStatus = document.querySelector(".search-status");

    if (!searchInput || !seriesGrid || !searchStatus) {
        console.error("Website series elements are missing.");
        return;
    }

    let seriesCards = [];

    // ===== SEARCH FUNCTION =====

    function filterSeries() {
        const query = searchInput.value.trim().toLowerCase();
        let visibleCount = 0;

        seriesCards.forEach((card) => {
            const matches = card.textContent
                .toLowerCase()
                .includes(query);

            card.hidden = !matches;

            if (matches) visibleCount++;
        });

        searchStatus.hidden = visibleCount > 0;

        if (visibleCount === 0) {
            searchStatus.textContent =
                `No series found for "${searchInput.value.trim()}".`;
        }
    }

    searchInput.addEventListener("input", filterSeries);

    // ===== CREATE SERIES CARDS =====

    function createSeriesCard(series) {
        const card = document.createElement("div");
        card.className = "card";

        const poster = document.createElement("img");

        poster.src = series.poster_url ||
            "https://placehold.co/300x400?text=No+Poster";

        poster.alt = `${series.title} series poster`;
        poster.loading = "lazy";

        const content = document.createElement("div");
        content.className = "card-content";

        const title = document.createElement("h3");
        title.textContent = series.title || "Untitled Series";

        const description = document.createElement("p");
        description.textContent = series.description || "";

        const episode = document.createElement("p");
        episode.className = "episode";
        episode.textContent = series.episodes || "Episodes coming soon";

        content.appendChild(title);
        content.appendChild(description);
        content.appendChild(episode);

        card.appendChild(poster);
        card.appendChild(content);

        return card;
    }

    // ===== LOAD SERIES FROM SUPABASE =====

    async function loadSeries() {
        searchStatus.hidden = false;
        searchStatus.textContent = "Loading series...";

        try {
            const { data, error } = await supabaseClient
                .from("series")
                .select("id, title, description, poster_url, episodes")
                .order("created_at", { ascending: false });

            if (error) {
                throw error;
            }

            seriesGrid.replaceChildren();

            if (!data || data.length === 0) {
                seriesCards = [];
                searchStatus.hidden = false;
                searchStatus.textContent =
                    "No series available yet. Check back soon!";
                return;
            }

            const fragment = document.createDocumentFragment();

            data.forEach((series) => {
                fragment.appendChild(createSeriesCard(series));
            });

            seriesGrid.appendChild(fragment);

            seriesCards = Array.from(
                seriesGrid.querySelectorAll(".card")
            );

            searchStatus.hidden = true;

            filterSeries();

            // ===== CARD ANIMATIONS =====

            const prefersReducedMotion = window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            );

            if (
                "IntersectionObserver" in window &&
                !prefersReducedMotion.matches
            ) {
                document.documentElement.classList.add("js-reveal");

                const observer = new IntersectionObserver(
                    (entries, observer) => {
                        entries.forEach((entry) => {
                            if (entry.isIntersecting) {
                                entry.target.classList.add("is-visible");
                                observer.unobserve(entry.target);
                            }
                        });
                    },
                    { threshold: 0.12 }
                );

                seriesCards.forEach((card) => {
                    observer.observe(card);
                });
            }

            console.log(
                `Successfully loaded ${data.length} series from Supabase.`
            );

        } catch (error) {
            console.error("Error loading series:", error);

            searchStatus.hidden = false;
            searchStatus.textContent =
                "Unable to load series. Please try again later.";
        }
    }

    // Start loading
    loadSeries();

})();
