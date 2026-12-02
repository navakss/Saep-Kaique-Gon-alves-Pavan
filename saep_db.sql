CREATE DATABASE IF NOT EXISTS clinica_veterinaria
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE clinica_veterinaria;

CREATE TABLE IF NOT EXISTS Usuario (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(191) NOT NULL,
    email VARCHAR(191) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    ativo BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS Tutor (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(191) NOT NULL,
    cpfCriptografado VARCHAR(255) NOT NULL,
    telefone VARCHAR(30) NOT NULL,
    email VARCHAR(191) NOT NULL,
    endereco VARCHAR(191)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS Pet (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(191) NOT NULL,
    especie VARCHAR(100) NOT NULL,
    raca VARCHAR(100) NOT NULL,
    idade INT,
    tutorId INT NOT NULL,
    CONSTRAINT Pet_tutorId_fkey FOREIGN KEY (tutorId) REFERENCES Tutor(id)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS Agendamento (
    id INT AUTO_INCREMENT PRIMARY KEY,
    data DATETIME(3) NOT NULL,
    horario VARCHAR(5) NOT NULL,
    motivo VARCHAR(191) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Agendado',
    petId INT NOT NULL,
    CONSTRAINT Agendamento_petId_fkey FOREIGN KEY (petId) REFERENCES Pet(id)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Senha padrão: 123456 (hash bcrypt, custo 10).
INSERT INTO Usuario (nome, email, senha, ativo)
VALUES (
    'Administrador',
    'admin@clinica.com',
    '$2b$10$/Lzz9OqfbUoLaBgz6FSCruo302hC.WM.djnxD6MTmg91m8j8ZMYt2',
    TRUE
)
ON DUPLICATE KEY UPDATE
    nome = VALUES(nome),
    senha = VALUES(senha),
    ativo = TRUE;
