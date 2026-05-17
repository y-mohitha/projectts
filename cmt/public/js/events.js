document.addEventListener('DOMContentLoaded', () => {
    const eventsGrid = document.getElementById('events-grid');
    const loader = document.getElementById('events-loader');
    const errorMsg = document.getElementById('events-error');

    async function loadEvents() {
        if (!eventsGrid) return;

        try {
            const events = await Api.getEvents();
            loader.style.display = 'none';

            if (events.length === 0) {
                eventsGrid.innerHTML = '<div class="error-msg" style="grid-column: 1 / -1; background-color: #e3f2fd; color: #0277bd; border-color: #b3e5fc;">No events found. Please check back later.</div>';
                return;
            }

            // Client-Side Search Engine
            const searchBar = document.getElementById('event-search-bar');
            
            const renderEvents = (filterText = '') => {
                eventsGrid.innerHTML = '';
                
                const filteredEvents = events.filter(e => {
                    const term = filterText.toLowerCase();
                    return e.title.toLowerCase().includes(term) || e.venue.toLowerCase().includes(term);
                });

                if (filteredEvents.length === 0) {
                    eventsGrid.innerHTML = '<div style="grid-column: 1 / -1; text-align: center; color: var(--text-light); padding: 2rem;">No events match your search criteria.</div>';
                    return;
                }

                filteredEvents.forEach(event => {
                    const card = document.createElement('div');
                    card.className = 'event-card';

                    const isFull = event.seats <= 0;
                    const remainingSeatsText = isFull ? 'Event Full' : `${event.seats} seats available`;
                    const badgeClass = isFull ? 'seats-badge full' : (event.seats < 10 ? 'seats-badge low' : 'seats-badge');

                    const btnHTML = isFull
                        ? `<button class="btn btn-secondary" disabled>Fully Booked</button>`
                        : `<a href="event-registration.html?id=${event.id}" class="btn btn-primary">Register</a>`;

                    const learnMoreBtn = `<a href="event-details.html?id=${event.id}" class="btn btn-secondary" style="margin-right: 10px; background: transparent; border: 1px solid var(--primary-color); color: var(--primary-color); box-shadow: none;">Learn More</a>`;

                    const loginPrompt = `<a href="login.html" class="btn btn-primary">Login to Register</a>`;

                    card.innerHTML = `
                        <div class="event-card-header">
                            <h3>${event.title}</h3>
                        </div>
                        <div class="event-card-body">
                            <div class="event-meta">
                                <p><strong>Date:</strong> ${formatDate(event.date)}</p>
                                <p><strong>Venue:</strong> ${event.venue}</p>
                            </div>
                            <div class="event-desc">
                                <p>${event.description}</p>
                            </div>
                        </div>
                        <div class="event-card-footer">
                            <span class="${badgeClass}">${remainingSeatsText}</span>
                            <div style="display: flex; align-items: center;">
                                ${learnMoreBtn}
                                ${Api.isAuthenticated() ? btnHTML : loginPrompt}
                            </div>
                        </div>
                    `;
                    eventsGrid.appendChild(card);
                });
            };

            // Render all initially
            renderEvents();

            // Bind Search Input
            if (searchBar) {
                // Style focus pseudo-class equivalent in JS
                searchBar.addEventListener('focus', () => searchBar.style.boxShadow = '0 0 0 3px rgba(99, 102, 241, 0.2)');
                searchBar.addEventListener('blur', () => searchBar.style.boxShadow = 'var(--shadow-sm)');
                
                searchBar.addEventListener('input', (e) => {
                    renderEvents(e.target.value);
                });
            }

        } catch (error) {
            loader.style.display = 'none';
            showError('events-error', 'Failed to load events: ' + error.message);
        }
    }

    loadEvents();

    // Global handler removed as we route to event-registration.html instead
});
