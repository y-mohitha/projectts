document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('add-event-form');
    const errorMsg = document.getElementById('admin-error');
    const successMsg = document.getElementById('admin-success');
    const submitBtn = document.getElementById('submit-btn');

    if (!Api.isAuthenticated()) {
        showError('admin-error', 'You must be logged in to create an event.');
        submitBtn.disabled = true;
        return;
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        errorMsg.style.display = 'none';
        successMsg.style.display = 'none';
        
        const title = document.getElementById('title').value;
        const date = document.getElementById('date').value.replace('T', ' ') + ':00'; // Format to MySQL DATETIME
        const venue = document.getElementById('venue').value;
        const seats = parseInt(document.getElementById('seats').value);
        const description = document.getElementById('description').value;

        submitBtn.disabled = true;
        submitBtn.textContent = 'Creating...';

        try {
            await Api.createEvent({ title, description, date, venue, seats });
            successMsg.textContent = 'Event created successfully!';
            successMsg.style.display = 'block';
            form.reset();
        } catch (error) {
            showError('admin-error', error.message);
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Create Event';
        }
    });
    // Fetch and display admin events list
    async function loadAdminEvents() {
        const eventsList = document.getElementById('admin-events-list');
        if (!eventsList) return;

        try {
            const events = await Api.getEvents();
            if (events.length === 0) {
                eventsList.innerHTML = '<p>No events have been created yet.</p>';
                return;
            }

            eventsList.innerHTML = '';
            events.forEach(event => {
                const card = document.createElement('div');
                card.style.background = 'var(--card-bg)';
                card.style.borderRadius = '12px';
                card.style.padding = '1.5rem';
                card.style.boxShadow = 'var(--shadow-sm)';
                card.style.border = '1px solid var(--border-color)';
                
                card.innerHTML = `
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <div>
                            <h4 style="margin: 0; font-size: 1.25rem;">${event.title}</h4>
                            <p style="margin: 0.25rem 0 0; color: var(--text-light); font-size: 0.9rem;">${formatDate(event.date)} | ${event.venue} | ${event.seats} seats remaining</p>
                        </div>
                        <button class="btn btn-secondary view-attendees-btn" data-id="${event.id}">View Attendees</button>
                    </div>
                    <div class="attendees-container" id="attendees-container-${event.id}" style="display: none; margin-top: 1.5rem; border-top: 1px solid var(--border-color); padding-top: 1.5rem;">
                        <p>Loading attendees...</p>
                    </div>
                `;
                eventsList.appendChild(card);
            });

            // Bind attendee buttons
            document.querySelectorAll('.view-attendees-btn').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    const eventId = e.target.getAttribute('data-id');
                    const container = document.getElementById(`attendees-container-${eventId}`);
                    
                    // Toggle visibility
                    if (container.style.display === 'block') {
                        container.style.display = 'none';
                        e.target.textContent = 'View Attendees';
                        return;
                    }
                    
                    container.style.display = 'block';
                    e.target.textContent = 'Hide Attendees';
                    
                    try {
                        const attendees = await Api.getEventAttendees(eventId);
                        if (attendees.length === 0) {
                            container.innerHTML = '<p style="color: var(--text-light); font-style: italic;">No attendees have registered for this event yet.</p>';
                            return;
                        }

                        let tableHTML = `
                            <table style="width: 100%; border-collapse: collapse; font-size: 0.95rem;">
                                <thead>
                                    <tr style="border-bottom: 2px solid var(--border-color); text-align: left;">
                                        <th style="padding: 0.75rem 0.5rem;">Name</th>
                                        <th style="padding: 0.75rem 0.5rem;">Email</th>
                                        <th style="padding: 0.75rem 0.5rem;">College</th>
                                        <th style="padding: 0.75rem 0.5rem;">Roll Number</th>
                                        <th style="padding: 0.75rem 0.5rem;">Department</th>
                                        <th style="padding: 0.75rem 0.5rem;">Year</th>
                                        <th style="padding: 0.75rem 0.5rem;">Registered At</th>
                                    </tr>
                                </thead>
                                <tbody>
                        `;
                        
                        attendees.forEach(user => {
                            tableHTML += `
                                <tr style="border-bottom: 1px solid var(--border-color);">
                                    <td style="padding: 0.75rem 0.5rem; font-weight: 500;">${user.name}</td>
                                    <td style="padding: 0.75rem 0.5rem; color: var(--text-light);">${user.email}</td>
                                    <td style="padding: 0.75rem 0.5rem; color: var(--text-light);">${user.college_name}</td>
                                    <td style="padding: 0.75rem 0.5rem; color: var(--text-light);">${user.student_id}</td>
                                    <td style="padding: 0.75rem 0.5rem; color: var(--text-light);">${user.department}</td>
                                    <td style="padding: 0.75rem 0.5rem; color: var(--text-light);">${user.year}</td>
                                    <td style="padding: 0.75rem 0.5rem; color: var(--text-light);">${formatDate(user.registration_date)}</td>
                                </tr>
                            `;
                        });
                        
                        tableHTML += '</tbody></table>';
                        container.innerHTML = tableHTML;
                    } catch (error) {
                        container.innerHTML = `<p style="color: var(--error-color);">Failed to load attendees: ${error.message}</p>`;
                    }
                });
            });

        } catch (error) {
            eventsList.innerHTML = `<p style="color: var(--error-color);">Error loading events: ${error.message}</p>`;
        }
    }

    loadAdminEvents();
});

// Reuse from main.js or redefine for simplicity to ensure it works here:
function showError(elementId, message) {
    const el = document.getElementById(elementId);
    if (el) {
        el.textContent = message;
        el.style.display = 'flex';
    }
}
