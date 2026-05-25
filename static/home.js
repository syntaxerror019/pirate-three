document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            if (!e.target.value.trim()) {
                const results = document.getElementById('results');
                if (results) results.style.display = 'none';
                const cat = document.getElementById('movieCategories');
                if (cat) cat.style.display = 'block';
            }
        });
    }

    if (document.getElementById('movieCategories')) {
        loadCategories();
    }
});

const categories = [
    { name: 'Trending Now', query: 'sort_by=download_count&limit=15' },
    { name: 'Action & Adventure', query: 'genre=action&sort_by=download_count&limit=15' },
    { name: 'Sci-Fi & Fantasy', query: 'genre=sci-fi&sort_by=download_count&limit=15' },
    { name: 'Comedy', query: 'genre=comedy&sort_by=download_count&limit=15' },
    { name: 'Horror', query: 'genre=horror&sort_by=download_count&limit=15' }
];

async function loadCategories() {
    const container = document.getElementById('movieCategories');
    for (let cat of categories) {
        try {
            const res = await fetch(`/api/movies?${cat.query}`);
            const data = await res.json();
            if (data && data.data && data.data.movies) {
                renderCarousel(cat.name, data.data.movies, container);
            }
        } catch (e) {
            console.error('Failed to load category', cat.name, e);
        }
    }
}

function renderCarousel(title, movies, container) {
    const section = document.createElement('div');
    section.className = 'carousel-container animate-in';
    
    const heading = document.createElement('h3');
    heading.className = 'carousel-title';
    heading.innerText = title;
    
    const row = document.createElement('div');
    row.className = 'movie-row';
    
    movies.forEach(movie => {
        const card = document.createElement('div');
        card.className = 'movie-card';
        card.onclick = () => {
            document.getElementById('searchInput').value = movie.title;
            searchTorrents();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        };
        
        card.innerHTML = `
            <img src="${movie.medium_cover_image}" class="poster-img" alt="${movie.title}" onerror="this.src='https://via.placeholder.com/210x315?text=No+Poster'">
            <div class="movie-overlay">
                <div class="movie-title">${movie.title}</div>
                <div class="movie-meta">${movie.year} • ${movie.rating}/10</div>
            </div>
        `;
        row.appendChild(card);
    });
    
    section.appendChild(heading);
    section.appendChild(row);
    container.appendChild(section);
}

async function searchTorrents() {
    let q = document.getElementById("searchInput").value;
    
    let mainContainer = document.getElementById("results");
    let container = document.getElementById("resultsContent");
    let movieCategories = document.getElementById("movieCategories");

    if (!q.trim()) {
        if (mainContainer) mainContainer.style.display = 'none';
        if (movieCategories) movieCategories.style.display = 'block';
        return;
    }

    if (movieCategories) movieCategories.style.display = 'none';
    if (mainContainer) mainContainer.style.display = 'block';
    
    container.innerHTML = `
        <div class="d-flex justify-content-center my-5">
            <div class="spinner-border text-primary" role="status" style="width: 3rem; height: 3rem;">
                <span class="visually-hidden">Loading...</span>
            </div>
        </div>
    `;

    try {
        let res = await fetch(`/search?q=${encodeURIComponent(q)}`);
        let data = await res.json();
        
        container.innerHTML = "";
        
        if (data.length === 0) {
            container.innerHTML = `<div class="text-center text-muted my-5">No results found for "${q}"</div>`;
            return;
        }

        data.forEach((t, i) => {
            let card = document.createElement("div");
            card.className = "torrent-card animate-in";
            card.style.animationDelay = `${i * 0.05}s`;

            card.innerHTML = `
                <div class="torrent-title">${t.title}</div>
                <div class="torrent-stats">
                    <span class="stat-item stat-seeds"><i class="bi bi-arrow-up-circle"></i>${t.seeds}</span>
                    <span class="stat-item stat-leeches"><i class="bi bi-arrow-down-circle"></i>${t.leeches}</span>
                    <span class="stat-item stat-size"><i class="bi bi-hdd"></i>${t.filesize}</span>
                </div>
                
                <div class="d-flex gap-2 mb-2">
                    <button class="btn btn-sm btn-primary" onclick='download("${t.magnetlink}")'>
                        <i class="bi bi-download me-1"></i>Download
                    </button>
                    <button class="btn btn-sm btn-outline-light" type="button" data-bs-toggle="collapse" data-bs-target="#details${i}">
                        Details
                    </button>
                </div>
                
                <div class="collapse mt-3" id="details${i}">
                    <div class="card card-body bg-dark border-secondary" style="font-size:0.85rem;">
                        <div class="row">
                            <div class="col-sm-6">
                                <p class="mb-1"><b>Uploader:</b> ${t.uploader}</p>
                                <p class="mb-1"><b>Uploaded:</b> ${t.upload_date}</p>
                                <p class="mb-1"><b>Category:</b> ${t.category}</p>
                            </div>
                            <div class="col-sm-6">
                                <p class="mb-1"><b>Trusted:</b> ${t.is_trusted ? 'Yes' : 'No'}</p>
                                <p class="mb-1"><b>VIP:</b> ${t.is_vip ? 'Yes' : 'No'}</p>
                                <p class="mb-1"><b>Infohash:</b> <span class="text-break">${t.infohash}</span></p>
                            </div>
                        </div>
                        <div class="mt-2">
                            <a href="${t.url}" target="_blank" class="text-info me-3">TPB Page</a>
                            <a href="${t.magnetlink}" class="text-info">Magnet Link</a>
                        </div>
                    </div>
                </div>
            `;
            container.appendChild(card);
        });
    } catch (e) {
        container.innerHTML = `<div class="text-center text-danger my-5">Error fetching results.</div>`;
    }
}

async function download(magnet) {
    try {
        await fetch("/download", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({magnetlink: magnet})
        });
        
        let container = document.getElementById('toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            container.className = 'toast-container position-fixed top-0 end-0 p-3';
            container.style.zIndex = '1055';
            container.style.marginTop = '60px';
            document.body.appendChild(container);
        }
        
        let toastEl = document.createElement("div");
        toastEl.className = "toast align-items-center text-white bg-success border-0";
        toastEl.setAttribute("role", "alert");
        toastEl.setAttribute("aria-live", "assertive");
        toastEl.setAttribute("aria-atomic", "true");
        toastEl.innerHTML = `
            <div class="d-flex">
                <div class="toast-body"><i class="bi bi-check-circle me-2"></i>Download started successfully!</div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
        `;
        container.appendChild(toastEl);
        let toast = new bootstrap.Toast(toastEl, { delay: 3000 });
        toast.show();
        
        toastEl.addEventListener('hidden.bs.toast', () => {
            toastEl.remove();
        });
    } catch (e) {
        console.error("Failed to download", e);
    }
}

function searchTorrentKey(event) {
    if (event.key === "Enter") {
        searchTorrents();
    }
}