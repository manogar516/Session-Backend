// API Endpoints
const API_BASE_URL = '/api/entries';

// DOM Elements
const tabFormBtn = document.getElementById('tabFormBtn');
const tabFeedBtn = document.getElementById('tabFeedBtn');
const formView = document.getElementById('formView');
const feedView = document.getElementById('feedView');

const entryForm = document.getElementById('entryForm');
const textContentInput = document.getElementById('textContent');
const charCount = document.getElementById('charCount');
const submitBtn = document.getElementById('submitBtn');
const clearBtn = document.getElementById('clearBtn');
const formAlert = document.getElementById('formAlert');
const alertText = document.getElementById('alertText');

const searchInput = document.getElementById('searchInput');
const refreshBtn = document.getElementById('refreshBtn');
const refreshIcon = document.getElementById('refreshIcon');
const entriesList = document.getElementById('entriesList');
const feedSkeleton = document.getElementById('feedSkeleton');
const emptyState = document.getElementById('emptyState');
const goToFormBtn = document.getElementById('goToFormBtn');

const entryCountBadge = document.getElementById('entryCountBadge');
const dbStatusIndicator = document.getElementById('dbStatusIndicator');
const statusText = document.getElementById('statusText');

// Application State
let allEntries = [];

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  setupEventListeners();
  fetchEntries();
});

// Event Listeners Setup
function setupEventListeners() {
  // Navigation Tabs
  tabFormBtn.addEventListener('click', () => switchTab('formView'));
  tabFeedBtn.addEventListener('click', () => switchTab('feedView'));
  goToFormBtn.addEventListener('click', () => switchTab('formView'));

  // Character Counter
  textContentInput.addEventListener('input', () => {
    charCount.textContent = textContentInput.value.length;
  });

  // Form Actions
  entryForm.addEventListener('submit', handleFormSubmit);
  clearBtn.addEventListener('click', resetForm);

  // Feed Actions
  refreshBtn.addEventListener('click', () => {
    refreshIcon.classList.add('fa-spin');
    fetchEntries().finally(() => {
      setTimeout(() => refreshIcon.classList.remove('fa-spin'), 500);
    });
  });

  searchInput.addEventListener('input', filterEntries);
}

// Switch Active Tab View
function switchTab(targetViewId) {
  if (targetViewId === 'formView') {
    tabFormBtn.classList.add('active');
    tabFormBtn.setAttribute('aria-selected', 'true');
    tabFeedBtn.classList.remove('active');
    tabFeedBtn.setAttribute('aria-selected', 'false');

    formView.classList.add('active');
    feedView.classList.remove('active');
  } else {
    tabFeedBtn.classList.add('active');
    tabFeedBtn.setAttribute('aria-selected', 'true');
    tabFormBtn.classList.remove('active');
    tabFormBtn.setAttribute('aria-selected', 'false');

    feedView.classList.add('active');
    formView.classList.remove('active');

    // Fetch fresh data when entering feed view
    fetchEntries();
  }
}

// Submit Form Handler
async function handleFormSubmit(e) {
  e.preventDefault();
  const content = textContentInput.value.trim();

  if (!content) {
    showAlert('Please enter some text before submitting.', 'error');
    textContentInput.focus();
    return;
  }

  setSubmitLoading(true);
  hideAlert();

  try {
    const response = await fetch(API_BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ content })
    });

    const result = await response.json();

    if (response.ok && result.success) {
      showAlert('Entry successfully saved to MongoDB Atlas!', 'success');
      resetForm();
      updateDBStatus(true, 'Atlas Connected');

      // Refresh list in background
      fetchEntries(true);
    } else {
      showAlert(result.message || 'Failed to save entry.', 'error');
    }
  } catch (error) {
    console.error('Submission error:', error);
    showAlert('Network error: Could not reach the server.', 'error');
    updateDBStatus(false, 'Connection Error');
  } finally {
    setSubmitLoading(false);
  }
}

// Reset Form State
function resetForm() {
  entryForm.reset();
  charCount.textContent = '0';
  hideAlert();
}

// Toggle Submit Loading UI
function setSubmitLoading(isLoading) {
  const btnText = submitBtn.querySelector('.btn-text');
  const btnSpinner = submitBtn.querySelector('.btn-spinner');

  if (isLoading) {
    submitBtn.disabled = true;
    btnText.classList.add('hidden');
    btnSpinner.classList.remove('hidden');
  } else {
    submitBtn.disabled = false;
    btnText.classList.remove('hidden');
    btnSpinner.classList.add('hidden');
  }
}

// Show Alert Badge
function showAlert(message, type) {
  const alertIcon = formAlert.querySelector('.alert-icon');
  alertText.textContent = message;

  formAlert.className = `alert-message ${type}`;

  if (type === 'success') {
    alertIcon.className = 'alert-icon fa-solid fa-circle-check';
  } else {
    alertIcon.className = 'alert-icon fa-solid fa-circle-exclamation';
  }

  formAlert.classList.remove('hidden');
}

// Hide Alert Badge
function hideAlert() {
  formAlert.classList.add('hidden');
}

// Fetch All Entries from Backend
async function fetchEntries(silent = false) {
  if (!silent) {
    showFeedSkeleton();
  }

  try {
    const response = await fetch(API_BASE_URL);
    const result = await response.json();

    if (response.ok && result.success) {
      allEntries = result.data || [];
      entryCountBadge.textContent = allEntries.length;
      updateDBStatus(true, 'Atlas Connected');
      renderEntries(allEntries);
    } else {
      console.error('Error loading entries:', result.message);
      updateDBStatus(false, 'Atlas Error');
      renderEntries([]);
    }
  } catch (error) {
    console.error('Fetch error:', error);
    updateDBStatus(false, 'Server Offline');
    renderEntries([]);
  } finally {
    hideFeedSkeleton();
  }
}

// Render Entries to DOM
function renderEntries(entries) {
  entriesList.innerHTML = '';

  if (!entries || entries.length === 0) {
    emptyState.classList.remove('hidden');
    entriesList.classList.add('hidden');
    return;
  }

  emptyState.classList.add('hidden');
  entriesList.classList.remove('hidden');

  entries.forEach((entry) => {
    const card = document.createElement('div');
    card.className = 'entry-card';
    card.dataset.id = entry._id;

    const formattedDate = formatDate(entry.createdAt);

    card.innerHTML = `
      <div class="entry-card-header">
        <div class="entry-timestamp">
          <i class="fa-regular fa-clock"></i>
          <span>${formattedDate}</span>
        </div>
        <span class="entry-id-badge">ID: ${entry._id ? entry._id.slice(-6) : 'N/A'}</span>
      </div>
      <div class="entry-content">${escapeHTML(entry.content)}</div>
      <div class="entry-footer">
        <button class="btn-delete-entry" onclick="deleteEntry('${entry._id}')" title="Delete entry">
          <i class="fa-regular fa-trash-can"></i> Delete
        </button>
      </div>
    `;

    entriesList.appendChild(card);
  });
}

// Filter Entries by Search Query
function filterEntries() {
  const query = searchInput.value.toLowerCase().trim();
  if (!query) {
    renderEntries(allEntries);
    return;
  }

  const filtered = allEntries.filter((entry) =>
    entry.content.toLowerCase().includes(query)
  );

  renderEntries(filtered);
}

// Delete Entry Handler
async function deleteEntry(id) {
  if (!confirm('Are you sure you want to delete this text entry?')) {
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/${id}`, {
      method: 'DELETE'
    });

    const result = await response.json();

    if (response.ok && result.success) {
      allEntries = allEntries.filter((e) => e._id !== id);
      entryCountBadge.textContent = allEntries.length;
      renderEntries(allEntries);
    } else {
      alert(result.message || 'Failed to delete entry.');
    }
  } catch (error) {
    console.error('Delete error:', error);
    alert('Failed to delete entry. Check connection.');
  }
}

// UI Skeleton Toggle
function showFeedSkeleton() {
  feedSkeleton.classList.remove('hidden');
  entriesList.classList.add('hidden');
  emptyState.classList.add('hidden');
}

function hideFeedSkeleton() {
  feedSkeleton.classList.add('hidden');
}

// Update DB Connection Indicator
function updateDBStatus(isOnline, text) {
  const statusDot = dbStatusIndicator.querySelector('.status-dot');
  statusDot.className = `status-dot ${isOnline ? 'online' : 'offline'}`;
  statusText.textContent = text;
}

// Format Date Utility
function formatDate(dateString) {
  if (!dateString) return 'Just now';
  const date = new Date(dateString);

  // Return formatted string e.g., "Jul 20, 2026 at 6:25 PM"
  const options = {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  };

  return new Intl.DateTimeFormat('en-US', options).format(date);
}

// Escape HTML Utility to prevent XSS
function escapeHTML(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
