// js/auth.js

// Get the currently logged-in user (or null)
async function getCurrentUser() {
  const { data: { user } } = await db.auth.getUser();
  return user;
}

// Get the logged-in user's profile row from public.profiles
async function getCurrentProfile() {
  const user = await getCurrentUser();
  if (!user) return null;

  const { data, error } = await db
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (error) {
    console.error('Error loading profile:', error.message);
    return null;
  }
  return data;
}

// Redirect to login.html if not signed in
async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    window.location.href = 'login.html';
    return null;
  }
  return user;
}

// Sign out and go back to homepage
async function logout() {
  await db.auth.signOut();
  window.location.href = 'index.html';
}

// Update navigation links based on login state
async function updateNavbar() {
  const navAuth = document.getElementById('nav-auth');
  if (!navAuth) return;

  const profile = await getCurrentProfile();
  if (profile) {
    const adminLink = profile.role === 'admin'
      ? `<a href="admin.html" class="text-sm font-medium text-orange-600 hover:underline">Admin</a>`
      : '';
    navAuth.innerHTML = `
      ${adminLink}
      <a href="dashboard.html" class="text-sm font-medium text-slate-700 hover:text-indigo-600">Dashboard</a>
      <button onclick="logout()" class="text-sm font-medium text-red-600 hover:underline">Logout</button>
    `;
  } else {
    navAuth.innerHTML = `
      <a href="login.html" class="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">Login / Join</a>
    `;
  }
}