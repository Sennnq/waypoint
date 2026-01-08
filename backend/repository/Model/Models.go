package model

import "time"

// Project внутренняя структура (отражает таблицу project)
type Project struct {
	ID                 int
	NameProject        string
	DescriptionProject *string
	DateOfIssue        time.Time
	ManagerProject     int
	DateChange         *time.Time
	Status             string
}

type ProjectResponse struct {
	ID                 int    `json:"id"`
	NameProject        string `json:"name_project"`
	DescriptionProject string `json:"description_project,omitempty"`
	DateOfIssue        string `json:"date_of_issue"`
	ManagerProject     int    `json:"manager_project"`
	DateChange         string `json:"Date_change,omitempty"`
	Status             string `json:"status"`
}
type Task struct {
	ID              int
	NameTask        string
	DescriptionTask *string
	Status          string
	Deadline        time.Time
	DateOfIssue     time.Time
	TaskDoer        int
	ProjectID       int
	FileID          *int
	Priority        string
}

type TaskResponse struct {
	ID              int    `json:"id"`
	NameTask        string `json:"name_task"`
	DescriptionTask string `json:"description_task,omitempty"`
	Status          string `json:"status"`
	Deadline        string `json:"deadline"`
	DateOfIssue     string `json:"date_of_issue"`
	TaskDoer        int    `json:"task_doer"`
	ProjectID       int    `json:"project_id"`
	FileID          *int   `json:"file_id,omitempty"`
	Priority        string `json:"priority"`
}

type TaskInProject struct {
	ID              int
	NameTask        string
	DescriptionTask *string
	Status          string
	Deadline        time.Time
	DateOfIssue     time.Time
	TaskDoer        int
	ProjectID       int
	FileID          *int
	Priority        string
}

type TaskInProjectResponse struct {
	ID              int    `json:"id"`
	NameTask        string `json:"name_task"`
	DescriptionTask string `json:"description_task,omitempty"`
	Status          string `json:"status"`
	Deadline        string `json:"deadline"`
	DateOfIssue     string `json:"date_of_issue"`
	TaskDoer        int    `json:"task_doer"`
	ProjectID       int    `json:"project_id"`
	FileID          *int   `json:"file_id,omitempty"`
	Priority        string `json:"priority"`
}
