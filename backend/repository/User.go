package repository

import (
	"database/sql"
	"log"
)

// User структура БД (внутренняя)
type User struct {
	ID         int
	FirstName  string
	LastName   string
	MiddleName *string
	Department int
	Email      string
	Phone      string
}

// GetUsers вытаскивает всех пользователей из БД
func GetUsers(db *sql.DB) ([]User, error) {
	rows, err := db.Query(`
		SELECT id, first_name, last_name, middle_name, department, email, phone
		FROM users`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var users []User
	for rows.Next() {
		var u User
		err := rows.Scan(&u.ID, &u.FirstName, &u.LastName, &u.MiddleName,
			&u.Department, &u.Email, &u.Phone)
		if err != nil {
			log.Println("scan error:", err)
			continue
		}
		users = append(users, u)
	}
	return users, nil
}

// GetUserByPhoneAndPassword прямо сверяет phone + password
func GetUserByPhoneAndPassword(db *sql.DB, phone, password string) (int, error) {
	var id int
	err := db.QueryRow(`
        SELECT id FROM users WHERE phone = $1 AND password = $2`,
		phone, password).Scan(&id)
	if err == sql.ErrNoRows {
		return 0, nil // не найден
	}
	return id, err
}
