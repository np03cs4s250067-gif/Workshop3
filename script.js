const API_URL = 'http://localhost:3000/movies';

const movieListDiv = document.getElementById('movie-list');
const searchInput = document.getElementById('search-input');
const form = document.getElementById('add-movie-form');
const messageDiv = document.getElementById('message');

let allMovies = [];

// Show message
function setMessage(text, isError = false) {
  messageDiv.textContent = text || '';
  messageDiv.style.color = isError ? 'crimson' : 'green';
  if (text) setTimeout(() => messageDiv.textContent = '', 2500);
}

// escape HTML
function escapeHtml(str) {
  return String(str || '').replace(/[&<>"']/g, m => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[m]));
}

// Render movies
function renderMovies(list) {
  movieListDiv.innerHTML = '';
  if (!list || list.length === 0) {
    movieListDiv.innerHTML = '<p>No movies found.</p>';
    return;
  }
  list.forEach(movie => {
    const el = document.createElement('div');
    el.className = 'movie-item';
    el.innerHTML = `
      <div><strong>${escapeHtml(movie.title)}</strong> (${movie.year}) - ${escapeHtml(movie.genre)}</div>
      <div>
        <button class="edit-btn" data-id="${movie.id}">Edit</button>
        <button class="delete-btn" data-id="${movie.id}">Delete</button>
      </div>
    `;
    movieListDiv.appendChild(el);
  });
}

// Fetch all movies
function fetchMovies() {
  fetch(API_URL)
    .then(res => res.json())
    .then(data => {
      allMovies = data;
      renderMovies(allMovies);
    })
    .catch(() => setMessage('Error fetching movies', true));
}
fetchMovies();

// Search movies
searchInput.addEventListener('input', () => {
  const term = searchInput.value.toLowerCase();
  const filtered = allMovies.filter(m =>
    m.title.toLowerCase().includes(term) || m.genre.toLowerCase().includes(term)
  );
  renderMovies(filtered);
});

// Add movie
form.addEventListener('submit', e => {
  e.preventDefault();
  const newMovie = {
    title: document.getElementById('title').value.trim(),
    genre: document.getElementById('genre').value.trim(),
    year: parseInt(document.getElementById('year').value)
  };
  fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newMovie)
  })
  .then(r => r.json())
  .then(() => {
    setMessage('Movie added');
    form.reset();
    fetchMovies();
  })
  .catch(() => setMessage('Failed to add movie', true));
});

// DELETE & EDIT (Event Delegation)
movieListDiv.addEventListener('click', e => {
  if (e.target.classList.contains('delete-btn')) {
    handleDelete(e.target.dataset.id);
  }
  if (e.target.classList.contains('edit-btn')) {
    handleEdit(e.target.dataset.id);
  }
});

// Edit movie
function handleEdit(id) {
  const movie = allMovies.find(m => m.id == id);
  let title = prompt('New title:', movie.title);
  if (title === null) return;
  let year = prompt('New year:', movie.year);
  if (year === null) return;
  let genre = prompt('New genre:', movie.genre);
  if (genre === null) return;

  const updated = { title, year: parseInt(year), genre };

  fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updated)
  })
  .then(() => {
    setMessage('Movie updated');
    fetchMovies();
  })
  .catch(() => setMessage('Failed to update movie', true));
}

// Delete movie
function handleDelete(id) {
  if (!confirm('Delete this movie?')) return;
  fetch(`${API_URL}/${id}`, { method: 'DELETE' })
    .then(() => {
      setMessage('Movie deleted');
      fetchMovies();
    })
    .catch(() => setMessage('Failed to delete movie', true));
}
