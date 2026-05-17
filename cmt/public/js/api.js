class Api {
    static baseUrl = '/api';

    static getToken() {
        return localStorage.getItem('token');
    }

    static setToken(token) {
        localStorage.setItem('token', token);
    }

    static removeToken() {
        localStorage.removeItem('token');
    }

    static getRole() {
        return localStorage.getItem('role') || 'participant';
    }

    static setRole(role) {
        localStorage.setItem('role', role);
    }

    static removeRole() {
        localStorage.removeItem('role');
    }

    static isAuthenticated() {
        return !!this.getToken();
    }

    static isAdmin() {
        return this.getRole() === 'admin';
    }

    static async request(endpoint, options = {}) {
        const url = `${this.baseUrl}${endpoint}`;
        const headers = {
            'Content-Type': 'application/json',
            ...(options.headers || {})
        };

        const token = this.getToken();
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const config = {
            ...options,
            headers
        };

        if (config.body && typeof config.body === 'object') {
            config.body = JSON.stringify(config.body);
        }

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                // Handle 401 specifically to logout if token is expired
                if (response.status === 401 && endpoint !== '/auth/login') {
                    this.removeToken();
                    window.location.href = 'login.html';
                }
                throw new Error(data.message || 'Something went wrong');
            }

            return data;
        } catch (error) {
            throw error;
        }
    }

    // Auth API
    static async me() {
        const data = await this.request('/auth/me');
        if (data.user && data.user.role) {
            this.setRole(data.user.role);
        }
        return data;
    }

    static async login(email, password) {
        const data = await this.request('/auth/login', {
            method: 'POST',
            body: { email, password }
        });
        this.setToken(data.token);
        if (data.user && data.user.role) this.setRole(data.user.role);
        return data;
    }

    static async register(name, email, password) {
        const data = await this.request('/auth/register', {
            method: 'POST',
            body: { name, email, password }
        });
        this.setToken(data.token);
        if (data.user && data.user.role) this.setRole(data.user.role);
        return data;
    }

    static logout() {
        this.removeToken();
        this.removeRole();
        window.location.href = 'index.html';
    }

    // Events API
    static async getEvents() {
        return this.request('/events');
    }

    static async createEvent(eventData) {
        return this.request('/events', {
            method: 'POST',
            body: eventData
        });
    }

    static async getEventAttendees(eventId) {
        return this.request(`/events/${eventId}/attendees`);
    }

    // Registrations API
    static async registerForEvent(registrationData) {
        return this.request('/registrations', {
            method: 'POST',
            body: registrationData
        });
    }

    static async getMyRegistrations() {
        return this.request('/registrations/me');
    }

    static async cancelRegistration(eventId) {
        return this.request(`/registrations/${eventId}`, {
            method: 'DELETE'
        });
    }
}
