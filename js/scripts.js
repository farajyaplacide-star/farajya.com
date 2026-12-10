
(() => {
    "use strict";

    // =====================================
    // SUPABASE CONFIGURATION
    // =====================================

    const supabaseUrl =
        "https://mwdlxbsxnediqnwzowkn.supabase.co";

    // Paste your existing publishable key here.
    const supabaseKey =
        "sb_publishable_ynrJNUv_uMo5VW4noAWU2Q_BZl5Q1O8";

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

    // =====================================
    // WEBSITE ELEMENTS
    // =====================================

    const searchInput =
        document.querySelector(".search-box");

    const moviesGrid =
        document.querySelector("#movies-grid");

    const seriesGrid =
        document.querySelector("#series-grid");

    const moviesStatus =
        document.querySelector("#movies-status");

    const seriesStatus =
        document.querySelector("#series-status");

    if (
        !searchInput ||
        !moviesGrid ||
        !seriesGrid ||
        !moviesStatus ||
        !seriesStatus
    ) {
        console.error("Some website elements are missing.");
        return;
    }

    let moviesData = [];
    let seriesData = [];

    // =====================================
    // CREATE MOVIE AND SERIES CARDS
    // =====================================

    function createCard(item, type) {
        const card = document.createElement("div");
        card.className = "card";

        const poster = document.createElement("img");

        poster.src = item.poster_url ||
            "https://placehold.co/300x400?text=No+Poster";

        poster.alt = `${item.title || "Untitled"} poster`;
        poster.loading = "lazy";

        poster.onerror = () => {
            poster.onerror = null;
            poster.src =
                "https://placehold.co/300x400?text=No+Poster";
        };

        const content = document.createElement("div");
        content.className = "card-content";

        const title = document.createElement("h3");
        title.textContent = item.title || "Untitled";

        const description = document.createElement("p");
        description.textContent =
            item.description || "No description available.";

        content.appendChild(title);
        content.appendChild(description);

        if (type === "series") {
            const episode = document.createElement("p");
            episode.className = "episode";

            episode.textContent = item.episodes
                ? `Episodes: ${item.episodes}`
                : "Episodes coming soon";

            content.appendChild(episode);
        }

        card.appendChild(poster);
        card.appendChild(content);

        return card;
    }

    // =====================================
    // DISPLAY DATABASE RECORDS
    // =====================================

    function displayCards(data, grid, type) {
        const fragment = document.createDocumentFragment();

        data.forEach((item) => {
            fragment.appendChild(createCard(item, type));
        });

        grid.replaceChildren(fragment);
    }

    // =====================================
    // LOAD MOVIES FROM SUPABASE
    // =====================================

    async function loadMovies() {
        moviesStatus.hidden = false;
        moviesStatus.textContent = "Loading movies...";

        try {
            const { data, error } = await supabaseClient
                .from("movies")
                .select("*")
                .order("created_at", { ascending: false });

            if (error) throw error;

            moviesData = data || [];

            displayCards(moviesData, moviesGrid, "movie");

            console.log(
                `Successfully loaded ${moviesData.length} movies from Supabase.`
            );

            if (moviesData.length === 0) {
                moviesStatus.textContent =
                    "No movies available yet. Check back soon!";
            } else {
                moviesStatus.hidden = true;
            }

        } catch (error) {
            console.error("Error loading movies:", error);

            moviesStatus.hidden = false;
            moviesStatus.textContent =
                "Unable to load movies. Please try again later.";
        }
    }

    // =====================================
    // LOAD SERIES FROM SUPABASE
    // =====================================

    async function loadSeries() {
        seriesStatus.hidden = false;
        seriesStatus.textContent = "Loading series...";

        try {
            const { data, error } = await supabaseClient
                .from("series")
                .select("*")
                .order("created_at", { ascending: false });

            if (error) throw error;

            seriesData = data || [];

            displayCards(seriesData, seriesGrid, "series");

            console.log(
                `Successfully loaded ${seriesData.length} series from Supabase.`
            );

            if (seriesData.length === 0) {
                seriesStatus.textContent =
                    "No series available yet. Check back soon!";
            } else {
                seriesStatus.hidden = true;
            }

        } catch (error) {
            console.error("Error loading series:", error);

            seriesStatus.hidden = false;
            seriesStatus.textContent =
                "Unable to load series. Please try again later.";
        }
    }

    // =====================================
    // SEARCH MOVIES AND SERIES
    // =====================================

    function filterContent() {
        const query = searchInput.value.trim().toLowerCase();

        const filteredMovies = moviesData.filter((item) => {
            return (
                (item.title || "").toLowerCase().includes(query) ||
                (item.description || "").toLowerCase().includes(query)
            );
        });

        const filteredSeries = seriesData.filter((item) => {
            return (
                (item.title || "").toLowerCase().includes(query) ||
                (item.description || "").toLowerCase().includes(query)
            );
        });

        displayCards(filteredMovies, moviesGrid, "movie");
        displayCards(filteredSeries, seriesGrid, "series");

        if (query) {
            moviesStatus.hidden = filteredMovies.length > 0;
            seriesStatus.hidden = filteredSeries.length > 0;

            moviesStatus.textContent =
                "No movies match your search.";

            seriesStatus.textContent =
                "No series match your search.";

        } else {
            moviesStatus.hidden = moviesData.length > 0;
            seriesStatus.hidden = seriesData.length > 0;

            moviesStatus.textContent = moviesData.length
                ? ""
                : "No movies available yet. Check back soon!";

            seriesStatus.textContent = seriesData.length
                ? ""
                : "No series available yet. Check back soon!";
        }
    }

    searchInput.addEventListener("input", filterContent);

    // =====================================
    // CARD REVEAL ANIMATION
    // =====================================

    function observeCards() {
        const prefersReducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );

        if (
            !("IntersectionObserver" in window) ||
            prefersReducedMotion.matches
        ) {
            return;
        }

        document.documentElement.classList.add("js-reveal");

        const observer = new IntersectionObserver(
            (entries, observerInstance) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        observerInstance.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12 }
        );

        document.querySelectorAll(
            "#movies-grid .card, #series-grid .card"
        ).forEach((card) => {
            observer.observe(card);
        });
    }

    // =====================================
    // START WEBSITE
    // =====================================

    async function initializeWebsite() {

        await Promise.all([
            loadMovies(),
            loadSeries()
        ]);

        checkUser();

        filterContent();

        observeCards();
    }

    initializeWebsite();

})();
async function checkUser() {

    const {
        data: { user }
    } = await supabaseClient.auth.getUser();

    if(user){

        document.getElementById("authLinks").innerHTML = `
            <a href="profile.html">My Profile</a>
        `;

        const signOutButton =
            document.getElementById("signOutButton");

        if(signOutButton){
            signOutButton.hidden = false;
        }
    }
}

async function logout(){

    await supabaseClient.auth.signOut();

    window.location.href = "login.html";
}
