package handler

import (
	"database/sql"
	"encoding/json"
	"hatsukaze-backend/repository"
	"net/http"
)

// UserResponse DTO для JSON (внешний контракт)
type UserResponse struct {
	ID         int     `json:"id"`
	FirstName  string  `json:"first_name"`
	LastName   string  `json:"last_name"`
	MiddleName *string `json:"middle_name,omitempty"`
	Department int     `json:"department"`
	Email      string  `json:"email"`
	Phone      string  `json:"phone"`
}

// GetUsers обработчик /users
func GetUsers(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		users, err := repository.GetUsers(db)
		if err != nil {
			http.Error(w, "ошибка БД", http.StatusInternalServerError)
			return
		}

		// превращаем []repository.User → []UserResponse
		resp := make([]UserResponse, len(users))
		for i, u := range users {
			resp[i] = UserResponse{
				ID:         u.ID,
				FirstName:  u.FirstName,
				LastName:   u.LastName,
				MiddleName: u.MiddleName,
				Department: u.Department,
				Email:      u.Email,
				Phone:      u.Phone,
			}
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(resp)
	}
}
