package repository

import (
	"database/sql"
	model "hatsukaze-backend/repository/Model"
	"log"
)

// ProjectExists проверяет наличие проекта в БД
func ProjectExists(db *sql.DB, id int) (bool, error) {
	var exists bool
	err := db.QueryRow(`SELECT EXISTS(SELECT 1 FROM project WHERE id=$1)`, id).Scan(&exists)
	return exists, err
}

// DeleteProject удаляет проект по ID
func DeleteProject(db *sql.DB, id int) error {
	_, err := db.Exec(`DELETE FROM project WHERE id=$1`, id)
	return err
}

// GetProjectsByUser возвращает проекты, где manager_project = userID
func GetProjectsByManager(db *sql.DB, userID int) ([]model.Project, error) {
	rows, err := db.Query(`
		SELECT id, name_project, description_project, date_of_issue, manager_project, date_change, status
		FROM project
		WHERE manager_project = $1`,
		userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var projects []model.Project
	for rows.Next() {
		var p model.Project
		err := rows.Scan(
			&p.ID,
			&p.NameProject,
			&p.DescriptionProject,
			&p.DateOfIssue,
			&p.ManagerProject,
			&p.DateChange,
			&p.Status)
		if err != nil {
			continue
		}
		projects = append(projects, p)
	}
	log.Printf("найдено проектов: %d", len(projects))

	return projects, nil
}

// GetAllProjects возвращает все записи из таблицы project
func GetAllProjects(db *sql.DB) ([]model.Project, error) {
	rows, err := db.Query(`
		SELECT id, name_project, description_project, date_of_issue,
		       manager_project, date_change, status
		FROM project
		ORDER BY id`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var list []model.Project
	for rows.Next() {
		var p model.Project
		if err := rows.Scan(
			&p.ID,
			&p.NameProject,
			&p.DescriptionProject,
			&p.DateOfIssue,
			&p.ManagerProject,
			&p.DateChange,
			&p.Status); err != nil {
			continue
		}
		list = append(list, p)
	}
	return list, rows.Err()
}
