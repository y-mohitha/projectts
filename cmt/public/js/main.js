document.addEventListener('DOMContentLoaded', () => {
    // Navigation highlighting and authentication logic
    const navDashboard = document.getElementById('nav-dashboard');
    const navAdmin = document.getElementById('nav-admin');
    const navLogin = document.getElementById('nav-login');
    const navRegister = document.getElementById('nav-register');
    const navLogout = document.getElementById('nav-logout');

    if (Api.isAuthenticated()) {
        const cachedIsAdmin = Api.isAdmin();
        if (navDashboard) navDashboard.style.display = cachedIsAdmin ? 'none' : 'inline-block';
        if (navAdmin) navAdmin.style.display = cachedIsAdmin ? 'inline-block' : 'none';
        if (navLogin) navLogin.style.display = 'none';
        if (navRegister) navRegister.style.display = 'none';
        
        Api.me().then(data => {
            const user = data.user;
            
            // Re-evaluate admin link visibility cleanly with the fresh role
            if (navAdmin) navAdmin.style.display = user.role === 'admin' ? 'inline-block' : 'none';
            if (navDashboard) navDashboard.style.display = user.role === 'admin' ? 'none' : 'inline-block';

            // Construct Beautiful Profile Badge
            const nav = document.querySelector('.nav');
            const profileDiv = document.createElement('div');
            profileDiv.className = 'user-profile-badge';
            
            const initials = user.name ? user.name.substring(0, 2).toUpperCase() : 'U';
            
            profileDiv.innerHTML = `
                <div class="avatar-circle">${initials}</div>
                <div class="profile-info">
                    <span class="profile-name">${user.name}</span>
                    <span class="profile-role ${user.role}">${user.role.toUpperCase()}</span>
                </div>
            `;

            // Keep the logout button at the very end
            if (navLogout) {
                navLogout.style.display = 'inline-block';
                navLogout.className = 'btn btn-secondary btn-logout'; // Make logout look distinct
                navLogout.addEventListener('click', (e) => {
                    e.preventDefault();
                    Api.logout();
                });
                
                nav.insertBefore(profileDiv, navLogout);
            } else {
                nav.appendChild(profileDiv);
            }
        }).catch(err => {
            Api.logout();
        });
    } else {
        if (navDashboard) navDashboard.style.display = 'none';
        if (navAdmin) navAdmin.style.display = 'none';
        if (navLogin) navLogin.style.display = 'inline-block';
        if (navRegister) navRegister.style.display = 'inline-block';
        if (navLogout) navLogout.style.display = 'none';
    }

    // Formatting utilities
    window.formatDate = (dateString) => {
        const options = { weekday: 'short', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        return new Date(dateString).toLocaleDateString('en-US', options);
    };

    window.showError = (elementId, message) => {
        const el = document.getElementById(elementId);
        if (el) {
            el.textContent = message;
            el.style.display = 'block';
        }
    };

    window.hideError = (elementId) => {
        const el = document.getElementById(elementId);
        if (el) {
            el.style.display = 'none';
        }
    };
});
