package main //Объявление пакета- каждая програма на go начинается с этой строки.

import (
	"database/sql"  // бибилотека для работы с БД
	"encoding/json" // бибилотека для работы с json ( переводчик с json на go)
	"fmt"           // библиотека для работы с строками fmt
	"hatsukaze-backend/handler"
	"log"      // библиотека логов
	"net/http" // библиотека для работы с hhtp веб сервер

	// преобразует строки в числа и обратно
	_ "github.com/jackc/pgx/v5/stdlib" // библиотека для работы с postgresql что бы библиотека для работы с БД понимала что мы работаем с postgres , _ говорит о том что мы не будем вызывать функции этой библиотеки напрямую.
)

var db *sql.DB //Создаем переменую var с именем db , тип переменой sql.db а * значит запомние ее мы ее заполним потом

// cоздаем структуры
type Users struct {
	ID          int     `json:"id"`
	First_name  string  `json:"First_name"`
	Last_name   string  `json:"Last_name"`
	Middle_name *string `json:"Middle_name"`
	Department  int     `json:"Department"`
	Email       string  `json:"Email"`
	Phone       string  `json:"Phone"`
}

func main() { // Объявляем гланую функцию main без дополнительных параметров
	initDB()         //эта функция отвечает за соединение с БД, адре подключения записывается в переменую db. и  остается там постоянно даже после закрытия соединения само содержимоей этой функции распишем ниже
	defer db.Close() // комнда закрывания соеденения с БД которая выполниться по окончанию работы всей програмы
	//	регаем обработчиков
	http.HandleFunc("/", homeHandler) // если перейду на / вызови home handler
	http.HandleFunc("/api/users", handler.GetUsers(db))
	http.HandleFunc("DELETE /tasks/{id}", handler.DeleteTask(db))
	http.HandleFunc("DELETE /projects/{id}", handler.DeleteProject(db))
	http.HandleFunc("/api/auth/login", handler.LoginHandler(db))
	http.HandleFunc("/api/users/project", handler.GetProjectsByManager(db))
	http.HandleFunc("/api/projects", handler.GetAllProjects(db))
	http.HandleFunc("/api/users/task", handler.GetTasksByTaskDoer(db))
	http.HandleFunc("/api/users/kanban", handler.GetTasksByProject(db))
	fmt.Println("Cервер запушен по адресу http://localhost:8080") //пишем в консоль что сервер запушен
	log.Fatal(http.ListenAndServe(":8080", nil))                  //	ждем подключений по порту 8080 если ошибки нет то log fatal = nil если ошибка есть то log fatal принимает значение этой ошибки , завершает работу всей програмы и выводит сообщение об ошибки.
}

func initDB() {
	connStr := "postgres://postgres:qwe123@postgres-db:5432/project_test?sslmode=disable" // это строка подключения с подробным адресом БД логином паролем и тд а так же указание sslmode=disable говорит что шифровка не нужна

	var err error                      // создаем переменую для записи ошибки
	db, err = sql.Open("pgx", connStr) // sql пакет для работы с бд open значит что нам нужно подключение к БД для этого мы используем библиотеку pgx адрес connstr если ошибки нет то err= nil если есть то приниает значение ошибки
	if err != nil {                    // если  err не nil
		log.Fatal("ошибка подключения к БД", err) // то выдаем завершаем работу и выводим ошибка подключения к бд и значение err
	}
	// проверим самое соединение
	err = db.Ping() // выполним команду ping и запишем в err
	if err != nil { // если err не пустой то
		log.Fatal("Бд не отвечает", err) // выведем log fatal
	}

	fmt.Println("Успешное подключение к БД") // выведем что все хорошо
}

func homeHandler(w http.ResponseWriter, r *http.Request) { // Создаем функцию homehandler у нее есть переменые w и r w= куда отвечать пользователю а что отвечать опишем позже r это запрос пользователя ( куда он пришел /add или / адрес куда он зашел )
	responce := map[string]string{ // responce це ответ который мо должны дать(тобишь w) оно имее струтуру [string]stgring то есть и ключи будут строками и значения
		"message": "Hatsukaze API работает!", //  ключ "message" значение "Hatsukaze..."
		"version": "1.0",                     // ключе version значение 1.0
	}
	w.Header().Set("Content-Type", "application/json") // Готовим ответ дял w, в начале указыва header(http ответ состоит из головы и тела) это голова инструкция для браузера что делать с телом. потом мы говорим contant-type apl..json. это говорит что тип контента котроый будет в теле это json.
	json.NewEncoder(w).Encode(responce)                // мы должны ответить w и отправить responce  но нужно в начале перевести это в jsnon для этого переведем responce в json и отправим по w
}
