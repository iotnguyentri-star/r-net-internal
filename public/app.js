/**
 * R Net Internal - Firebase Frontend
 * Chuyển đổi từ Apps Script sang Firebase
 */

// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyDya6Y-0mqKIm005UKZOFKc15dBauWuKE4",
  authDomain: "r-net-internal-app.firebaseapp.com",
  projectId: "r-net-internal-app",
  storageBucket: "r-net-internal-app.firebasestorage.app",
  messagingSenderId: "41610361759",
  appId: "1:41610361759:web:291b9843cf3d9911c8dbaa"
};

const API_URL = "https://us-central1-r-net-internal-app.cloudfunctions.net/api";

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// Global app state
let appState = {
  currentUser: null,
  inviteToken: null,
  data: {
    users: [],
    projects: [],
    tasks: [],
    teams: [],
    meetings: [],
    groups: [],
    announcements: [],
    todayCheckIns: []
  }
};

// ===== INITIALIZATION =====

async function initializeApp() {
  // Get invite token from URL if exists
  const urlParams = new URLSearchParams(window.location.search);
  appState.inviteToken = urlParams.get('invite');

  // Try to get current user
  auth.onAuthStateChanged(async (user) => {
    if (user) {
      appState.currentUser = user;
      console.log('Logged in as:', user.email);
      await loadInitialData();
      showApp();
    } else {
      showLoginScreen();
    }
  });
}

// ===== AUTHENTICATION =====

async function loginWithGoogle() {
  const provider = new firebase.auth.GoogleAuthProvider();
  try {
    await auth.signInWithPopup(provider);
  } catch (error) {
    console.error('Login error:', error);
    alert('Đăng nhập thất bại: ' + error.message);
  }
}

async function logout() {
  try {
    await auth.signOut();
    window.location.reload();
  } catch (error) {
    console.error('Logout error:', error);
  }
}

// ===== DATA LOADING =====

async function loadInitialData() {
  try {
    const token = await appState.currentUser.getIdToken();
    const response = await fetch('/api/data/initial', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) throw new Error('Failed to load data');

    const data = await response.json();
    appState.data = data;
    renderDashboard();
  } catch (error) {
    console.error('Error loading data:', error);
    alert('Lỗi tải dữ liệu: ' + error.message);
  }
}

// ===== API HELPERS =====

async function apiCall(method, endpoint, data = null) {
  if (!appState.currentUser) throw new Error('Not authenticated');

  const token = await appState.currentUser.getIdToken();
  const options = {
    method,
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  };

  if (data) {
    options.body = JSON.stringify(data);
  }

  const response = await fetch(endpoint, options);
  if (!response.ok) {
    throw new Error(`API error: ${response.statusText}`);
  }

  return response.json();
}

// ===== CRUD OPERATIONS =====

async function createItem(collection, item) {
  return apiCall('POST', `/api/${collection}`, item);
}

async function getItems(collection) {
  return apiCall('GET', `/api/data/${collection}`);
}

async function updateItem(collection, id, data) {
  return apiCall('PUT', `/api/${collection}/${id}`, data);
}

async function deleteItem(collection, id) {
  return apiCall('DELETE', `/api/${collection}/${id}`);
}

// ===== UI RENDERING =====

function showLoginScreen() {
  document.body.innerHTML = `
    <div class="flex items-center justify-center min-h-screen bg-background">
      <div class="text-center">
        <h1 class="text-4xl font-bold mb-4 text-accent-purple">R Net Internal</h1>
        <p class="text-gray-400 mb-8">Hệ thống quản lý nội bộ</p>
        <button onclick="loginWithGoogle()" class="bg-accent-purple text-white px-6 py-3 rounded-lg font-medium hover:opacity-90">
          Đăng nhập với Google
        </button>
      </div>
    </div>
  `;
}

function showApp() {
  // This is where you'd render your actual dashboard
  document.body.innerHTML = `
    <div class="min-h-screen bg-background text-white">
      <nav class="bg-sidebar border-b border-border p-4 flex justify-between items-center">
        <h1 class="text-2xl font-bold text-accent-purple">R Net Internal</h1>
        <button onclick="logout()" class="bg-accent-purple text-white px-4 py-2 rounded hover:opacity-90">
          Đăng xuất
        </button>
      </nav>

      <div class="p-6">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div class="bg-surface border border-border p-4 rounded-lg">
            <div class="text-gray-400">Người dùng</div>
            <div class="text-3xl font-bold text-accent-purple">${appState.data.users?.length || 0}</div>
          </div>
          <div class="bg-surface border border-border p-4 rounded-lg">
            <div class="text-gray-400">Dự án</div>
            <div class="text-3xl font-bold text-accent-pink">${appState.data.projects?.length || 0}</div>
          </div>
          <div class="bg-surface border border-border p-4 rounded-lg">
            <div class="text-gray-400">Nhiệm vụ</div>
            <div class="text-3xl font-bold text-accent-green">${appState.data.tasks?.length || 0}</div>
          </div>
          <div class="bg-surface border border-border p-4 rounded-lg">
            <div class="text-gray-400">Cuộc họp</div>
            <div class="text-3xl font-bold text-accent-slate">${appState.data.meetings?.length || 0}</div>
          </div>
        </div>

        <div id="app-content">
          <p>Loading modules...</p>
        </div>
      </div>
    </div>
  `;

  // Here you would load your actual app modules
  renderDashboard();
}

function renderDashboard() {
  const content = document.getElementById('app-content');
  if (!content) return;

  content.innerHTML = `
    <div class="space-y-6">
      <div class="bg-surface border border-border p-4 rounded-lg">
        <h2 class="text-xl font-bold mb-4">Dữ liệu hiện tại</h2>
        <pre class="text-sm overflow-auto max-h-96 bg-background p-3 rounded">
${JSON.stringify(appState.data, null, 2)}
        </pre>
      </div>
    </div>
  `;
}

// ===== EVENT LISTENERS =====

document.addEventListener('DOMContentLoaded', initializeApp);
