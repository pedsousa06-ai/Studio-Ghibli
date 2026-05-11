/**
 * Studio Ghibli Film Catalog
 * API: https://ghibliapi.vercel.app/films
 * Created by Pedro Sousa
 */

// ============================================
// VARIÁVEIS GLOBAIS
// ============================================
const API_URL = 'https://ghibliapi.vercel.app/films';
let allMovies = [];

// DOM Elements
const resultsContainer = document.getElementById('resultsContainer');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const modal = document.getElementById('movieModal');
const modalTitle = document.getElementById('modalTitle');
const modalBody = document.getElementById('modalBody');
const closeModalBtn = document.getElementById('closeModalBtn');

// ============================================
// FUNÇÕES PRINCIPAIS
// ============================================

/**
 * Busca todos os filmes da API
 */
async function fetchMovies() {
    try {
        showLoading();
        const response = await fetch(API_URL);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        allMovies = await response.json();
        console.log(`✅ ${allMovies.length} filmes carregados com sucesso!`);
        
        // Mostra mensagem de boas-vindas ao carregar
        showWelcomeMessage();
        
    } catch (error) {
        console.error('❌ Erro ao carregar filmes:', error);
        showError('Não foi possível carregar os filmes. Tente novamente mais tarde.');
    }
}

/**
 * Mostra estado de carregamento
 */
function showLoading() {
    resultsContainer.innerHTML = `
        <div class="welcome-message fade-in">
            <div class="welcome-card">
                <div class="spinner"></div>
                <p>Carregando o mundo mágico do Studio Ghibli...</p>
            </div>
        </div>
    `;
}

/**
 * Mostra mensagem de boas-vindas
 */
function showWelcomeMessage() {
    resultsContainer.innerHTML = `
        <div class="welcome-message fade-in">
            <div class="welcome-card">
                <div class="sparkle">✨</div>
                <h2>Bem-vindo ao mundo Ghibli</h2>
                <p>Explore o catálogo de filmes do lendário Studio Ghibli e descubra histórias que tocam o coração.</p>
                <div class="film-highlights">
                    <span class="highlight">🎬 Meu Amigo Totoro</span>
                    <span class="highlight">🏯 A Viagem de Chihiro</span>
                    <span class="highlight">🏰 Castelo Animado</span>
                    <span class="highlight">✈️ Castelo no Céu</span>
                </div>
            </div>
        </div>
    `;
}

/**
 * Mostra mensagem de erro
 */
function showError(message) {
    resultsContainer.innerHTML = `
        <div class="welcome-message fade-in">
            <div class="welcome-card">
                <div class="sparkle">⚠️</div>
                <h2>Ops! Algo deu errado</h2>
                <p>${message}</p>
                <button onclick="location.reload()" class="search-btn" style="margin-top: 1rem;">Recarregar</button>
            </div>
        </div>
    `;
}

/**
 * Busca filmes pelo termo digitado
 */
async function searchMovies() {
    const searchTerm = searchInput.value.trim().toLowerCase();
    
    // Se o campo estiver vazio, mostra mensagem de orientação
    if (searchTerm === '') {
        showWelcomeMessage();
        return;
    }
    
    // Verifica se os filmes já foram carregados
    if (allMovies.length === 0) {
        await fetchMovies();
    }
    
    // Filtra os filmes pelo termo de busca
    const filteredMovies = allMovies.filter(movie => {
        return movie.title.toLowerCase().includes(searchTerm) ||
               movie.original_title.toLowerCase().includes(searchTerm) ||
               movie.original_title_romanised.toLowerCase().includes(searchTerm) ||
               movie.director.toLowerCase().includes(searchTerm) ||
               movie.release_date.includes(searchTerm);
    });
    
    displayResults(filteredMovies, searchTerm);
}

/**
 * Exibe os resultados da busca
 */
function displayResults(movies, searchTerm) {
    if (movies.length === 0) {
        resultsContainer.innerHTML = `
            <div class="welcome-message fade-in">
                <div class="welcome-card">
                    <div class="sparkle">🔍</div>
                    <h2>Nenhum filme encontrado</h2>
                    <p>Não encontramos resultados para "${escapeHtml(searchTerm)}"</p>
                    <div class="film-highlights">
                        <span class="highlight">🌸 Tente "Totoro"</span>
                        <span class="highlight">⭐ Tente "Chihiro"</span>
                        <span class="highlight">🏰 Tente "Castle"</span>
                    </div>
                </div>
            </div>
        `;
        return;
    }
    
    resultsContainer.innerHTML = `
        <div class="movies-grid">
            ${movies.map(movie => `
                <div class="movie-card" data-movie-id="${movie.id}">
                    <div class="card-image">
                        <img src="${movie.image}" alt="${movie.title}" loading="lazy" onerror="this.src='https://placehold.co/300x400/e8e2d4/8ba888?text=Studio+Ghibli'">
                    </div>
                    <div class="card-info">
                        <h3>${escapeHtml(movie.title)}</h3>
                        <div class="original-title">${escapeHtml(movie.original_title_romanised || movie.original_title)}</div>
                        <div class="details-row">
                            <span>📅 ${movie.release_date}</span>
                            <span>⏱️ ${movie.running_time} min</span>
                            <span>⭐ ${movie.rt_score}%</span>
                        </div>
                        <div class="director-name">🎬 ${escapeHtml(movie.director)}</div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
    
    // Adiciona evento de clique nos cards
    document.querySelectorAll('.movie-card').forEach(card => {
        card.addEventListener('click', () => {
            const movieId = card.getAttribute('data-movie-id');
            const movie = allMovies.find(m => m.id === movieId);
            if (movie) openModal(movie);
        });
    });
}

/**
 * Abre o modal com os detalhes do filme
 */
function openModal(movie) {
    modalTitle.textContent = movie.title;
    
    modalBody.innerHTML = `
        <div class="modal-grid">
            <div class="modal-left">
                <img class="modal-poster" src="${movie.image}" alt="${movie.title}" onerror="this.src='https://placehold.co/400x600/e8e2d4/8ba888?text=Studio+Ghibli'">
                ${movie.movie_banner ? `<img class="modal-banner" src="${movie.movie_banner}" alt="Banner" style="margin-top: 1rem; width: 100%; border-radius: 12px;" onerror="this.style.display='none'">` : ''}
            </div>
            <div class="modal-right">
                <div class="info-section">
                    <h3>📋 Informações</h3>
                    <div class="info-grid">
                        <div class="info-row">
                            <div class="info-label">Título:</div>
                            <div class="info-value">${escapeHtml(movie.title)}</div>
                        </div>
                        <div class="info-row">
                            <div class="info-label">Título Original:</div>
                            <div class="info-value">${escapeHtml(movie.original_title)}</div>
                        </div>
                        <div class="info-row">
                            <div class="info-label">Romanizado:</div>
                            <div class="info-value">${escapeHtml(movie.original_title_romanised)}</div>
                        </div>
                        <div class="info-row">
                            <div class="info-label">Diretor:</div>
                            <div class="info-value">${escapeHtml(movie.director)}</div>
                        </div>
                        <div class="info-row">
                            <div class="info-label">Produtor:</div>
                            <div class="info-value">${escapeHtml(movie.producer)}</div>
                        </div>
                    </div>
                </div>
                
                <div class="tech-section">
                    <h3>⚙️ Ficha Técnica</h3>
                    <div class="info-grid">
                        <div class="info-row">
                            <div class="info-label">Data de lançamento:</div>
                            <div class="info-value">${movie.release_date}</div>
                        </div>
                        <div class="info-row">
                            <div class="info-label">Tempo de Duração:</div>
                            <div class="info-value">${movie.running_time} minutos</div>
                        </div>
                        <div class="info-row">
                            <div class="info-label">Pontuação RT:</div>
                            <div class="info-value">
                                <span style="background: ${movie.rt_score >= 90 ? '#8ba888' : movie.rt_score >= 70 ? '#d4b88c' : '#c5a3a3'}; padding: 0.2rem 0.6rem; border-radius: 20px; color: white; font-weight: 500;">
                                    ${movie.rt_score}%
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="description-text">
            <strong>📖 Descrição</strong><br>
            ${escapeHtml(movie.description)}
        </div>
        <div style="margin-top: 1.5rem; font-size: 0.7rem; color: #aab89e; text-align: center; padding-top: 1rem; border-top: 1px solid #e8e2d4;">
            🍃 Studio Ghibli • Criado por Pedro Sousa 🍃
        </div>
    `;
    
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

/**
 * Fecha o modal
 */
function closeModal() {
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

/**
 * Previne XSS escapando caracteres especiais
 */
function escapeHtml(str) {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/**
 * Fecha modal ao clicar fora
 */
window.addEventListener('click', (e) => {
    if (e.target === modal) {
        closeModal();
    }
});

/**
 * Fecha modal com tecla ESC
 */
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.style.display === 'flex') {
        closeModal();
    }
});

/**
 * Event Listeners
 */
searchBtn.addEventListener('click', searchMovies);
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchMovies();
    }
});
closeModalBtn.addEventListener('click', closeModal);

/**
 * Inicializa a aplicação
 */
fetchMovies();