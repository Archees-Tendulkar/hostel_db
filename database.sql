DROP TABLE IF EXISTS complaint CASCADE;
DROP TABLE IF EXISTS payment CASCADE;
DROP TABLE IF EXISTS allocation CASCADE;
DROP TABLE IF EXISTS room CASCADE;
DROP TABLE IF EXISTS warden CASCADE;
DROP TABLE IF EXISTS staff CASCADE;
DROP TABLE IF EXISTS student CASCADE;
DROP TABLE IF EXISTS hostel CASCADE;

CREATE TABLE hostel (
    hostel_id SERIAL PRIMARY KEY,
    hostel_name VARCHAR(100) NOT NULL,
    hostel_type VARCHAR(20) NOT NULL CHECK (hostel_type IN ('Boys', 'Girls')),
    location VARCHAR(100) NOT NULL
);

CREATE TABLE student (
    student_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    gender VARCHAR(20) NOT NULL CHECK (gender IN ('Male', 'Female')),
    department VARCHAR(100) NOT NULL,
    year INT NOT NULL CHECK (year BETWEEN 1 AND 4),
    phone VARCHAR(15) UNIQUE NOT NULL
);

CREATE TABLE warden (
    warden_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(15) UNIQUE NOT NULL,
    hostel_id INT UNIQUE,
    FOREIGN KEY (hostel_id) REFERENCES hostel(hostel_id) ON DELETE SET NULL
);

CREATE TABLE room (
    room_id SERIAL PRIMARY KEY,
    room_number VARCHAR(20) NOT NULL,
    capacity INT NOT NULL CHECK (capacity > 0),
    floor INT NOT NULL,
    hostel_id INT NOT NULL,
    FOREIGN KEY (hostel_id) REFERENCES hostel(hostel_id) ON DELETE CASCADE
);

CREATE TABLE allocation (
    allocation_id SERIAL PRIMARY KEY,
    allocation_date DATE NOT NULL,
    checkout_date DATE,
    academic_year VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('Active', 'Completed')),
    student_id INT NOT NULL,
    room_id INT NOT NULL,
    FOREIGN KEY (student_id) REFERENCES student(student_id) ON DELETE CASCADE,
    FOREIGN KEY (room_id) REFERENCES room(room_id) ON DELETE CASCADE
);

CREATE TABLE payment (
    payment_id SERIAL PRIMARY KEY,
    amount DECIMAL(10,2) NOT NULL CHECK (amount >= 0),
    payment_date DATE NOT NULL,
    payment_mode VARCHAR(20) NOT NULL CHECK (payment_mode IN ('Cash', 'UPI', 'Card', 'Net Banking')),
    payment_type VARCHAR(30) NOT NULL,
    student_id INT NOT NULL,
    FOREIGN KEY (student_id) REFERENCES student(student_id) ON DELETE CASCADE
);

CREATE TABLE staff (
    staff_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    role VARCHAR(50) NOT NULL,
    phone VARCHAR(15) UNIQUE NOT NULL
);

CREATE TABLE complaint (
    complaint_id SERIAL PRIMARY KEY,
    complaint_date DATE NOT NULL,
    complaint_type VARCHAR(50) NOT NULL,
    description TEXT NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('Pending', 'In Progress', 'Resolved')),
    student_id INT NOT NULL,
    room_id INT NOT NULL,
    FOREIGN KEY (student_id) REFERENCES student(student_id) ON DELETE CASCADE,
    FOREIGN KEY (room_id) REFERENCES room(room_id) ON DELETE CASCADE
);