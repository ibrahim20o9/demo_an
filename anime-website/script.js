const ANIME_DB = [
    { id: 1, title: 'Магическая битва', genres: ['Экшен', 'Фэнтези'], year: 2023, rating: 9.8, image: 'assets/anime_poster_1_1776095915358.png', styles: '' },
    { id: 2, title: 'Клинок, рассекающий демонов', genres: ['Приключения', 'Экшен'], year: 2023, rating: 9.6, image: 'assets/anime_poster_1_1776095915358.png', styles: 'filter: hue-rotate(90deg); object-position: top;' },
    { id: 3, title: 'Киберпанк: Бегущие по краю', genres: ['Киберпанк', 'Фантастика'], year: 2022, rating: 9.2, image: 'assets/anime_poster_1_1776095915358.png', styles: 'filter: hue-rotate(180deg);' },
    { id: 4, title: 'Твоё имя', genres: ['Романтика', 'Драма'], year: 2016, rating: 9.7, image: 'assets/anime_poster_1_1776095915358.png', styles: 'filter: hue-rotate(270deg);' },
    { id: 5, title: 'Хоримия', genres: ['Романтика', 'Комедия'], year: 2021, rating: 8.5, image: 'assets/anime_poster_1_1776095915358.png', styles: 'filter: grayscale(50%);' },
    { id: 6, title: 'Реинкарнация безработного', genres: ['Фэнтези', 'Исекай', 'Приключения'], year: 2021, rating: 9.4, image: 'assets/anime_poster_1_1776095915358.png', styles: 'filter: sepia(50%);' },
    { id: 7, title: 'Стальной алхимик: Братство', genres: ['Экшен', 'Приключения'], year: 2009, rating: 9.9, image: 'assets/anime_poster_1_1776095915358.png', styles: 'filter: contrast(120%);' },
    { id: 8, title: 'Атака титанов', genres: ['Экшен', 'Драма', 'Фэнтези'], year: 2013, rating: 9.8, image: 'assets/anime_poster_1_1776095915358.png', styles: 'filter: saturate(150%);' }
];

// System State
let currentUser = JSON.parse(localStorage.getItem('animeUser')) || null;

document.addEventListener('DOMContentLoaded', () => {
    initUI();
    setupModals();
    handlePageSpecificLogic();
});

function initUI() {
    // 1. Navbar Scroll
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }

    // 2. Avatar Authentication Check
    const profileAvatar = document.querySelector('.profile-avatar');
    if (profileAvatar) {
        profileAvatar.addEventListener('click', () => {
            window.location.href = currentUser ? 'profile.html' : 'register.html';
        });
        if (currentUser) {
            profileAvatar.style.background = 'url("https://api.dicebear.com/7.x/avataaars/svg?seed=' + currentUser.username + '") no-repeat center center';
            profileAvatar.style.backgroundSize = 'cover';
        }
    }

    // 3. Play Button Overlay Logic for any card
    document.querySelectorAll('.play-btn, .btn-primary').forEach(btn => {
        // Prevent overriding form submission buttons
        if (btn.type === 'submit') return;

        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            // Determine title if clicked inside a card
            let title = 'Аниме';
            const cardInfo = btn.closest('.anime-card, .hero-content');
            if (cardInfo) {
                const titleNode = cardInfo.querySelector('.anime-title, .hero-title');
                if (titleNode) title = titleNode.innerText;
            }
            openPlayerModal(title);
        });
    });

    // Bookmark / Secondary buttons
    document.querySelectorAll('.btn-secondary, .view-all').forEach(btn => {
        btn.addEventListener('click', (e) => {
            if (!btn.href || btn.href.endsWith('#')) {
                e.preventDefault();
                window.location.href = 'catalog.html';
            }
        });
    });
}

// Global Video Modal Setup
function setupModals() {
    const modalHTML = `
        <div id="videoModal" class="modal-backdrop">
            <div class="modal-content">
                <button class="modal-close">&times;</button>
                <div class="video-placeholder">
                    <h2>▶ Плеер загружается...</h2>
                    <p id="modal-video-title">Название аниме</p>
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);

    const modal = document.getElementById('videoModal');
    const closeBtn = document.querySelector('.modal-close');

    closeBtn.addEventListener('click', () => modal.classList.remove('active'));
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('active');
    });

    // Hide initially
    modal.style.display = 'none';
}

function openPlayerModal(title) {
    const modal = document.getElementById('videoModal');
    document.getElementById('modal-video-title').innerText = title;
    modal.style.display = 'flex';
    // Small timeout to allow display: flex to apply before opacity fade-in
    setTimeout(() => {
        modal.classList.add('active');
    }, 10);
    
    // Add to watched list if logged in
    if (currentUser) {
        let anime = ANIME_DB.find(a => a.title === title);
        if (!anime) anime = ANIME_DB[0]; // fallback
        
        if (!currentUser.watched.find(w => w.id === anime.id)) {
            currentUser.watched.push(anime);
            localStorage.setItem('animeUser', JSON.stringify(currentUser));
        }
    }
}

// Authentication Flow
window.registerUser = function(e) {
    e.preventDefault();
    const username = document.getElementById('reg-username').value;
    
    // Create new mock user with a default watched item to drive recommendations
    const mockWatched = [ ANIME_DB[4] ]; // Horimiya (Romance) as default
    currentUser = { username: username, watched: mockWatched };
    localStorage.setItem('animeUser', JSON.stringify(currentUser));
    
    alert('Успешно! Добро пожаловать, ' + username);
    window.location.href = 'profile.html';
};

window.logoutUser = function() {
    localStorage.removeItem('animeUser');
    currentUser = null;
    window.location.href = 'index.html';
}

// Page Specific Actions (Profile)
function handlePageSpecificLogic() {
    if (window.location.pathname.includes('profile.html')) {
        if (!currentUser) {
            window.location.href = 'register.html';
            return;
        }

        document.getElementById('profile-name').innerText = currentUser.username;

        const watchedContainer = document.getElementById('watched-list');
        const recommendedContainer = document.getElementById('recommended-list');

        // Render Watched
        if (currentUser.watched.length === 0) {
            watchedContainer.innerHTML = '<p style="color:var(--text-secondary);">Вы еще не посмотрели ни одного аниме.</p>';
        } else {
            watchedContainer.innerHTML = currentUser.watched.map(anime => createAnimeCardHTML(anime)).join('');
        }

        // Generate Recommendations
        const favoriteGenres = extractFavoriteGenres(currentUser.watched);
        let recommendations = ANIME_DB.filter(a => 
            !currentUser.watched.find(w => w.id === a.id) &&
            a.genres.some(g => favoriteGenres.includes(g))
        );

        // Fallback if no specific recommendations found
        if (recommendations.length === 0) {
            recommendations = ANIME_DB.filter(a => !currentUser.watched.find(w => w.id === a.id)).slice(0, 3);
        }

        if (recommendations.length === 0) {
            recommendedContainer.innerHTML = '<p style="color:var(--text-secondary);">Хм, кажется, вы посмотрели вообще всё!</p>';
        } else {
            recommendedContainer.innerHTML = recommendations.slice(0, 4).map(anime => createAnimeCardHTML(anime)).join('');
        }

        // Re-attach listeners to dynamically generated cards
        setTimeout(initUI, 100);
    }
}

function extractFavoriteGenres(watchedList) {
    const genreCounts = {};
    watchedList.forEach(anime => {
        anime.genres.forEach(g => {
            genreCounts[g] = (genreCounts[g] || 0) + 1;
        });
    });
    // Sort genres by frequency and return top 2
    return Object.keys(genreCounts).sort((a,b) => genreCounts[b] - genreCounts[a]).slice(0, 2);
}

function createAnimeCardHTML(anime) {
    return \`
    <article class="anime-card">
        <div class="card-image-wrapper">
            <img src="\${anime.image}" class="card-image" style="\${anime.styles}">
            <div class="card-overlay"><button class="play-btn">►</button></div>
            <div class="rating">\${anime.rating}</div>
        </div>
        <div class="card-info">
            <span class="meta-info">\${anime.year} • \${anime.genres.join(', ')}</span>
            <h4 class="anime-title">\${anime.title}</h4>
        </div>
    </article>\`;
}
