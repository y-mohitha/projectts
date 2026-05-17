const db = require('../config/db');

class Registration {
    static async registerUserForEvent(userId, eventId, studentId, collegeName, department, year) {
        // We use a transaction to ensure seats are decremented only if registration succeeds
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            // Check if already registered
            const [existing] = await connection.execute(
                'SELECT id FROM registrations WHERE user_id = ? AND event_id = ?',
                [userId, eventId]
            );
            if (existing.length > 0) {
                throw new Error('Already registered for this event');
            }

            // Decrement seat
            const [updateResult] = await connection.execute(
                'UPDATE events SET seats = seats - 1 WHERE id = ? AND seats > 0',
                [eventId]
            );
            if (updateResult.affectedRows === 0) {
                throw new Error('No seats available');
            }

            // Insert registration
            const [insertResult] = await connection.execute(
                'INSERT INTO registrations (user_id, event_id, student_id, college_name, department, year) VALUES (?, ?, ?, ?, ?, ?)',
                [userId, eventId, studentId, collegeName, department, year]
            );

            await connection.commit();
            return insertResult.insertId;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    static async getUserRegistrations(userId) {
        const query = `
            SELECT r.id as registration_id, r.registration_date, e.* 
            FROM registrations r
            JOIN events e ON r.event_id = e.id
            WHERE r.user_id = ?
            ORDER BY e.date ASC
        `;
        const [rows] = await db.execute(query, [userId]);
        return rows;
    }

    static async cancelRegistration(userId, eventId) {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            const [existing] = await connection.execute(
                'SELECT id FROM registrations WHERE user_id = ? AND event_id = ?',
                [userId, eventId]
            );
            if (existing.length === 0) {
                throw new Error('Not registered for this event');
            }

            await connection.execute(
                'DELETE FROM registrations WHERE user_id = ? AND event_id = ?',
                [userId, eventId]
            );

            await connection.execute(
                'UPDATE events SET seats = seats + 1 WHERE id = ?',
                [eventId]
            );

            await connection.commit();
            return true;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }
}

module.exports = Registration;
