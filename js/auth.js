// ══ AUTH.JS — Google Sign In (Fixed) ══
window._currentUser = null;

// Configure Google provider
const googleProvider = new firebase.auth.GoogleAuthProvider();
googleProvider.addScope('email');
googleProvider.addScope('profile');
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Listen to auth state
auth.onAuthStateChanged(user => {
  window._currentUser = user;
  const signInBtn = document.getElementById('signInBtn');
  const chip = document.getElementById('userChip');
  const av = document.getElementById('userAv');
  const nm = document.getElementById('userNm');
  const wall = document.getElementById('ordersWall');

  if (user) {
    signInBtn?.classList.add('hidden');
    chip?.classList.remove('hidden');
    if (av) { av.src = user.photoURL || ''; av.style.display = user.photoURL ? '' : 'none'; }
    if (nm) nm.textContent = (user.displayName || user.email || 'User').split(' ')[0];
    wall?.classList.add('hidden');
    if (document.getElementById('tab-orders')?.classList.contains('active')) renderOrders();
  } else {
    signInBtn?.classList.remove('hidden');
    chip?.classList.add('hidden');
    wall?.classList.remove('hidden');
    const ol = document.getElementById('ordersList');
    if (ol) ol.innerHTML = '';
  }
});

function triggerGoogleLogin() {
  // Try popup first, fallback to redirect
  auth.signInWithPopup(googleProvider)
    .then(result => {
      // Success - auth state listener handles UI update
      console.log('Signed in:', result.user.email);
    })
    .catch(err => {
      if (err.code === 'auth/popup-blocked' || err.code === 'auth/popup-closed-by-user') {
        // Fallback to redirect
        auth.signInWithRedirect(googleProvider);
      } else if (err.code === 'auth/unauthorized-domain') {
        // Show helpful message for localhost testing
        showAuthError('Please open this site from a hosted URL (not file://). Try using a local server or deploy to Vercel/Netlify.');
      } else {
        showAuthError('Sign in failed: ' + err.message);
      }
    });
}

// Handle redirect result on page load
auth.getRedirectResult().then(result => {
  if (result && result.user) {
    console.log('Redirect sign in success:', result.user.email);
  }
}).catch(err => {
  if (err.code !== 'auth/no-auth-event') {
    console.warn('Redirect result error:', err.message);
  }
});

function showAuthError(msg) {
  const btn = document.getElementById('signInBtn');
  if (btn) {
    const orig = btn.innerHTML;
    btn.innerHTML = '<i class="fa fa-triangle-exclamation"></i> ' + msg.substring(0, 60);
    btn.style.background = '#fee2e2';
    btn.style.color = '#dc2626';
    setTimeout(() => { btn.innerHTML = orig; btn.style.background = ''; btn.style.color = ''; }, 5000);
  }
}

function doSignOut() {
  auth.signOut().then(() => {
    window._currentUser = null;
  }).catch(e => console.error(e));
}

window.triggerGoogleLogin = triggerGoogleLogin;
window.doSignOut = doSignOut;
