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

// DeleteProject обработчик DELETE /projects/{id}
func DeleteProject(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		idStr := r.PathValue("id")
		if idStr == "" {
			sendError(w, "id проекта не найден", http.StatusBadRequest)
			return
		}

		id, err := strconv.Atoi(idStr)
		if err != nil {
			sendError(w, "id проекта должен быть числом", http.StatusBadRequest)
			return
		}

		// 1. Проверяем существование
		exists, err := repository.ProjectExists(db, id)
		if err != nil {
			sendError(w, "ошибка БД при проверке проекта", http.StatusInternalServerError)
			return
		}
		if !exists {
			sendError(w, fmt.Sprintf("Проект с ID %d не найден", id), http.StatusNotFound)
			return
		}

		// 2. Удаляем
		if err := repository.DeleteProject(db, id); err != nil {
			sendError(w, "ошибка при удалении проекта", http.StatusInternalServerError)
			return
		}

		// 3. Успех
		w.WriteHeader(http.StatusOK)
		json.NewEncoder(w).Encode(map[string]string{"message": "проект удалён"})
	}
}

// GetProjectsByUser обработчик GET /api/projects/user?user_id=
func GetProjectsByManager(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		userIDStr := r.URL.Query().Get("user_id")
		userID, err := strconv.Atoi(userIDStr)
		if err != nil || userID < 1 {
			http.Error(w, "некорректный user_id", http.StatusBadRequest)
			return
		}

		projects, err := repository.GetProjectsByManager(db, userID)
		if err != nil {
			http.Error(w, "ошибка БД", http.StatusInternalServerError)
			return
		}

		// превращаем []model.Project → []ProjectResponse
		resp := make([]model.ProjectResponse, len(projects))
		for i, p := range projects {
			resp[i] = model.ProjectResponse{
				ID:                 p.ID,
				NameProject:        p.NameProject,
				DescriptionProject: func() string {
    				if p.DescriptionProject != nil {
        				return *p.DescriptionProject
					}
					return ""
				}(),
				DateOfIssue:        p.DateOfIssue.Format("2006-01-02 15:04:05"),
				ManagerProject:     p.ManagerProject,
				Status:             p.Status,
				// ✅ защита от nil
				DateChange: func() string {
					if p.DateChange != nil {
						return p.DateChange.Format("2006-01-02 15:04:05")
					}
					return ""
				}(),
			}
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(resp)
	}
}

// GetAllProjects обработчик GET /api/projects
func GetAllProjects(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		projects, err := repository.GetAllProjects(db)
		if err != nil {
			http.Error(w, "ошибка БД", http.StatusInternalServerError)
			return
		}

		resp := make([]model.ProjectResponse, len(projects))
		for i, p := range projects {
			resp[i] = model.ProjectResponse{
				ID:                 p.ID,
				NameProject:        p.NameProject,
				DescriptionProject: func() string {
					if p.DescriptionProject != nil {
						return *p.DescriptionProject
					}
					return ""
				}(),
				DateOfIssue:        p.DateOfIssue.Format("2006-01-02 15:04:05"),
				ManagerProject:     p.ManagerProject,
				Status:             p.Status,
				DateChange: func() string {
					if p.DateChange != nil {
						return p.DateChange.Format("2006-01-02 15:04:05")
					}
					return ""
				}(),
			}
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(resp)
	}
}
