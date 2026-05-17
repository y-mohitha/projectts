CREATE DATABASE IF NOT EXISTS campus_event_portal;
USE campus_event_portal;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'participant',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    date DATETIME NOT NULL,
    venue VARCHAR(255) NOT NULL,
    seats INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS registrations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    event_id INT NOT NULL,
    registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    UNIQUE KEY unique_registration (user_id, event_id)
);

-- Insert some dummy events for initial testing
INSERT INTO events (title, description, date, venue, seats) VALUES
('Annual Tech Symposium', 'A gathering of tech enthusiasts to discuss the future of AI and Web3.', '2026-05-15 10:00:00', 'Main Auditorium', 200),
('Campus Hackathon 2026', '48-hour coding marathon. Build, innovate, and win exciting prizes!', '2026-06-10 09:00:00', 'Computer Science Block', 150),
('Career Fair', 'Meet top recruiters from leading tech companies.', '2026-04-20 11:00:00', 'University Sports Hall', 500);
