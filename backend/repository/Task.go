package repository

import (
	"database/sql"
	model "hatsukaze-backend/repository/Model"
	"log"
)

// TaskExists проверяет наличие задачи в БД
func TaskExists(db *sql.DB, id int) (bool, error) {
	var exists bool
	err := db.QueryRow(`SELECT EXISTS(SELECT 1 FROM task WHERE id=$1)`, id).Scan(&exists)
	return exists, err
}

// DeleteTask удаляет задачу по ID
func DeleteTask(db *sql.DB, id int) error {
	_, err := db.Exec(`DELETE FROM task WHERE id=$1`, id)
	return err
}

func GetTasksByTaskDoer(db *sql.DB, userID int) ([]model.Task, error) {
	rows, err := db.Query(`
		SELECT id, name_task, description_task, status, deadline, date_of_issue, task_doer, project_id, file_id, priority
		FROM task
		WHERE task_doer = $1`,
		userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var tasks []model.Task
	for rows.Next() {
		var t model.Task
		err := rows.Scan(
			&t.ID,
			&t.NameTask,
			&t.DescriptionTask,
			&t.Status,
			&t.Deadline,
			&t.DateOfIssue,
			&t.TaskDoer,
			&t.ProjectID,
			&t.FileID,
			&t.Priority)
		if err != nil {
			continue
		}
		tasks = append(tasks, t)
	}
	log.Printf("найдено задач: %d", len(tasks))

	return tasks, nil
}

func GetTasksByProject(db *sql.DB, projectID int) ([]model.TaskInProject, error) {
	rows, err := db.Query(`
		SELECT id, name_task, description_task, status, deadline, date_of_issue,
		       task_doer, project_id, file_id, priority
		FROM task
		WHERE project_id = $1`,
		projectID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var tasks []model.TaskInProject
	for rows.Next() {
		var t model.TaskInProject
		err := rows.Scan(
			&t.ID,
			&t.NameTask,
			&t.DescriptionTask,
			&t.Status,
			&t.Deadline,
			&t.DateOfIssue,
			&t.TaskDoer,
			&t.ProjectID,
			&t.FileID,
			&t.Priority)
		if err != nil {
			continue
		}
		tasks = append(tasks, t)
	}
	log.Printf("найдено задач: %d", len(tasks))

	return tasks, nil
}
