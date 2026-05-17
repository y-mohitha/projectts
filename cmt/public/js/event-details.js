document.addEventListener('DOMContentLoaded', async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const eventId = urlParams.get('id');

    const loader = document.getElementById('details-loader');
    const container = document.getElementById('event-details-container');
    const errorMsg = document.getElementById('details-error');

    if (!eventId) {
        loader.style.display = 'none';
        showError('details-error', 'No event specified. Please return to the Events page.');
        return;
    }

    try {
        const event = await Api.request(`/events/${eventId}`);
        loader.style.display = 'none';

        const isFull = event.seats <= 0;
        const remainingSeatsText = isFull ? 'Status: Fully Booked' : `${event.seats} seats available`;
        const badgeClass = isFull ? 'seats-badge full' : 'seats-badge';

        const btnHTML = isFull
            ? `<button class="btn btn-secondary btn-block" disabled style="margin-top: 1.5rem;">Fully Booked</button>`
            : `<a href="event-registration.html?id=${event.id}" class="btn btn-primary btn-block" style="margin-top: 1.5rem;">Register for this Event</a>`;

        const loginPrompt = `<a href="login.html" class="btn btn-primary btn-block" style="margin-top: 1.5rem;">Login to Register</a>`;

        container.innerHTML = `
            <div class="event-card-header" style="padding: 3rem 2rem;">
                <h2 style="font-size: 2.5rem;">${event.title}</h2>
            </div>
            <div class="event-card-body" style="padding: 3rem 2rem;">
                <div class="event-meta" style="margin-bottom: 2rem; display: flex; flex-direction: row; gap: 2rem; justify-content: space-between;">
                    <div style="display: flex; flex-direction: column; gap: 0.5rem; flex: 1;"><strong>Date & Time:</strong> ${formatDate(event.date)}</div>
                    <div style="display: flex; flex-direction: column; gap: 0.5rem; flex: 1;"><strong>Venue:</strong> ${event.venue}</div>
                    <div style="display: flex; flex-direction: column; gap: 0.5rem; flex: 1;"><strong>Availability:</strong> <div><span class="${badgeClass}">${remainingSeatsText}</span></div></div>
                </div>
                
                <h3 style="margin-bottom: 1rem; color: var(--primary-dark);">About this event</h3>
                <div class="event-desc" style="font-size: 1.1rem; line-height: 1.8;">
                    <p>${event.description}</p>
                </div>
                
                <hr style="margin: 2rem 0; border: 0; height: 1px; background: var(--border-color);" />
                
                ${Api.isAuthenticated() ? btnHTML : loginPrompt}
            </div>
        `;
        container.style.display = 'block';
    } catch (error) {
        loader.style.display = 'none';
        showError('details-error', 'Event not found or failed to load. ' + error.message);
    }
});
