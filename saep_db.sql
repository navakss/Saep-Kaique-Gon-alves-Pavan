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

-- 1) USUÁRIOS: 3 registros
INSERT INTO Usuario (id, nome, email, senha, ativo) VALUES
(1, 'Administrador', 'admin@clinica.com', '$2b$10$/Lzz9OqfbUoLaBgz6FSCruo302hC.WM.djnxD6MTmg91m8j8ZMYt2', TRUE),
(2, 'Recepção', 'recepcao@clinica.com', '$2b$10$/Lzz9OqfbUoLaBgz6FSCruo302hC.WM.djnxD6MTmg91m8j8ZMYt2', TRUE),
(3, 'Veterinário', 'veterinario@clinica.com', '$2b$10$/Lzz9OqfbUoLaBgz6FSCruo302hC.WM.djnxD6MTmg91m8j8ZMYt2', TRUE)
ON DUPLICATE KEY UPDATE
    nome = VALUES(nome),
    email = VALUES(email),
    senha = VALUES(senha),
    ativo = VALUES(ativo);

-- 2) TUTORES: 3 registros
-- CPFs fictícios: 11111111111, 22222222222 e 33333333333 (armazenados criptografados).
INSERT INTO Tutor (id, nome, cpfCriptografado, telefone, email, endereco) VALUES
(1, 'Ana Souza', '54536341c245c51d585090ac.739540466871e343e33c495a7849dbd9.1faf9b6ddf888864bda7e6', '(19) 99999-1001', 'ana.souza@email.com', 'Rua das Flores, 120'),
(2, 'Carlos Oliveira', '3fa85052387c5707e81eca6b.868e1cfd0aefefb5530c841e787f7c02.afda53b88ec48935ce8c2e', '(19) 99999-1002', 'carlos.oliveira@email.com', 'Avenida Brasil, 250'),
(3, 'Juliana Costa', 'f3672b0664b77d3034077d10.9031e645e5db671cfca7f4c5de552323.c177cabfe4ced24c204776', '(19) 99999-1003', 'juliana.costa@email.com', 'Rua das Acácias, 80')
ON DUPLICATE KEY UPDATE
    nome = VALUES(nome),
    cpfCriptografado = VALUES(cpfCriptografado),
    telefone = VALUES(telefone),
    email = VALUES(email),
    endereco = VALUES(endereco);

-- 3) PETS: 3 registros (cada pet vinculado a um tutor).
INSERT INTO Pet (id, nome, especie, raca, idade, tutorId) VALUES
(1, 'Thor', 'Cachorro', 'Golden Retriever', 4, 1),
(2, 'Mingau', 'Gato', 'Siamês', 2, 2),
(3, 'Bob', 'Cachorro', 'Vira-lata', 6, 3)
ON DUPLICATE KEY UPDATE
    nome = VALUES(nome),
    especie = VALUES(especie),
    raca = VALUES(raca),
    idade = VALUES(idade),
    tutorId = VALUES(tutorId);

-- 4) AGENDAMENTOS: 3 registros (cada agendamento vinculado a um pet).
INSERT INTO Agendamento (id, data, horario, motivo, status, petId) VALUES
(1, '2026-12-03 00:00:00.000', '09:00', 'Consulta de rotina', 'Agendado', 1),
(2, '2026-12-04 00:00:00.000', '14:30', 'Vacinação', 'Confirmado', 2),
(3, '2026-12-05 00:00:00.000', '10:00', 'Avaliação dermatológica', 'Agendado', 3)
ON DUPLICATE KEY UPDATE
    data = VALUES(data),
    horario = VALUES(horario),
    motivo = VALUES(motivo),
    status = VALUES(status),
    petId = VALUES(petId);

-- Conferência: cada SELECT deve retornar 3 registros de exemplo.
SELECT * FROM Usuario WHERE id IN (1, 2, 3);
SELECT id, nome, telefone, email, endereco FROM Tutor WHERE id IN (1, 2, 3);
SELECT * FROM Pet WHERE id IN (1, 2, 3);
SELECT * FROM Agendamento WHERE id IN (1, 2, 3);
