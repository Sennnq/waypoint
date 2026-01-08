-- Подключаемся к созданной базе (она создается в docker-compose)
\c project_test;
--БД отделов
create table departments (
ID SERIAL PRIMARY KEY,
Name VARCHAR(100) NOT NULL
);

--БД пользователей
create table users (
ID SERIAL PRIMARY KEY,
First_name VARCHAR(50) NOT NULL,
Last_name VARCHAR(100) NOT NULL,
Middle_name VARCHAR(100), --отчество
Department INT,
Email VARCHAR(100),
Phone VARCHAR(50),
Password VARCHAR(200) NOT NULL,
FOREIGN KEY (Department) REFERENCES departments(ID)
);

--БД файлов
create table files (
ID SERIAL PRIMARY KEY,
Name_file VARCHAR(50) NOT NULL,
File_link VARCHAR(500) NOT NULL --сам файл (ссылка на облако)
);

-- Сначала создаем типы ENUM
CREATE TYPE task_status AS ENUM ('1', '2', '3', '4');
CREATE TYPE task_priority AS ENUM ('1', '2', '3');
CREATE TYPE project_status AS ENUM ('1', '2', '3', '4');

--БД проектов
create table project (
ID SERIAL PRIMARY KEY,
Name_project VARCHAR(50) NOT NULL,
Description_project TEXT, --описание
Date_of_issue TIMESTAMP NOT NULL, --дата выдачи
Manager_project INT NOT NULL, --руководитель проекта
Date_change TIMESTAMP, --дата изменения
Status project_status, -- статус проектов
FOREIGN KEY (Manager_project) REFERENCES users(ID)
);

--БД канбан-доски
create table board (
ID SERIAL PRIMARY KEY,
Name_board VARCHAR(50) NOT NULL,
Project_id INT, --отношение к проекту
FOREIGN KEY (Project_id) REFERENCES project(ID)
);

--БД заданий
create table task (
ID SERIAL PRIMARY KEY,
Name_task VARCHAR(50) NOT NULL,
Description_task TEXT,
Status task_status,
Deadline TIMESTAMP NOT NULL,
Date_of_issue TIMESTAMP NOT NULL, --дата выдачи
Task_doer INT NOT NULL, --исполнитель
Project_id INT NOT NULL,
File_id INT,
Priority task_priority,
FOREIGN KEY (Task_doer) REFERENCES users(ID),
FOREIGN KEY (File_id) REFERENCES files(ID),
FOREIGN KEY (Project_id) REFERENCES project(ID)
);

-- Заполнение отделов
INSERT INTO departments (Name) VALUES
('Отдел 4'),
('Отдел 3'),
('Отдел 2'),
('Отдел 1');

-- Заполнение пользователей
INSERT INTO users (First_name, Last_name, Middle_name, Department, Email, Phone, Password) VALUES
('Наруто', 'Узумаки', NULL, 1, 'naruto@konoha.com', 79161234567, '123'),
('Саске', 'Учиха', NULL, 1, 'sasuke@konoha.com', 79162345678, '456'),
('Сакура', 'Харуно', NULL, 2, 'sakura@konoha.com', 79163456789, '789'),
('Какаши', 'Хатаке', NULL, 3, 'kakashi@konoha.com', 79164567890, '012'),
('Хината', 'Хьюга', NULL, 4, 'hinata@konoha.com', 79165678901, '345'),
('Шикамару', 'Нара', NULL, 2, 'shikamaru@konoha.com', 79166789012, '678'),
('UserAdmin', 'ADD', NULL, 1, 'UserAdmin@konoha.com', 79166789013, 'add123');

-- Заполнение проектов
INSERT INTO project (Name_project, Description_project, Date_of_issue, Manager_project, Date_change, Status) VALUES
('Миссия по спасению', 'Операция по спасению Саске от Орочимару', '2024-01-10 09:00:00', 4, NULL, '4'),
('Защита Конохи', 'Оборона деревни скрытого листа', '2024-01-15 10:00:00', 4, NULL, '3'),
('Разработка Расенгана', 'Создание новой техники', '2024-01-05 08:30:00', 1, NULL, '4'),
('Экспедиция в Землю Волн', 'Дипломатическая и разведывательная миссия: установление торговых путей и поиск артефактов', '2024-01-05 08:30:00', 1, NULL, '1'),
('Спасение Гаары', 'Экстренная вылазка в пустыню для освобождения казекаге из плена Акацуки', '2024-01-05 08:30:00', 1, NULL, '3'),
('Победа над Пэйном', 'Оборона Конохи и бой против шести путей Пэйна для защиты деревни', '2024-01-05 08:30:00', 1, NULL, '2'),
('Разработка Расенгана', 'Создание новой техники', '2024-01-05 08:30:00', 1, NULL, '2');

-- Заполнение канбан-досок
INSERT INTO board (Name_board, Project_id) VALUES
('Готово', 1),
('В работе', 1),
('Тестирование', 1);

-- Заполнение файлов
INSERT INTO files (Name_file, File_link) VALUES
('файл1', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'),
('файл2', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'),
('файл3', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'),
('файл4', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
-- Заполнение заданий
INSERT INTO task (Name_task, Description_task, Status, Deadline, Date_of_issue, Task_doer, Project_id, File_id, Priority) VALUES
('Разведка территории', 'Провести разведку вокруг лагеря Орочимару', '1', '2025-02-10 18:00:00', '2024-01-12 09:00:00', 2, 1, 2, '1'),
('Подготовка снаряжения', 'Подготовить все необходимое снаряжение для миссии', '2', '2025-01-25 17:00:00', '2024-01-11 10:30:00', 1, 2, NULL, '2'),
('Изучение техник', 'Изучить новые техники для предстоящего сражения', '3', '2025-02-05 20:00:00', '2024-01-08 14:00:00', 3, 1, 3, '1'),
('Координация с союзниками', 'Наладить связь с союзными деревнями', '1', '2025-03-01 16:00:00', '2024-01-18 11:00:00', 6, 3, 1, '3'),
('Подготовка к патрулированию', 'Подготовить все необходимое снаряжение для наряда дневальным', '1', '2024-01-18 17:00:00', '2023-01-18 17:00:00', 1, 2, NULL, '1'),
('Патрулирование границы', 'Обеспечить безопасность северного пограничного поста в течение 12 часов', '1', '2025-01-25 17:00:00', '2024-01-11 10:30:00', 3, 2, NULL, '3'),
('Помочь отремонтировать мост', 'Участвовать в восстановлении моста между деревнями, использовать клонов для ускорения работ', '3', '2025-01-25 17:00:00', '2024-01-11 10:30:00', 1, 2, NULL, '2');

--('Патрулирование границы', 'Обеспечить безопасность северного пограничного поста в течение 12 часов', '1', '2025-01-25 17:00:00', '2024-01-11 10:30:00', 3, 2, NULL, '3'),
--('Помочь отремонтировать мост', 'Участвовать в восстановлении моста между деревнями, использовать клонов для ускорения работ', '3', '2025-01-25 17:00:00', '2024-01-11 10:30:00', 1, 2, NULL, '2');