package handler

import (
	"database/sql"
	"encoding/json"
	"hatsukaze-backend/repository"
	"net/http"
)

func LoginHandler(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var req struct{ Phone, Password string }
		json.NewDecoder(r.Body).Decode(&req)

		id, err := repository.GetUserByPhoneAndPassword(db, req.Phone, req.Password)
		if err != nil || id == 0 {
			sendError(w, "Неверный логин или пароль", http.StatusUnauthorized)
			return
		}

		w.WriteHeader(http.StatusOK)
		json.NewEncoder(w).Encode(map[string]any{
			"message": "авторизация успешна",
			"user_id": id,
		})
	}
}
