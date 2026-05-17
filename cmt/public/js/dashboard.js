document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('registrations-grid');
    const loader = document.getElementById('registrations-loader');
    const errorMsg = document.getElementById('registrations-error');

    // Protect route
    if (!Api.isAuthenticated()) {
        window.location.href = 'login.html';
        return;
    }

    async function loadRegistrations() {
        if (!grid) return;

        try {
            const registrations = await Api.getMyRegistrations();
            loader.style.display = 'none';

            if (registrations.length === 0) {
                grid.innerHTML = `
                    <div style="grid-column: 1 / -1; text-align: center; padding: 3rem;">
                        <p style="font-size: 1.2rem; margin-bottom: 1rem; color: #666;">You haven't registered for any events yet.</p>
                        <a href="index.html" class="btn btn-primary">Browse Events</a>
                    </div>
                `;
                return;
            }

            grid.innerHTML = '';
            registrations.forEach(reg => {
                const card = document.createElement('div');
                card.className = 'event-card';
                card.style.borderTop = '4px solid #2e7d32'; // Green top border to indicate success status

                card.innerHTML = `
                    <div class="event-card-header" style="background-color: #f7f9fa; color: #333; border-bottom: 1px solid #ddd;">
                        <h3 style="color: #003366;">${reg.title}</h3>
                    </div>
                    <div class="event-card-body">
                        <div class="event-meta">
                            <p><strong>Date:</strong> ${formatDate(reg.date)}</p>
                            <p><strong>Venue:</strong> ${reg.venue}</p>
                            <p><strong>Registered On:</strong> ${formatDate(reg.registration_date)}</p>
                        </div>
                        <div class="event-desc">
                            <p>${reg.description}</p>
                        </div>
                    </div>
                    </div>
                    <div class="event-card-footer" style="display: flex; justify-content: space-between; align-items: center;">
                        <span class="seats-badge registered">✓ Registered</span>
                        <button class="btn btn-secondary cancel-btn" data-id="${reg.id}" style="background: transparent; color: var(--error-color); border: 1px solid var(--error-color); box-shadow: none; padding: 0.35rem 0.85rem; font-size: 0.85rem;">Cancel Seat</button>
                    </div>
                `;
                grid.appendChild(card);
            });

            // Bind Cancel Buttons
            document.querySelectorAll('.cancel-btn').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    if (!confirm('Are you sure you want to cancel your registration? This will free up your seat for someone else.')) return;
                    
                    const eventId = e.target.getAttribute('data-id');
                    e.target.disabled = true;
                    e.target.textContent = 'Canceling...';
                    errorMsg.style.display = 'none';

                    try {
                        await Api.cancelRegistration(eventId);
                        loadRegistrations(); // Refresh the grid natively
                    } catch (err) {
                        showError('registrations-error', 'Failed to cancel: ' + err.message);
                        e.target.disabled = false;
                        e.target.textContent = 'Cancel Seat';
                    }
                });
            });
        } catch (error) {
            loader.style.display = 'none';
            showError('registrations-error', 'Failed to load your registrations. ' + error.message);
        }
    }

    loadRegistrations();
});
