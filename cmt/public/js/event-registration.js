document.addEventListener('DOMContentLoaded', async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const eventId = urlParams.get('id');

    const loader = document.getElementById('reg-loader');
    const summary = document.getElementById('event-summary');
    const errorMsg = document.getElementById('reg-error');
    const successMsg = document.getElementById('reg-success');
    const confirmBtn = document.getElementById('confirm-btn');

    if (!Api.isAuthenticated()) {
        window.location.href = 'login.html';
        return;
    }

    if (!eventId) {
        loader.style.display = 'none';
        showError('reg-error', 'No event specified. Please return to the Events page.');
        return;
    }

    try {
        const event = await Api.request(`/events/${eventId}`);
        loader.style.display = 'none';

        if (event.seats <= 0) {
            showError('reg-error', 'This event is already fully booked.');
            return;
        }

        document.getElementById('event-title').textContent = event.title;
        document.getElementById('event-date').textContent = formatDate(event.date);
        document.getElementById('event-venue').textContent = event.venue;

        summary.style.display = 'block';
        document.getElementById('registration-form').style.display = 'block';
    } catch (error) {
        loader.style.display = 'none';
        showError('reg-error', 'Failed to load event details. ' + error.message);
    }

    document.getElementById('registration-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
            confirmBtn.disabled = true;
            confirmBtn.textContent = 'Processing...';
            hideError('reg-error');

            const payload = {
                eventId: eventId,
                studentId: document.getElementById('student-id').value,
                collegeName: document.getElementById('college-name').value,
                department: document.getElementById('department').value,
                year: document.getElementById('year').value
            };

            const response = await Api.registerForEvent(payload);

            successMsg.textContent = 'Success! You are registered for ' + response.message;
            successMsg.style.display = 'block';
            document.getElementById('registration-form').style.display = 'none';

            // Redirect automatically after a brief delay
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 2500);
        } catch (error) {
            showError('reg-error', error.message);
            confirmBtn.disabled = false;
            confirmBtn.textContent = 'Confirm My Registration';
        }
    });
});
