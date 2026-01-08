package handler

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"hatsukaze-backend/repository"
	model "hatsukaze-backend/repository/Model"
	"net/http"
	"strconv"
)

// sendError локальная копия (пока не вынесли в utils)
func sendError(w http.ResponseWriter, msg string, code int) {
	w.WriteHeader(code)
	json.NewEncoder(w).Encode(map[string]string{"error": msg})
}

// DeleteTask обработчик DELETE /tasks/{id}
func DeleteTask(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		idStr := r.PathValue("id")
		if idStr == "" {
			sendError(w, "id не найден", http.StatusBadRequest)
			return
		}

		id, err := strconv.Atoi(idStr)
		if err != nil {
			sendError(w, "id должен быть числом", http.StatusBadRequest)
			return
		}

		// 1. Проверяем существование
		exists, err := repository.TaskExists(db, id)
		if err != nil {
			sendError(w, "ошибка БД", http.StatusInternalServerError)
			return
		}
		if !exists {
			sendError(w, fmt.Sprintf("Задача с ID %d не найдена", id), http.StatusNotFound)
			return
		}

		// 2. Удаляем
		if err := repository.DeleteTask(db, id); err != nil {
			sendError(w, "ошибка при удалении", http.StatusInternalServerError)
			return
		}

		// 3. Успех
		w.WriteHeader(http.StatusOK)
		json.NewEncoder(w).Encode(map[string]string{"message": "задача удалена"})
	}
}

// GetTasksByTaskDoer обработчик GET /api/user/task?user_id=4
func GetTasksByTaskDoer(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		userIDStr := r.URL.Query().Get("user_id")
		userID, err := strconv.Atoi(userIDStr)
		if err != nil || userID < 1 {
			http.Error(w, "некорректный user_id", http.StatusBadRequest)
			return
		}

		tasks, err := repository.GetTasksByTaskDoer(db, userID)
		if err != nil {
			http.Error(w, "ошибка БД", http.StatusInternalServerError)
			return
		}

		// превращаем []model.Task → []TaskResponse
		resp := make([]model.TaskResponse, len(tasks))
		for i, t := range tasks {
			resp[i] = model.TaskResponse{
				ID:       t.ID,
				NameTask: t.NameTask,
				DescriptionTask: func() string {
					if t.DescriptionTask != nil {
						return *t.DescriptionTask
					}
					return ""
				}(),
				Status:      t.Status,
				Deadline:    t.Deadline.Format("2006-01-02 15:04:05"),
				DateOfIssue: t.DateOfIssue.Format("2006-01-02 15:04:05"),
				TaskDoer:    t.TaskDoer,
				ProjectID:   t.ProjectID,
				FileID:      t.FileID,
				Priority:    t.Priority,
			}
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(resp)
	}
}
func GetTasksByProject(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		projectIDStr := r.URL.Query().Get("project_id")
		projectID, err := strconv.Atoi(projectIDStr)
		if err != nil || projectID < 1 {
			http.Error(w, "некорректный project_id", http.StatusBadRequest)
			return
		}

		tasks, err := repository.GetTasksByProject(db, projectID)
		if err != nil {
			http.Error(w, "ошибка БД", http.StatusInternalServerError)
			return
		}

		// превращаем []model.TaskInProject → []TaskInProjectResponse
		resp := make([]model.TaskInProjectResponse, len(tasks))
		for i, t := range tasks {
			resp[i] = model.TaskInProjectResponse{
				ID:       t.ID,
				NameTask: t.NameTask,
				DescriptionTask: func() string {
					if t.DescriptionTask != nil {
						return *t.DescriptionTask
					}
					return ""
				}(),
				Status:      t.Status,
				Deadline:    t.Deadline.Format("2006-01-02 15:04:05"),
				DateOfIssue: t.DateOfIssue.Format("2006-01-02 15:04:05"),
				TaskDoer:    t.TaskDoer,
				ProjectID:   t.ProjectID,
				FileID:      t.FileID,
				Priority:    t.Priority,
			}
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(resp)
	}
}
