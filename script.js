class SongSuggester {
  constructor() {
    this.apiBaseUrl = 'http://localhost:3001/api';
    this.initializeEventListeners();
  }

  initializeEventListeners() {
    const suggestBtn = document.getElementById('suggestBtn');
    suggestBtn.addEventListener('click', () => this.fetchSuggestions());
  }

  async fetchSuggestions() {
    const genre = document.getElementById('genre').value;
    const mood = document.getElementById('mood').value;
    const status = document.getElementById('status');
    const songList = document.getElementById('song-list');
    const btnText = document.querySelector('.btn-text');
    const btnLoader = document.querySelector('.btn-loader');

    // Show loading state
    btnText.style.display = 'none';
    btnLoader.style.display = 'inline';
    status.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
    songList.innerHTML = '';

    try {
      const response = await fetch(
        `${this.apiBaseUrl}/songs?genre=${encodeURIComponent(genre)}&mood=${encodeURIComponent(mood)}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch songs');
      }

      if (data.error) {
        throw new Error(data.error);
      }

      this.displayResults(data.tracks);

    } catch (error) {
      console.error('Error:', error);
      status.innerHTML = `<div class="error">${error.message}</div>`;
    } finally {
      // Hide loading state
      btnText.style.display = 'inline';
      btnLoader.style.display = 'none';
    }
  }

  displayResults(tracks) {
    const status = document.getElementById('status');
    const songList = document.getElementById('song-list');

    if (!tracks || tracks.length === 0) {
      status.innerHTML = '<div class="status">No songs found. Try different combinations!</div>';
      songList.innerHTML = '';
      return;
    }

    status.innerHTML = `<div class="status">Found ${tracks.length} songs for you!</div>`;
    
    songList.innerHTML = tracks.map(track => `
      <div class="song-item">
        <div class="song-info">
          <div class="song-title">${this.escapeHtml(track.name)}</div>
          <div class="song-artist">${this.escapeHtml(track.artist)}</div>
        </div>
        <a href="${track.url}" target="_blank" rel="noopener noreferrer" class="song-link">
          Listen 🎧
        </a>
      </div>
    `).join('');
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new SongSuggester();
});