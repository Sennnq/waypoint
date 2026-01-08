// === ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ ===
let currentProjectId = null;// currentProjectId — ID проекта, для которого отображается канбан-доска
// === ищем элементы для слежки ===
const loginForm = document.querySelector('.login-form');// loginForm — форма, в которой пользователь вводит логин/пароль. const - константа переменная - никогда не изменяется, чтобы в будущем мы смогли работать с ней без проблем
const projectsSection = document.querySelector('.projects-section');// projectsSection — блок, который будет отображаться после успешного входа, секция проектов после авторизации
const authSection = document.querySelector('.auth-section');// authSection — контейнер авторизации целиком — чтобы можно было его полностью скрыть
const mainHeader = document.querySelector('.main-header');// mainHeader — основная шапка страницы
const profileLink = document.querySelector('.profile-link');// profileLink — иконка профиля
const phoneInput = loginForm.querySelector('input[name="phone"]');// phoneInput — поле ввода телефона внутри формы loginForm
const passwordInput = loginForm.querySelector('input[name="password"]');// passwordInput — поле ввода пароля внутри формы loginForm
const errorMessage = document.getElementById('error-message');// errorMessage — div, в котором будет отображаться текст ошибки, указываем переменную getElementById() ибо в коде хтмл у нас указан айди к данному сообщению об ошибке при авторизации,например, если логин или пароль будет введен неправаильно
const logoutButton = document.getElementById('logout-button');// logoutButton — кнопка "Вернуться на предыдущую страницу", которая возвращает на форму логина
const tasksSection = document.querySelector('.tasks-section');// tasksSection — секция задач
const kanbanSection = document.querySelector('.kanban-section');// kanbanSection — секция канбан
const profileSection = document.querySelector('.profile-section');// profileSection — секция профиля
const createProjectSection = document.querySelector('.create-project-section');// createProjectSection — секция создания проекта
const createTaskSection = document.querySelector('.create-task-section');// createTaskSection — секция создания задачи

//////////////////////////////////////////////////
//                                              //
//            А В Т О Р И З А Ц И Я             //
//                                              //
//////////////////////////////////////////////////

// === ФУНКЦИИ УПРАВЛЕНИЯ СОСТОЯНИЕМ АВТОРИЗАЦИИ ===
// isUserLoggedIn — проверяет, залогинен ли пользователь, используя localStorage
// возвращает true, если пользователь залогинен, и false — если нет
function isUserLoggedIn() {
    // получаем значение из localStorage по ключу 'isLoggedIn'
    // если значение равно 'true', значит пользователь был залогинен ранее
    return localStorage.getItem('isLoggedIn') === 'true';
}
// getUserId — возвращает ID пользователя из localStorage
// если ID нет — возвращает null
function getUserId() {
    // получаем ID пользователя, который был сохранён при входе
    // возвращаем как строку, при необходимости можно преобразовать в число
    return localStorage.getItem('userId');
}
// setUserLoggedIn — устанавливает статус авторизации в localStorage
// принимает параметр status (true или false) и сохраняет его
function setUserLoggedIn(status) {
    // если status = true — сохраняем 'true', иначе удаляем запись
    if (status) {
        localStorage.setItem('isLoggedIn', 'true');
    } else {
        localStorage.removeItem('isLoggedIn');
    }
}
// setUserId — сохраняет ID пользователя в localStorage
// принимает id пользователя и сохраняет его как строку
function setUserId(id) {
    // сохраняем ID пользователя, чтобы знать, кто именно зашёл
    localStorage.setItem('userId', id.toString());
}
// removeUserId — удаляет ID пользователя из localStorage при выходе
function removeUserId() {
    // удаляем ID пользователя из хранилища
    localStorage.removeItem('userId');
}

// === ФУНКЦИИ ОТОБРАЖЕНИЯ ОШИБОК ===
// следующий блок кода:
// показывает сообщение об ошибке пользователю
// принимает текст ошибки и вставляет его в спец. элемент в секции
// делает элемент видимым для юзера
// showError — показывает сообщение об ошибке пользователю
function showError(message, errorMessageElement = errorMessage) { // ← исправлено: по умолчанию — глобальный errorMessage
    errorMessageElement.textContent = message;
// textContent — устанавливает текстовое содержимое элемента
// message - параметр который содержит текст ошибки который нужно показать
// вставляет текст к элемент errorMessage
    errorMessageElement.style.display = 'block'; // делает элемент видимым
}
// hideError — скрывает сообщение об ошибке
function hideError(errorMessageElement = errorMessage) {// ← исправлено // тот же самый change что выше с showError
    errorMessageElement.style.display = 'none';// скрывает элемент с ошибкой
}

// === ФУНКЦИЯ ДЛЯ ОТВЕТА НА СОБЫТИЯ ===
// function - объявляем начало функции, handleLogin - имя функции,
// (event) - параметр, который передается в функцию когда она вызывается
// event — объект события, содержит информацию о произошедшем действии
function handleLogin(event) {
    // ПРЕДОТВРАЩАЕМ СТАНДАРТНОЕ ПОВЕДЕНИЕ ФОРМЫ
    // По умолчанию при отправке формы страница перезагружается
    // preventDefault() отменяет это поведение, чтобы мы могли обработать всё в JS
    event.preventDefault();
    //phoneInput.value - получаем то, что ввел юзер в поле "телефон"
    // .trim() - если юзер вводит в начале и в конце пробелы, этот метод автоматом их убирает
    // это помогает избежать ошибок, если пользователь случайно ввёл пробелы
    // passwordInput.value - получаем то, что ввел юзер в поле "пароль"
    const phone = phoneInput.value.trim();
    const password = passwordInput.value.trim();
    // следующий блок if проверяет заполнены ли оба поля тел и пароль
    // если поле телефон и пароль пусты, возвращает true и отдает нам ошибку
    if (!phone || !password) {
        // showError - показывает ошибку, если поля не заполнены
        showError('Все поля должны быть заполнены', errorMessage);
        return; // прерываем выполнение функции. если поля пусты, то дальше ошибки браузер
                // не пойдет и будет ждать, пока поля не будут заполнены
    }
    // скрываем старое сообщение об ошибке
    hideError(errorMessage);
    // loginForm.querySelector - команда, которая ищет внутри элемента loginForm кнопку
    // и слушает когда на нее нажмут
    const submitButton = loginForm.querySelector('button');
    // делаем кнопку неактивной, чтобы избежать двойного нажатия
    submitButton.disabled = true;
    // меняем текст кнопки на "Вход...", чтобы пользователь понял, что идёт загрузка
    submitButton.textContent = 'Вход...';
    // ===  А В Т О Р И З А Ц И Я  ===  ОТПРАВКА ДАННЫХ НА БЭК ===
    // fetch() — функция которая отправляет хттп запрос в бэк, чтобы связаться с сервером
    fetch('/api/auth/login', { //  уточнить у Леши точный URL!!!!!!!!! на эту апишку отправляется запрос
        method: 'POST', // хттп метод, означает, что мы отправляем данные
        headers: {
            // Заголовки запроса, в котором мы сообщаем серверу, что данные приходят в формате JSON
            // Content-Type — говорит серверу, что мы отправляем JSON
            'Content-Type': 'application/json'
            },
        // body — тело запроса
        // JSON.stringify() — преобразует объект JavaScript в строку JSON
        body: JSON.stringify({
            phone: phone, // телефон, который ввёл пользователь
            password: password // пароль, который ввёл пользователь
        })
    })
    // далее блок кода:
    // получает ответ от сервера и проверяет успешен он или нет
    //если не успешен - выбрасывает ошибку
    // если успешен - преобразует тело ответа в json и передает дальше
    .then(response => { // метод который обрабатывает ответ от сервера
        // response — объект ответа от сервера
        // response.ok — проверяет, успешен ли статус, если 200–299 выдает true
        if (!response.ok) {
            // throw — выбрасывает ошибку, чтобы перейти в блок .catch()
            throw new Error(`Ошибка: ${response.status}`); // если статус не в диапазоне 200-299, выбрасывает ошибку
        }
        // response.json() — возвращает результат, чтобы передать дальше
        return response.json();
    })
    // следующий блок кода:
    // получает json ответ от сервера который пришел из response.json()
    // проверяет есть ли в ответе ошибка
    // если есть ошибка - показывает ее юзеру
    // если нет ошибки - вход успешный и юзер переходит в секцию проектов
    .then(data => { // метод который получает ответ джсон ответ от предыдущего блока .then()
        // data — объект, который вернул сервер
        if (data.error) { // проверка есть ли в ответе поле error
            showError(data.error, errorMessage); // показываем ошибку пользователю
        } else { // если ошибки нет - вход успешный
            // Успех: выводим в консоль и показываем секцию проектов
            console.log('Успешный вход:', data); // вывод успешного входа в консоле разраба
            setUserLoggedIn(true); // устанавливаем статус "залогинен"
            setUserId(data.user_id); // сохраняем ID пользователя из ответа сервера
            showProjectsSection(); // вызываем функцию из main.js
        }
    })
    // следующий блок кода:
    // ловит любую ошибку, которая произошла в цепочке fetch (нет сети, что-то сломалось, сервер не ответил)
    // пишет ошибку в консоль разраба
    // показывает юзеру общее сообщение, что что-то не так
    .catch(error => {
        // catch() — метод который ловит все ошибкииз предыдущих .then()
        console.error('Ошибка при входе:', error); // выводит ошибку в консоль
        showError('Неверный телефон или пароль. Попробуйте снова.', errorMessage); // показывает сообщение пользователю красным текстом
    })
    // следующий блок кода:
    // выполняется всегда независимо от ошибки или успеха
    // возвращает кнопку "войти" (делает ее активной и восстанавливает текст на кнопке)
    .finally(() => { // метод который выполняется всегда и при ошибке и при успехе
        submitButton.disabled = false; // делает кнопку кликабельной чтобы юзер смог войти снова
        submitButton.textContent = 'ВОЙТИ'; //восстанавливает текст на кнопке (при нажатии он меняется на "Вход...")
    });
}

// === ФУНКЦИЯ ВЫХОДА ИЗ СЕКЦИИ ПРОЕКТОВ И ВОЗВРАТА К АВТОРИЗАЦИИ ===
// следующая функция:
// скрывает секцию проектов
// показывает секцию авторизации
// очищает поля тел и пароль
//скрывает сообщения об ошибках
function handleLogout() {
    console.log('handleLogout вызвана'); // Отладка
    setUserLoggedIn(false); // сбрасываем статус авторизации
    removeUserId(); // удаляем ID пользователя из хранилища
    showAuthSection(); // всё остальное — внутри
}

// === ФУНКЦИЯ СКРЫТИЯ ВСЕХ СЕКЦИЙ ===
// hideAllSections — централизованно скрывает все основные секции приложения
function hideAllSections() {
    if (authSection) authSection.style.display = 'none';
    if (projectsSection) projectsSection.style.display = 'none';
    if (tasksSection) tasksSection.style.display = 'none';
    if (kanbanSection) kanbanSection.style.display = 'none';
    if (profileSection) profileSection.style.display = 'none';
    if (createProjectSection) createProjectSection.style.display = 'none';
    if (createTaskSection) createTaskSection.style.display = 'none';
}

// === ФУНКЦИЯ ПОКАЗА СЕКЦИИ АВТОРИЗАЦИИ ===
// showAuthSection — скрывает ВСЁ и показывает только авторизацию
function showAuthSection() {
    hideAllSections();

    if (authSection) {
        authSection.style.display = 'block';
    }

    // скрываем шапку при отображении авторизации
    const mainNav = document.getElementById('main-nav');
    const menuToggle = document.getElementById('menu-toggle');
    if (mainNav) mainNav.style.display = 'none';
    if (menuToggle) menuToggle.style.display = 'none';
    if (profileLink) profileLink.style.display = 'none';
    if (logoutButton) logoutButton.style.display = 'none';

    // Очищаем поля
    phoneInput.value = '';
    passwordInput.value = '';
}

// === ФУНКЦИЯ ПОКАЗА СЕКЦИИ ПРОЕКТОВ ===
// showProjectsSection — скрывает ВСЁ и показывает секцию проектов
function showProjectsSection() {
    hideAllSections();

    if (projectsSection) {
        projectsSection.style.display = 'block';
    }

    // Показываем шапку при успешной авторизации
    const mainNav = document.getElementById('main-nav');
    const menuToggle = document.getElementById('menu-toggle');
    if (mainNav) mainNav.style.display = 'block';
    if (menuToggle) menuToggle.style.display = 'block';
    if (profileLink) profileLink.style.display = 'block';
    if (logoutButton) logoutButton.style.display = 'block';

    // ЗАГРУЖАЕМ ПРОЕКТЫ
    const userId = getUserId();
    if (userId) {
        loadProjects(getUserId, showError); // arsen убрал параметры, теперь userId и showError берутся внутри функции напрямую
    }

    // Устанавливаем активную вкладку "Проекты"
    setActiveTab('projects');
}

/////////////////////////////////////////////////////
//                                                 //
//       С О З Д А Н И Е   П Р О Е К Т О В         //
//                                                 //
/////////////////////////////////////////////////////

// === ФУНКЦИИ УПРАВЛЕНИЯ СЕКЦИЕЙ СОЗДАНИЯ ПРОЕКТА ===
function showCreateProjectSection() {
    hideAllSections();

    if (createProjectSection) {
        createProjectSection.style.display = 'block';
    }

    // Показываем шапку
    const mainNav = document.getElementById('main-nav');
    const menuToggle = document.getElementById('menu-toggle');
    if (mainNav) mainNav.style.display = 'block';
    if (menuToggle) menuToggle.style.display = 'block';
    if (profileLink) profileLink.style.display = 'block';
    if (logoutButton) logoutButton.style.display = 'block';
}

function hideCreateProjectSection() {
    showProjectsSection(); // возвращаемся к проектам
}

/////////////////////////////////////////////////////
//                                                 //
//          С О З Д А Н И Е   З А Д А Ч            //
//                                                 //
/////////////////////////////////////////////////////

// === ФУНКЦИИ УПРАВЛЕНИЯ СЕКЦИЕЙ СОЗДАНИЯ ЗАДАЧИ ===
function showCreateTaskSection() {
    hideAllSections();

    if (createTaskSection) {
        createTaskSection.style.display = 'block';
    }

    // Показываем шапку
    const mainNav = document.getElementById('main-nav');
    const menuToggle = document.getElementById('menu-toggle');
    if (mainNav) mainNav.style.display = 'block';
    if (menuToggle) menuToggle.style.display = 'block';
    if (profileLink) profileLink.style.display = 'block';
    if (logoutButton) logoutButton.style.display = 'block';
}

function hideCreateTaskSection() {
    showTasksSection(); // возвращаемся к задачам
}

//////////////////////////////////////
//                                  //
//         П Р О Е К Т Ы            //
//                                  //
//////////////////////////////////////

// === ФУНКЦИЯ ЗАГРУЗКИ ПРОЕКТОВ ПОЛЬЗОВАТЕЛЯ ===
// loadProjects — загружает список проектов, в которых пользователь является руководителем
// вызывается после успешной авторизации или при переходе на вкладку "Проекты"
async function loadProjects(getUserId, showError) { // объявление асинхронной функции loadProjects, которая будет загружать проекты с сервера
    // получаем ID пользователя из localStorage
    console.log('loadProjects вызвана');
    const userId = getUserId(); // вызываем ранее определённую функцию getUserId(), которая возвращает ID пользователя из localStorage
    // проверяем, что пользователь залогинен
    if (!userId) { // проверяем, есть ли userId (если нет — пользователь не авторизован)
        console.error('Пользователь не авторизован'); // выводим сообщение об ошибке в консоль разработчика
        return; // прерываем выполнение функции, если пользователь не авторизован
    }
    try { // начало блока try-catch, который позволяет обработать возможные ошибки в асинхронной функции
        // отправляем запрос на бэк для получения проектов
        // URL: /api/users/project
        const response = await fetch(`/api/users/project?user_id=${userId}`, { // ожидаем завершения fetch-запроса и сохраняем ответ в переменную response
            method: 'GET', // указываем HTTP-метод GET для получения данных
            headers:{ // объект заголовков, которые отправляются вместе с запросом
                'Content-Type': 'application/json', // указываем, что ожидаем JSON-данные
                    }
                                                                            });
        // проверяем успешность ответа
        if (!response.ok) { // проверяем, что статус ответа находится в диапазоне 200-299 (успешный ответ)
            throw new Error(`Ошибка загрузки проектов: ${response.status}`); // создаём и выбрасываем ошибку с текстом, содержащим статус ответа
        }
        // получаем данные в формате JSON
        const projects = await response.json(); // ожидаем завершения преобразования ответа в JSON и сохраняем результат в переменную projects
        // отображаем проекты в нужных колонках
        renderProjects(projects); // вызываем функцию renderProjects, передавая ей массив проектов для отображения
    } catch (error) { // начало блока catch, который перехватывает ошибки из блока try
        console.error('Не удалось загрузить проекты:', error); // выводим сообщение об ошибке в консоль разработчика
        // можно показать сообщение об ошибке пользователю
        showError('Не удалось загрузить проекты. Попробуйте позже.'); // ← исправлено: теперь работает без второго аргумента
    }
}

// === ФУНКЦИЯ ОТОБРАЖЕНИЯ ПРОЕКТОВ ===
// renderProjects — отображает список проектов по статусам в нужных колонках
function renderProjects(projects) { // объявление функции renderProjects, которая принимает массив проектов в качестве параметра
    // очищаем все колонки перед загрузкой
    document.querySelectorAll('.column-body').forEach(el => { // находим все элементы с классом 'column-body' и перебираем их
        el.innerHTML = ''; // очищаем содержимое каждого элемента, удаляя предыдущие карточки проектов
    });
    // СОРТИРУЕМ проекты по дате выдачи (от новых к старым): самые свежие — выше
    const sortedProjects = projects.sort((a, b) => {
        // преобразуем даты в объекты Date для сравнения
        const dateA = new Date(a.date_of_issue || a.Date_of_issue || '');
        const dateB = new Date(b.date_of_issue || b.Date_of_issue || '');
        // сортируем по убыванию: новые даты (большие значения) идут первыми
        return dateB - dateA;
    });
    // распределяем проекты по колонкам в зависимости от статуса
    sortedProjects.forEach(project => { // перебираем каждый проект в массиве sortedProjects
        // создаём карточку проекта
        const projectCard = createProjectCard(project); // вызываем функцию createProjectCard для создания HTML-элемента карточки проекта
        // определяем, в какую колонку добавить проект, теперь по полю status
        switch (project.status) { //  используем project.status - начинаем проверку значения статуса проекта
            case '1': // если статус "1" (например, "active")
                document.querySelector('[data-status="active"] .column-body').appendChild(projectCard); // находим колонку с атрибутом data-status="active" и добавляем в неё карточку проекта
                break; // прерываем выполнение текущего case
            case '2': // если статус "2" (например, "in_progress")
                document.querySelector('[data-status="in_progress"] .column-body').appendChild(projectCard); // находим колонку с атрибутом data-status="in_progress" и добавляем в неё карточку проекта
                break; // прерываем выполнение текущего case
            case '3': // если статус "3" (например, "review")
                document.querySelector('[data-status="review"] .column-body').appendChild(projectCard); // находим колонку с атрибутом data-status="review" и добавляем в неё карточку проекта
                break; // прерываем выполнение текущего case
            case '4': // если статус "4" (например, "done")
                document.querySelector('[data-status="done"] .column-body').appendChild(projectCard); // находим колонку с атрибутом data-status="done" и добавляем в неё карточку проекта
                break; // прерываем выполнение текущего case
            default: // если статус неизвестен
                // можно добавить в "Активные" или отдельную колонку
                document.querySelector('[data-status="active"] .column-body').appendChild(projectCard); // добавляем карточку в колонку "Активные проекты" по умолчанию
                console.warn('Неизвестный статус проекта:', project.status); // выводим предупреждение в консоль разработчика
        }
    });
}

// === ФУНКЦИЯ СОЗДАНИЯ КАРТОЧКИ ПРОЕКТА ===
// createProjectCard — создаёт HTML-элемент карточки проекта с кнопкой редактирования
function createProjectCard(project) {
    // создаём основной элемент карточки
    const card = document.createElement('div');
    card.className = 'project-card';
    // создаём контейнер для заголовка и кнопки
    const header = document.createElement('div');
    header.className = 'card-header';
    // создаём кнопку редактирования
    const editBtn = document.createElement('button');
    editBtn.className = 'edit-btn';
    editBtn.title = 'Редактировать проект';
    // создаём иконку карандаша
    const pencilIcon = document.createElement('img');
    pencilIcon.src = 'pencil.svg';
    pencilIcon.alt = 'Редактировать';
    pencilIcon.className = 'pencil-icon';
    // добавляем иконку в кнопку
    editBtn.appendChild(pencilIcon);
    card.addEventListener('click', () => {
        openKanbanForProject(project.id); //  вызываем глобальную функцию 
    });
    // добавляем обработчик клика на кнопку
    editBtn.addEventListener('click', (event) => {
        event.stopPropagation(); // останавливаем всплытие, чтобы клик не сработал на карточке
        openProjectEditModal(project); // вызываем функцию редактирования
    });
    // добавляем кнопку в заголовок
    header.appendChild(editBtn);
// создаём заголовок, описание и метаданные в карточку
card.innerHTML = `
    <h3>${project.name_project || project.name}</h3>
    <p>${project.description_project || project.description || 'Описание отсутствует'}</p>
    <div class="project-meta">
        <span>Дата выдачи: ${formatDate(project.date_of_issue || project.date_of_issue)}</span>
        <span>Руководитель: ${project.manager_project || 'Не указан'}</span>
        ${project.Date_change && project.Date_change !== '' ? `<span>Дата изменения: ${formatDate(project.Date_change)}</span>` : ''}
    </div>
`;
    // добавляем заголовок в карточку
    card.insertBefore(header, card.firstChild);
        card.addEventListener('click', () => { // обработчик клика на карточку проекта
        openKanbanForProject(project.id); // вызываем функцию из main.js
        });
    return card;
}

// === ВСПОМОГАТЕЛЬНАЯ ФУНКЦИЯ ФОРМАТИРОВАНИЯ ДАТЫ === // комментарий, описывающий назначение следующего блока кода
// formatDate — форматирует дату в читаемый вид
function formatDate(dateString) { // объявление функции formatDate, которая принимает строку даты в качестве параметра
    if (!dateString) return 'Не указана'; // проверяем, есть ли dateString, если нет - возвращаем строку 'Не указана'
    const date = new Date(dateString); // создаём объект Date из строки даты
    return date.toLocaleDateString('ru-RU'); // возвращаем отформатированную дату в русском формате (день.месяц.год)
}

// === ФУНКЦИЯ ОТКРЫТИЯ МОДАЛЬНОГО ОКНА РЕДАКТИРОВАНИЯ ===
// openProjectEditModal — открывает модальное окно редактирования проекта
function openProjectEditModal(project) {
    console.log('Открытие редактирования проекта:', project);
    // Здесь можно реализовать открытие модального окна или переход на страницу редактирования
}

/////////////////////////////////////////
//                                     //
//          З А Д А Ч И                //
//                                     //
/////////////////////////////////////////

// === ФУНКЦИЯ ПОКАЗА СЕКЦИИ ЗАДАЧ ===
// showTasksSection — скрывает ВСЁ и показывает секцию задач
function showTasksSection() {
    hideAllSections();

    if (tasksSection) {
        tasksSection.style.display = 'block';
    }

    // Показываем шапку при успешной авторизации
    const mainNav = document.getElementById('main-nav');
    const menuToggle = document.getElementById('menu-toggle');
    if (mainNav) mainNav.style.display = 'block';
    if (menuToggle) menuToggle.style.display = 'block';
    if (profileLink) profileLink.style.display = 'block';
    if (logoutButton) logoutButton.style.display = 'block';

    // ЗАГРУЖАЕМ ЗАДАЧИ
    const userId = getUserId();
    if (userId) {
        loadTasks(getUserId, showError);
    }

    // Устанавливаем активную вкладку "Задачи"
    setActiveTab('tasks');
}

// === ФУНКЦИЯ ЗАГРУЗКИ ЗАДАЧ ПОЛЬЗОВАТЕЛЯ ===
// loadTasks — загружает список задач, в которых пользователь является исполнителем
// вызывается при переходе на вкладку "Задачи"
async function loadTasks(getUserId, showError) { // объявление асинхронной функции loadTasks, которая будет загружать задачи с сервера
    // получаем ID пользователя из localStorage
    console.log('loadTasks вызвана');
    const userId = getUserId(); // вызываем ранее определённую функцию getUserId(), которая возвращает ID пользователя из localStorage
    // проверяем, что пользователь залогинен
    if (!userId) { // проверяем, есть ли userId (если нет — пользователь не авторизован)
        console.error('Пользователь не авторизован'); // выводим сообщение об ошибке в консоль разработчика
        return; // прерываем выполнение функции, если пользователь не авторизован
    }
    try { // начало блока try-catch, который позволяет обработать возможные ошибки в асинхронной функции
        // отправляем запрос на бэк для получения задач
        // URL: /api/users/task
        const response = await fetch(`/api/users/task?user_id=${userId}`, { // ожидаем завершения fetch-запроса и сохраняем ответ в переменную response
            method: 'GET', // указываем HTTP-метод GET для получения данных
            headers:{ // объект заголовков, которые отправляются вместе с запросом
                'Content-Type': 'application/json', // указываем, что ожидаем JSON-данные
                    }
                                                                            });
        // проверяем успешность ответа
        if (!response.ok) { // проверяем, что статус ответа находится в диапазоне 200-299 (успешный ответ)
            throw new Error(`Ошибка загрузки задач: ${response.status}`); // создаём и выбрасываем ошибку с текстом, содержащим статус ответа
        }
        // получаем данные в формате JSON
        const tasks = await response.json(); // ожидаем завершения преобразования ответа в JSON и сохраняем результат в переменную tasks
        // отображаем задачи в нужных колонках
        renderTasks(tasks); // вызываем функцию renderTasks, передавая ей массив задач для отображения
    } catch (error) { // начало блока catch, который перехватывает ошибки из блока try
        console.error('Не удалось загрузить задачи:', error); // выводим сообщение об ошибке в консоль разработчика
        // можно показать сообщение об ошибке пользователю
        showError('Не удалось загрузить задачи. Попробуйте позже.', errorMessage); // вызываем функцию showError, чтобы отобразить сообщение об ошибке на странице
    }
}

// === ФУНКЦИЯ ОТОБРАЖЕНИЯ ЗАДАЧ ===
// renderTasks — отображает список задач по статусам в нужных колонках
function renderTasks(tasks) { // объявление функции renderTasks, которая принимает массив задач в качестве параметра
    // очищаем все колонки перед загрузкой
    document.querySelectorAll('.column-body-tasks').forEach(el => { // находим все элементы с классом 'column-body-tasks' и перебираем их
        el.innerHTML = ''; // очищаем содержимое каждого элемента, удаляя предыдущие карточки задач
    });
    // СОРТИРУЕМ задачи по приоритету: высокий (3), средний (2), низкий (1)
    const sortedTasks = tasks.sort((a, b) => {
        // если у задачи нет поля priority, считаем, что приоритет = 1 (низкий)
        const priorityA = a.priority || 1;
        const priorityB = b.priority || 1;
        // сортируем по убыванию: сначала высокий приоритет (3), потом средний (2), потом низкий (1)
        return priorityB - priorityA;
    });
    // распределяем задачи по колонкам в зависимости от статуса
    sortedTasks.forEach(task => { // перебираем каждую задачу в массиве sortedTasks
        // создаём карточку задачи
        const taskCard = createTaskCard(task); // вызываем функцию createTaskCard для создания HTML-элемента карточки задачи
        // определяем, в какую колонку добавить задачу, теперь по полю status
        switch (task.status) { // ← изменение: используем task.status - начинаем проверку значения статуса задачи
            case '1': // если статус "1" (например, "active")
                document.querySelector('[data-status="active-tasks"] .column-body-tasks').appendChild(taskCard); // находим колонку с атрибутом data-status="active-tasks" и добавляем в неё карточку задачи
                break; // прерываем выполнение текущего case
            case '2': // если статус "2" (например, "in_progress")
                document.querySelector('[data-status="in_progress"] .column-body-tasks').appendChild(taskCard); // находим колонку с атрибутом data-status="in_progress" и добавляем в неё карточку задачи
                break; // прерываем выполнение текущего case
            case '3': // если статус "3" (например, "review")
                document.querySelector('[data-status="review"] .column-body-tasks').appendChild(taskCard); // находим колонку с атрибутом data-status="review" и добавляем в неё карточку задачи
                break; // прерываем выполнение текущего case
            case '4': // если статус "4" (например, "done")
                document.querySelector('[data-status="done"] .column-body-tasks').appendChild(taskCard); // находим колонку с атрибутом data-status="done" и добавляем в неё карточку задачи
                break; // прерываем выполнение текущего case
            default: // если статус неизвестен
                // можно добавить в "Активные" или отдельную колонку
                document.querySelector('[data-status="active-tasks"] .column-body-tasks').appendChild(taskCard); // добавляем карточку в колонку "Активные задачи" по умолчанию
                console.warn('Неизвестный статус задачи:', task.status); // выводим предупреждение в консоль разработчика
        }
    });
}

// === ФУНКЦИЯ СОЗДАНИЯ КАРТОЧКИ ЗАДАЧИ ===
// createTaskCard — создаёт HTML-элемент карточки задачи с кнопкой редактирования
function createTaskCard(task) {
    // создаём основной элемент карточки
    const card = document.createElement('div');
    card.className = 'task-card';
    // создаём контейнер для заголовка и кнопки
    const header = document.createElement('div');
    header.className = 'card-header';
    // создаём кнопку редактирования
    const editBtn = document.createElement('button');
    editBtn.className = 'edit-btn';
    editBtn.title = 'Редактировать задачу';
    // создаём иконку карандаша (можно использовать SVG или картинку)
    const pencilIcon = document.createElement('img');
    pencilIcon.src = 'pencil.svg';
    pencilIcon.alt = 'Редактировать';
    pencilIcon.className = 'pencil-icon';
    // добавляем иконку в кнопку
    editBtn.appendChild(pencilIcon);
    // добавляем обработчик клика на кнопку
    editBtn.addEventListener('click', (event) => {
        event.stopPropagation(); // останавливаем всплытие, чтобы клик не сработал на карточке
        openTaskEditModal(task); // вызываем функцию редактирования
    });
    // добавляем кнопку в заголовок
    header.appendChild(editBtn);
    // добавляем заголовок, описание и метаданные в карточку
    card.innerHTML = `
        <h3>${task.name_task || task.name}</h3>
        <p>${task.description_task || task.description || 'Описание отсутствует'}</p>
        <div class="task-meta">
            <span>Дедлайн: ${formatDate(task.deadline || task.deadline)}</span>
            <span>Исполнитель: ${task.task_doer || 'Не указан'}</span>
            <span>Приоритет: ${getPriorityText(task.priority)}</span> 
        </div>
    `;
    // добавляем заголовок в карточку
    card.insertBefore(header, card.firstChild);
    return card;
}

// === ВСПОМОГАТЕЛЬНАЯ ФУНКЦИЯ ПРЕОБРАЗОВАНИЯ ПРИОРИТЕТА В ТЕКСТ ===
function getPriorityText(priorityValue) {
    if (priorityValue === null || priorityValue === undefined) {
        return 'Не указан';
    }
    // Проверяем, что значение — строка, как в ENUM
    switch (priorityValue) {
        case '3':
            return 'Высокий';
        case '2':
            return 'Средний';
        case '1':
            return 'Низкий';
        default:
            return 'Не указан';
    }
}

// === ВСПОМОГАТЕЛЬНАЯ ФУНКЦИЯ ФОРМАТИРОВАНИЯ ДАТЫ === // комментарий, описывающий назначение следующего блока кода
// formatDate — форматирует дату в читаемый вид
function formatDate(dateString) { // объявление функции formatDate, которая принимает строку даты в качестве параметра
    if (!dateString) return 'Не указана'; // проверяем, есть ли dateString, если нет - возвращаем строку 'Не указана'
    const date = new Date(dateString); // создаём объект Date из строки даты
    return date.toLocaleDateString('ru-RU'); // возвращаем отформатированную дату в русском формате (день.месяц.год)
}

// === ФУНКЦИЯ ОТКРЫТИЯ МОДАЛЬНОГО ОКНА РЕДАКТИРОВАНИЯ ===
// openTaskEditModal — открывает модальное окно редактирования задачи
function openTaskEditModal(task) {
    console.log('Открытие редактирования задачи:', task);
    // Здесь можно реализовать открытие модального окна или переход на страницу редактирования
}

///////////////////////////////////////////////
//                                           //
//             К А Н Б А Н                   //
//                                           //
///////////////////////////////////////////////

// === ФУНКЦИЯ ПОКАЗА СЕКЦИИ КАНБАН ===
// showKanbanSection — скрывает ВСЁ и показывает секцию канбан
function showKanbanSection() {
    hideAllSections();

    if (kanbanSection) {
        kanbanSection.style.display = 'block';
    }

    // Показываем шапку при успешной авторизации
    const mainNav = document.getElementById('main-nav');
    const menuToggle = document.getElementById('menu-toggle');
    if (mainNav) mainNav.style.display = 'block';
    if (menuToggle) menuToggle.style.display = 'block';
    if (profileLink) profileLink.style.display = 'block';
    if (logoutButton) logoutButton.style.display = 'block';

    // Устанавливаем активную вкладку "Kanban-доска"
    setActiveTab('kanban');
}

// === ФУНКЦИЯ ОТКРЫТИЯ КАНБАН-ДОСКИ ПО ПРОЕКТУ ===
function openKanbanForProject(projectId) {
    // console.log('Открытие канбан-доски для проекта:', projectId); #change arsen
    currentProjectId = projectId; // сохраняем ID проекта
    showKanbanSection(); // переключаемся на секцию канбан
    // loadKanban(projectId); // загружаем задачи для этого проекта #change arsen
}

// === ФУНКЦИЯ ЗАГРУЗКИ КАНБАН-ДОСКИ ПРОЕКТА ===
// loadKanban — загружает канбан-доску для выбранного проекта
// вызывается при переходе на вкладку "Kanban-доска"
async function loadKanban(projectId = null) { // ← упрощено: getUserId и showError — глобальные
    // получаем ID пользователя из localStorage
    console.log('loadKanban вызвана с projectId:', projectId);
    // если projectId передан - сохраняем его в глобальную переменную
    if (projectId) {
        currentProjectId = projectId;
    }

    try { // начало блока try-catch, который позволяет обработать возможные ошибки в асинхронной функции
        // отправляем запрос на бэк для получения задач проекта для канбан-доски
        const response = await fetch(`/api/users/kanban?project_id=${currentProjectId}`, { // ← ИЗМЕНЕНО: используем /api/users/kanban с project_id
            method: 'GET', // указываем HTTP-метод GET для получения данных
            headers:{ // объект заголовков, которые отправляются вместе с запросом
                'Content-Type': 'application/json', // указываем, что ожидаем JSON-данные
                    }
                                                                            });
        // проверяем успешность ответа
        if (!response.ok) { // проверяем, что статус ответа находится в диапазоне 200-299 (успешный ответ)
            throw new Error(`Ошибка загрузки задач для канбан-доски: ${response.status}`); // создаём и выбрасываем ошибку с текстом, содержащим статус ответа
        }
        // получаем данные в формате JSON
        const tasks = await response.json(); // ожидаем завершения преобразования ответа в JSON и сохраняем результат в переменную tasks
        // отображаем задачи в нужных колонках канбан-доски
        renderKanban(tasks); // вызываем функцию renderKanban, передавая ей массив задач для отображения
    } catch (error) { // начало блока catch, который перехватывает ошибки из блока try
        console.error('Не удалось загрузить задачи для канбан-доски:', error); // выводим сообщение об ошибке в консоль разработчика
        // можно показать сообщение об ошибке пользователю
        showError('Не удалось загрузить задачи для канбан-доски. Попробуйте позже.'); // ← исправлено
    }
}

// === ФУНКЦИЯ ПОЛУЧЕНИЯ ПЕРВОГО ДОСТУПНОГО ПРОЕКТА ===
// getFirstAvailableProject — возвращает первый проект с приоритетом статуса 1, 2, 3 (не 4)
async function getFirstAvailableProject(getUserId) { // объявление асинхронной функции, которая возвращает первый доступный проект
    const userId = getUserId(); // получаем ID пользователя из localStorage
    if (!userId) { // проверяем, есть ли userId (если нет — пользователь не авторизован)
        console.error('Пользователь не авторизован'); // выводим сообщение об ошибке в консоль разработчика
        return null; // возвращаем null, если пользователь не авторизован
    }
    try { // начало блока try-catch, который позволяет обработать возможные ошибки в асинхронной функции
        // отправляем запрос на бэк для получения проектов пользователя
        const response = await fetch(`/api/users/kanban?user_id=${userId}`, { // ← ИЗМЕНЕНО: используем /api/users/kanban
            method: 'GET', // указываем HTTP-метод GET для получения данных
            headers:{ // объект заголовков, которые отправляются вместе с запросом
                'Content-Type': 'application/json', // указываем, что ожидаем JSON-данные
                    }
                                                                            });
        // проверяем успешность ответа
        if (!response.ok) { // проверяем, что статус ответа находится в диапазоне 200-299 (успешный ответ)
            throw new Error(`Ошибка загрузки проектов: ${response.status}`); // создаём и выбрасываем ошибку с текстом, содержащим статус ответа
        }
        // получаем данные в формате JSON
        const projects = await response.json(); // ожидаем завершения преобразования ответа в JSON и сохраняем результат в переменную projects
        // ищем проекты по приоритету статуса: 1, 2, 3 (не 4)
        // сначала ищем проект со статусом 1
        let project = projects.find(p => p.status === '1');
        if (project) {
            console.log('Найден проект со статусом 1:', project);
            return project; // возвращаем проект со статусом 1
        }
        // если нет статуса 1 - ищем проект со статусом 2
        project = projects.find(p => p.status === '2');
        if (project) {
            console.log('Найден проект со статусом 2:', project);
            return project; // возвращаем проект со статусом 2
        }
        // если нет статуса 2 - ищем проект со статусом 3
        project = projects.find(p => p.status === '3');
        if (project) {
            console.log('Найден проект со статусом 3:', project);
            return project; // возвращаем проект со статусом 3
        }
        // если нет подходящих проектов - возвращаем null
        console.log('Не найдено подходящих проектов (без статуса 4)');
        return null; // возвращаем null, если нет подходящих проектов
    } catch (error) { // начало блока catch, который перехватывает ошибки из блока try
        console.error('Не удалось загрузить проекты для определения первого доступного:', error); // выводим сообщение об ошибке в консоль разработчика
        return null; // возвращаем null в случае ошибки
    }
}

// === ФУНКЦИЯ ПОКАЗА СООБЩЕНИЯ ОТСУТСТВИЯ ПРОЕКТА ===
// showNoProjectMessage — показывает сообщение "Для вас еще не назначен проект :("
function showNoProjectMessage() { // объявление функции, которая показывает сообщение об отсутствии проектов
    // очищаем все колонки перед показом сообщения
    document.querySelectorAll('.column-body-kanban').forEach(el => { // находим все элементы с классом 'column-body-kanban' и перебираем их
        el.innerHTML = ''; // очищаем содержимое каждого элемента
    });
    // создаем сообщение об отсутствии проектов
    const messageElement = document.createElement('div'); // создаем div-элемент для сообщения
    messageElement.className = 'no-project-message'; // устанавливаем CSS-класс для стилизации
    messageElement.style.cssText = `
        text-align: center; // выравнивание по центру
        padding: 50px; // внутренние отступы
        font-size: 18px; // размер шрифта
        color: #666; // цвет текста
        grid-column: 1 / -1; // растягиваем на всю ширину сетки
    `;
    messageElement.textContent = 'Для вас еще не назначен проект :('; // устанавливаем текст сообщения
    // добавляем сообщение в первую колонку канбан-доски
    const firstColumn = document.querySelector('.column-kanban .column-body-kanban'); // находим первый контейнер колонки
    if (firstColumn) { // проверяем, существует ли элемент
        firstColumn.appendChild(messageElement); // добавляем сообщение в колонку
    }
}

// === ФУНКЦИЯ ОТОБРАЖЕНИЯ КАНБАН-ДОСКИ ===
// renderKanban — отображает список задач по статусам в нужных колонках канбан-доски
function renderKanban(tasks) { // объявление функции renderKanban, которая принимает массив задач в качестве параметра
    // очищаем все колонки перед загрузкой
    document.querySelectorAll('.column-body-kanban').forEach(el => { // находим все элементы с классом 'column-body-kanban' и перебираем их
        el.innerHTML = ''; // очищаем содержимое каждого элемента, удаляя предыдущие карточки задач
    });
    // распределяем задачи по колонкам в зависимости от статуса
    tasks.forEach(task => { // перебираем каждую задачу в массиве tasks
        // создаём карточку задачи для канбан-доски
        const taskCard = createKanbanTaskCard(task); // вызываем функцию createKanbanTaskCard для создания HTML-элемента карточки задачи для канбан-доски
        // определяем, в какую колонку добавить задачу, теперь по полю status
        switch (task.status) { // ← изменение: используем task.status - начинаем проверку значения статуса задачи
            case '1': // если статус "1" (например, "active")
                document.querySelector('[data-status="active-kanban"] .column-body-kanban').appendChild(taskCard); // находим колонку с атрибутом data-status="active-kanban" и добавляем в неё карточку задачи
                break; // прерываем выполнение текущего case
            case '2': // если статус "2" (например, "in_progress")
                document.querySelector('[data-status="in_progress"] .column-body-kanban').appendChild(taskCard); // находим колонку с атрибутом data-status="in_progress" и добавляем в неё карточку задачи
                break; // прерываем выполнение текущего case
            case '3': // если статус "3" (например, "review")
                document.querySelector('[data-status="review"] .column-body-kanban').appendChild(taskCard); // находим колонку с атрибутом data-status="review" и добавляем в неё карточку задачи
                break; // прерываем выполнение текущего case
            case '4': // если статус "4" (например, "done")
                document.querySelector('[data-status="done"] .column-body-kanban').appendChild(taskCard); // находим колонку с атрибутом data-status="done" и добавляем в неё карточку задачи
                break; // прерываем выполнение текущего case
            default: // если статус неизвестен
                // можно добавить в "Активные" или отдельную колонку
                document.querySelector('[data-status="active-kanban"] .column-body-kanban').appendChild(taskCard); // добавляем карточку в колонку "Активные задачи" по умолчанию
                console.warn('Неизвестный статус задачи:', task.status); // выводим предупреждение в консоль разработчика
        }
    });
}

// === ФУНКЦИЯ СОЗДАНИЯ КАРТОЧКИ ЗАДАЧИ ДЛЯ КАНБАН-ДОСКИ ===
// createKanbanTaskCard — создаёт HTML-элемент карточки задачи для канбан-доски с кнопкой редактирования
function createKanbanTaskCard(task) {
    // создаём основной элемент карточки
    const card = document.createElement('div');
    card.className = 'kanban-task-card';
    // создаём контейнер для заголовка и кнопки
    const header = document.createElement('div');
    header.className = 'kanban-card-header';
    // создаём кнопку редактирования
    const editBtn = document.createElement('button');
    editBtn.className = 'kanban-edit-btn';
    editBtn.title = 'Редактировать задачу';
    // создаём иконку карандаша (можно использовать SVG или картинку)
    const pencilIcon = document.createElement('img');
    pencilIcon.src = 'pencil.svg';
    pencilIcon.alt = 'Редактировать';
    pencilIcon.className = 'pencil-icon';
    // добавляем иконку в кнопку
    editBtn.appendChild(pencilIcon);
    // добавляем обработчик клика на кнопку
    editBtn.addEventListener('click', (event) => {
        event.stopPropagation(); // останавливаем всплытие, чтобы клик не сработал на карточке
        openKanbanTaskEditModal(task); // вызываем функцию редактирования
    });
    // добавляем кнопку в заголовок
    header.appendChild(editBtn);
    // добавляем заголовок, описание и метаданные в карточку
    card.innerHTML = `
        <h3>${task.name_task || task.name}</h3>
        <p>${task.description_task || task.description || 'Описание отсутствует'}</p>
        <div class="kanban-task-meta">
            <span>Дедлайн: ${formatDate(task.deadline || task.deadline)}</span>
            <span>Исполнитель: ${task.task_doer || 'Не указан'}</span>
        </div>
    `;
    // добавляем заголовок в карточку
    card.insertBefore(header, card.firstChild);
    return card;
}

// === ВСПОМОГАТЕЛЬНАЯ ФУНКЦИЯ ФОРМАТИРОВАНИЯ ДАТЫ === // комментарий, описывающий назначение следующего блока кода
// formatDate — форматирует дату в читаемый вид
function formatDate(dateString) { // объявление функции formatDate, которая принимает строку даты в качестве параметра
    if (!dateString) return 'Не указана'; // проверяем, есть ли dateString, если нет - возвращаем строку 'Не указана'
    const date = new Date(dateString); // создаём объект Date из строки даты
    return date.toLocaleDateString('ru-RU'); // возвращаем отформатированную дату в русском формате (день.месяц.год)
}

// === ФУНКЦИЯ ОТКРЫТИЯ МОДАЛЬНОГО ОКНА РЕДАКТИРОВАНИЯ ===
// openKanbanTaskEditModal — открывает модальное окно редактирования задачи на канбан-доске
function openKanbanTaskEditModal(task) {
    console.log('Открытие редактирования задачи на канбан-доске:', task);
    // Здесь можно реализовать открытие модального окна или переход на страницу редактирования
}

/////////////////////////////////////////////////////
//                                                 //
//          М О Й     П Р О Ф И Л Ь                //
//                                                 //
/////////////////////////////////////////////////////

// === ФУНКЦИЯ ПОКАЗА СЕКЦИИ ПРОФИЛЯ ===
// showProfileSection — скрывает ВСЁ и показывает только секцию профиля
function showProfileSection() {
    hideAllSections();

    if (profileSection) {
        profileSection.style.display = 'block';
    }

    // Показываем шапку
    const mainNav = document.getElementById('main-nav');
    const menuToggle = document.getElementById('menu-toggle');
    if (mainNav) mainNav.style.display = 'block';
    if (menuToggle) menuToggle.style.display = 'block';
    if (profileLink) profileLink.style.display = 'block';
    if (logoutButton) logoutButton.style.display = 'block';

    // Загружаем информацию профиля
    const userId = getUserId(); 
    if (userId) {
        loadProfileInfo(userId); 
    }

    // Для профиля вкладку не меняем (внешний вид — как модалка)
}

// === ФУНКЦИЯ ЗАГРУЗКИ ИНФОРМАЦИИ ПРОФИЛЯ ===
// loadProfileInfo — загружает информацию пользователя с бэкенда
async function loadProfileInfo(userId) {
    try {
        const response = await fetch(`/api/users/profile/${userId}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            }
        });
        if (!response.ok) {
            throw new Error(`Ошибка загрузки профиля: ${response.status}`);
        }
        const userData = await response.json();
        // Заполняем поля информацией из бэкенда
        document.getElementById('first-name').textContent = userData.first_name || '';
        document.getElementById('last-name').textContent = userData.last_name || '';
        document.getElementById('middle-name').textContent = userData.middle_name || '';
        document.getElementById('phone').textContent = userData.phone || '';
        document.getElementById('email').textContent = userData.email || '';
        document.getElementById('department').textContent = userData.department_name || userData.department || '';
    } catch (error) {
        console.error('Не удалось загрузить информацию профиля:', error);
        showError('Не удалось загрузить информацию профиля. Попробуйте позже.', errorMessage); 
    }
}

//////////////////////////////////////////
//                                      //
//          БУРГЕР МЕНЮ                 //
//                                      //
//////////////////////////////////////////

// === ФУНКЦИЯ ОТОБРАЖЕНИЯ ВСПЛЫВАЮЩЕГО МЕНЮ С ПРОЕКТАМИ ===
// showProjectsPopup — загружает список проектов и показывает всплывающее меню
async function showProjectsPopup() {
    try {
        // получаем ID пользователя из localStorage
        console.log('showProjectsPopup вызвана');
        const userId = getUserId(); // вызываем ранее определённую функцию getUserId(), которая возвращает ID пользователя из localStorage
        if (!userId) { // проверяем, есть ли userId (если нет — пользователь не авторизован)
            console.error('Пользователь не авторизован'); // выводим сообщение об ошибке в консоль разработчика
            return; // прерываем выполнение функции, если пользователь не авторизован
        }
        // отправляем запрос на бэк для получения проектов для бургер-меню
        const response = await fetch(`/api/projects?user_id=${userId}`, { // ожидаем завершения fetch-запроса и сохраняем ответ в переменную response
            method: 'GET', // указываем HTTP-метод GET для получения данных
            headers:{ // объект заголовков, которые отправляются вместе с запросом
                'Content-Type': 'application/json', // указываем, что ожидаем JSON-данные
                    }
                                                                                                    });
        // проверяем успешность ответа
        if (!response.ok) { // проверяем, что статус ответа находится в диапазоне 200-299 (успешный ответ)
            throw new Error(`Ошибка загрузки проектов для меню: ${response.status}`); // создаём и выбрасываем ошибку с текстом, содержащим статус ответа
        }
        // получаем данные в формате JSON
        const projects = await response.json(); // ожидаем завершения преобразования ответа в JSON и сохраняем результат в переменную projects
        // показываем всплывающее меню
        const popupMenu = document.getElementById('popup-menu'); // находим элемент с ID 'popup-menu'
        if (popupMenu) { // проверяем, существует ли элемент
            popupMenu.style.display = 'block'; // делаем его видимым
        }
        // очищаем старый список проектов
        const projectsList = document.getElementById('projects-list'); // находим элемент с ID 'projects-list'
        if (projectsList) { // проверяем, существует ли элемент
            projectsList.innerHTML = ''; // очищаем его содержимое
        }
        // добавляем проекты в список
        projects.forEach(project => { // перебираем каждый проект в массиве projects
            const listItem = document.createElement('li'); // создаём новый элемент списка
            listItem.className = 'project-item'; // устанавливаем CSS-класс 'project-item'
            // заполняем текст содержимым поля name_project (или name, если первое отсутствует)
            listItem.textContent = project.name_project || project.name || 'Название отсутствует';
            // при клике на проект — закрываем меню и можно добавить логику перехода к проекту
            listItem.dataset.projectId = project.id;  // сохраняем id проекта один раз // arsen (опчетка double ll)
            listItem.addEventListener('click', () => {

                // arsen функция по открытию проекта при нажатии на три точки и далее на проект в всплывающем окне бургер меню. Теперь при выборе:
                // - Закрывается меню
                // - Устанавливается currentProjectId из объекта project (поле id корректное, как видно из console.log ниже)
                // - Очищаются все колонки канбана (innerHTML = '')
                // - Активируется вкладка канбан
                // - Показывается секция канбана
                // - Вызывается loadKanban с правильным id — задачи грузятся только для выбранного проекта
                // раньше канбан грузился автоматически с null, теперь только по клику

                closeProjectsPopup();

                currentProjectId = project.id;  // arsen устанавливаем id текущего проекта

                // arsen Очищаем колонки канбана
                document.querySelectorAll('.column-body-kanban').forEach(column => {
                column.innerHTML = '';
            });
                setActiveTab('kanban'); // arsen Переходим на канбан
                showKanbanSection(); // arsen 

                // arsen Загружаем задачи выбранного проекта
                loadKanban(currentProjectId); // arsen loadKanban вызывается явно при клике, запрос идёт с project_id=реальный_номер. Задачи появляются только для выбранного проекта, без автоматической загрузки при открытии меню

                console.log('Выбран проект с id:', currentProjectId); // arsen
            });
            // arsen добавляем элемент в список
            if (projectsList) { // arsen проверяем, что элемент списка существует
                projectsList.appendChild(listItem); // arsen добавляем элемент в список проектов
            }
        });
    } catch (error) { // начало блока catch, который перехватывает ошибки из блока try
        console.error('Не удалось загрузить проекты для меню:', error); // выводим сообщение об ошибке в консоль разработчика
        // можно показать сообщение об ошибке пользователю
        showError('Не удалось загрузить список проектов. Попробуйте позже.', errorMessage); // вызываем функцию showError, чтобы отобразить сообщение об ошибке на странице
    }
}

// === ФУНКЦИЯ ЗАКРЫТИЯ ВСПЛЫВАЮЩЕГО МЕНЮ ===
// closeProjectsPopup — скрывает всплывающее меню
function closeProjectsPopup() {
    // находим элемент всплывающего меню
    const popupMenu = document.getElementById('popup-menu'); // находим элемент с ID 'popup-menu'
    if (popupMenu) { // проверяем, существует ли элемент
        popupMenu.style.display = 'none'; // скрываем его
    }
}

// === ФУНКЦИЯ УСТАНОВКИ АКТИВНОЙ ВКЛАДКИ ===
// setActiveTab — устанавливает активную вкладку в шапке
function setActiveTab(tabName) {
    //сначала убираем активный класс у всех вкладок
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    // находим вкладку по имени и добавляем активный класс
    const activeLink = document.querySelector(`[href="#${tabName}"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }
}

// === ОСНОВНАЯ ИНИЦИАЛИЗАЦИЯ ПОСЛЕ ЗАГРУЗКИ DOM ===
document.addEventListener('DOMContentLoaded', function () {
    // === ПРИВЯЗКА ОБРАБОТЧИКОВ СОБЫТИЙ ===
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    if (logoutButton) {
        logoutButton.addEventListener('click', handleLogout);
    }

    // === ОБРАБОТЧИКИ КЛИКОВ ПО ВКЛАДКАМ НАВИГАЦИИ ===
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (event) => {
            event.preventDefault();
            const tabName = link.getAttribute('href').substring(1);
            setActiveTab(tabName);
            switch (tabName) {
                case 'projects':
                    showProjectsSection();
                    break;
                case 'tasks':
                    showTasksSection();
                    break;
                case 'kanban':
                    showKanbanSection();
                    break;
            }
        });
    });

    // === ОБРАБОТЧИКИ КНОПОК СОЗДАНИЯ И ОТМЕНЫ ===
    const createProjectBtn = document.querySelector('.create-project-btn');
    const cancelCreateProjectBtn = document.getElementById('cancel-create-project');
    const createTaskBtn = document.querySelector('.create-task-btn');
    const cancelCreateTaskBtn = document.getElementById('cancel-create-task');

    if (createProjectBtn) {
        createProjectBtn.addEventListener('click', showCreateProjectSection);
    }
    if (cancelCreateProjectBtn) {
        cancelCreateProjectBtn.addEventListener('click', hideCreateProjectSection);
    }
    if (createTaskBtn) {
        createTaskBtn.addEventListener('click', showCreateTaskSection);
    }
    if (cancelCreateTaskBtn) {
        cancelCreateTaskBtn.addEventListener('click', hideCreateTaskSection);
    }

    // === ОБРАБОТЧИК КЛИКА ПО ИКОНКЕ ПРОФИЛЯ ===
    if (profileLink) {
        profileLink.addEventListener('click', (event) => {
            event.preventDefault();
            showProfileSection();
        });
    }

    // === ОБРАБОТЧИК КЛИКА ПО БУРГЕР-МЕНЮ ===
    const menuToggle = document.querySelector('.menu-toggle');
    if (menuToggle) {
        menuToggle.addEventListener('click', showProjectsPopup);
    }

    // === ЗАКРЫТИЕ БУРГЕР-МЕНЮ ПО КЛИКУ ВНЕ ===
    window.addEventListener('click', function (event) {
        const popupMenu = document.getElementById('popup-menu');
        if (popupMenu && popupMenu.style.display === 'block') {
            const isClickInside = popupMenu.contains(event.target) || event.target.closest('.menu-toggle');
            if (!isClickInside) {
                closeProjectsPopup();
            }
        }
    });

    // Обработчик выбора проекта из списка в попап-меню (удалил #change arsen)

    // === ИНИЦИАЛИЗАЦИЯ ПРИ ЗАГРУЗКЕ СТРАНИЦЫ ===
    if (isUserLoggedIn() && getUserId()) {
        showProjectsSection();
    } else {
        showAuthSection();
    }
});