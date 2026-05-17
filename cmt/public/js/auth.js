document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const btn = loginForm.querySelector('button');

            try {
                btn.disabled = true;
                btn.textContent = 'Logging in...';
                hideError('login-error');

                await Api.login(email, password);
                window.location.href = 'index.html';
            } catch (error) {
                showError('login-error', error.message);
                btn.disabled = false;
                btn.textContent = 'Login';
            }
        });
    }

    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const btn = registerForm.querySelector('button');

            try {
                btn.disabled = true;
                btn.textContent = 'Registering...';
                hideError('register-error');

                await Api.register(name, email, password);
                window.location.href = 'index.html';
            } catch (error) {
                showError('register-error', error.message);
                btn.disabled = false;
                btn.textContent = 'Register';
            }
        });
    }
});
