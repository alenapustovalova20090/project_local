// Управление текущим пользователем
let currentUser = null;

// Загрузка текущего пользователя из sessionStorage
function loadCurrentUser() {
    const userJson = sessionStorage.getItem('currentUser');
    if (userJson) {
        currentUser = JSON.parse(userJson);
    }
    return currentUser;
}

// Сохранение текущего пользователя
function saveCurrentUser(user) {
    currentUser = user;
    sessionStorage.setItem('currentUser', JSON.stringify(user));
}

// Выход из системы
function logout() {
    sessionStorage.removeItem('currentUser');
    currentUser = null;
    window.location.href = '../project_local/index.html';
}

// Проверка авторизации
function requireAuth() {
    const user = loadCurrentUser();
    if (!user) {
        window.location.href = '../login.html';
        return false;
    }
    return true;
}

// Проверка роли преподавателя
function requireTeacher() {
    const user = loadCurrentUser();
    if (!user) {
        window.location.href = '../login.html';
        return false;
    }
    if (user.role !== 'teacher') {
        alert('Доступ запрещен. Только для преподавателей.');
        if (user.role === 'student') {
            window.location.href = '../student/dashboard.html';
        } else {
            window.location.href = '../project_local/index.html';
        }
        return false;
    }
    return true;
}

// Проверка роли студента
function requireStudent() {
    const user = loadCurrentUser();
    if (!user) {
        window.location.href = '../login.html';
        return false;
    }
    if (user.role !== 'student') {
        alert('Доступ запрещен. Только для студентов.');
        if (user.role === 'teacher') {
            window.location.href = '../teacher/dashboard.html';
        } else {
            window.location.href = '../project_local/index.html';
        }
        return false;
    }
    return true;
}

// Обновление информации о пользователе в навигации
function updateUserInfo() {
    const user = loadCurrentUser();
    if (user) {
        const userNameElements = document.querySelectorAll('.user-name');
        userNameElements.forEach(el => {
            el.textContent = user.full_name;
        });
    }
}

// Вызов при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    updateUserInfo();
});