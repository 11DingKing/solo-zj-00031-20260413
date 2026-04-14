-- Create Department table
CREATE TABLE IF NOT EXISTS department (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    description VARCHAR(1000)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Create Employee table
CREATE TABLE IF NOT EXISTS employee (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(255) NOT NULL,
    last_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(50),
    position VARCHAR(255),
    department_id BIGINT NOT NULL,
    FOREIGN KEY (department_id) REFERENCES department(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insert sample departments
INSERT INTO department (name, description) VALUES 
('Engineering', 'Software development and engineering team'),
('Marketing', 'Marketing and sales promotion team'),
('Human Resources', 'Human resources and administration'),
('Finance', 'Financial management and accounting');

-- Insert sample employees
INSERT INTO employee (first_name, last_name, email, phone, position, department_id) VALUES 
('John', 'Doe', 'john.doe@example.com', '123-456-7890', 'Software Engineer', 1),
('Jane', 'Smith', 'jane.smith@example.com', '123-456-7891', 'Senior Developer', 1),
('Mike', 'Johnson', 'mike.johnson@example.com', '123-456-7892', 'Marketing Manager', 2),
('Sarah', 'Williams', 'sarah.williams@example.com', '123-456-7893', 'HR Specialist', 3),
('Tom', 'Brown', 'tom.brown@example.com', '123-456-7894', 'Financial Analyst', 4);
