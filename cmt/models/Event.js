const db = require('../config/db');

class Event {
    static async findAll() {
        const [rows] = await db.execute('SELECT * FROM events ORDER BY date ASC');
        return rows;
    }

    static async create(title, description, date, venue, seats) {
        const [result] = await db.execute(
            'INSERT INTO events (title, description, date, venue, seats) VALUES (?, ?, ?, ?, ?)',
            [title, description, date, venue, seats]
        );
        return result.insertId;
    }

    static async findById(id) {
        const [rows] = await db.execute('SELECT * FROM events WHERE id = ?', [id]);
        return rows[0];
    }

    static async decrementSeats(eventId, connection = db) {
        const [result] = await connection.execute(
            'UPDATE events SET seats = seats - 1 WHERE id = ? AND seats > 0',
            [eventId]
        );
        return result.affectedRows > 0;
    }

    static async getAttendees(eventId) {
        const [rows] = await db.execute(
            `SELECT u.id, u.name, u.email, r.student_id, r.college_name, r.department, r.year, r.registration_date 
             FROM registrations r 
             JOIN users u ON r.user_id = u.id 
             WHERE r.event_id = ? 
             ORDER BY r.registration_date DESC`,
            [eventId]
        );
        return rows;
    }
}

module.exports = Event;
