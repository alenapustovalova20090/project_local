// Инициализация данных
function initData() {
    // Проверяем, есть ли данные в localStorage
    if (!localStorage.getItem('users')) {
        // Начальные данные
        const initialUsers = [        ];
        localStorage.setItem('users', JSON.stringify(initialUsers));
        localStorage.setItem('nextUserId', '4');
    }
    
    if (!localStorage.getItem('individual_projects')) {
        const initialProjects = [];
        localStorage.setItem('individual_projects', JSON.stringify(initialProjects));
        localStorage.setItem('nextProjectId', '3');
    }
    
    if (!localStorage.getItem('individual_tasks')) {
        const initialTasks = [];
        localStorage.setItem('individual_tasks', JSON.stringify(initialTasks));
        localStorage.setItem('nextTaskId', '5');
    }
    
    if (!localStorage.getItem('group_projects')) {
        const initialGroupProjects = [        ];
        localStorage.setItem('group_projects', JSON.stringify(initialGroupProjects));
        localStorage.setItem('nextGroupProjectId', '2');
    }
    
    if (!localStorage.getItem('group_project_members')) {
        localStorage.setItem('group_project_members', JSON.stringify([]));
    }
    
    if (!localStorage.getItem('group_tasks')) {
        const initialGroupTasks = [    ];
        localStorage.setItem('group_tasks', JSON.stringify(initialGroupTasks));
        localStorage.setItem('nextGroupTaskId', '2');
    }
}

// Получение всех пользователей
function getUsers() {
    const users = localStorage.getItem('users');
    return users ? JSON.parse(users) : [];
}

// Получение пользователя по ID
function getUserById(id) {
    const users = getUsers();
    return users.find(u => u.id == id);
}

// Получение пользователя по username или email
function getUserByUsername(username) {
    const users = getUsers();
    return users.find(u => u.username === username || u.email === username);
}

// Создание нового пользователя
function createUser(userData) {
    const users = getUsers();
    let nextId = parseInt(localStorage.getItem('nextUserId') || '1');
    
    const newUser = {
        id: nextId,
        username: userData.username,
        email: userData.email,
        password: userData.password,
        full_name: userData.full_name,
        role: userData.role || 'student',
        created_at: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    localStorage.setItem('nextUserId', (nextId + 1).toString());
    
    console.log('Создан пользователь:', newUser);
    console.log('Все пользователи:', getUsers());
    
    return newUser;
}

// Получение всех студентов
function getAllStudents() {
    const users = getUsers();
    return users.filter(u => u.role === 'student');
}

// Получение проектов студента
function getStudentProjects(studentId) {
    const projects = JSON.parse(localStorage.getItem('individual_projects') || '[]');
    return projects.filter(p => p.student_id == studentId);
}

// Получение всех проектов
function getAllProjects() {
    return JSON.parse(localStorage.getItem('individual_projects') || '[]');
}

// Получение задач проекта
function getProjectTasks(projectId) {
    const tasks = JSON.parse(localStorage.getItem('individual_tasks') || '[]');
    return tasks.filter(t => t.project_id == projectId);
}

// Обновление прогресса проекта
function updateProjectProgress(projectId) {
    const tasks = getProjectTasks(projectId);
    const totalTasks = tasks.length;
    if (totalTasks === 0) return 0;
    const completedTasks = tasks.filter(t => t.is_completed).length;
    const progress = Math.round((completedTasks / totalTasks) * 100);
    
    const projects = getAllProjects();
    const projectIndex = projects.findIndex(p => p.id == projectId);
    if (projectIndex !== -1) {
        projects[projectIndex].progress = progress;
        if (progress === 100) {
            projects[projectIndex].status = 'completed';
        } else if (progress > 0) {
            projects[projectIndex].status = 'in_progress';
        }
        localStorage.setItem('individual_projects', JSON.stringify(projects));
    }
    return progress;
}

// Получение общего проекта
function getGroupProject() {
    const projects = JSON.parse(localStorage.getItem('group_projects') || '[]');
    return projects[0] || null;
}

// Получение участников общего проекта
function getGroupProjectMembers() {
    const members = JSON.parse(localStorage.getItem('group_project_members') || '[]');
    const users = getUsers();
    return members.map(m => {
        const user = users.find(u => u.id == m.student_id);
        return { ...m, full_name: user?.full_name, email: user?.email };
    });
}

// Добавление студента к общему проекту
function addToGroupProject(studentId) {
    const members = JSON.parse(localStorage.getItem('group_project_members') || '[]');
    if (!members.find(m => m.student_id == studentId)) {
        members.push({
            student_id: studentId,
            joined_at: new Date().toISOString()
        });
        localStorage.setItem('group_project_members', JSON.stringify(members));
        return true;
    }
    return false;
}

// Удаление студента из общего проекта
function removeFromGroupProject(studentId) {
    let members = JSON.parse(localStorage.getItem('group_project_members') || '[]');
    members = members.filter(m => m.student_id != studentId);
    localStorage.setItem('group_project_members', JSON.stringify(members));
}

// Получение задач общего проекта
function getGroupTasks() {
    return JSON.parse(localStorage.getItem('group_tasks') || '[]');
}

// Обновление статуса задачи общего проекта
function completeGroupTask(taskId) {
    const tasks = getGroupTasks();
    const taskIndex = tasks.findIndex(t => t.id == taskId);
    if (taskIndex !== -1) {
        tasks[taskIndex].is_completed = true;
        tasks[taskIndex].completed_at = new Date().toISOString();
        localStorage.setItem('group_tasks', JSON.stringify(tasks));
        return true;
    }
    return false;
}

// Получение статистики студента
function getStudentStats(studentId) {
    const projects = getStudentProjects(studentId);
    const total = projects.length;
    const completed = projects.filter(p => p.status === 'completed').length;
    const avgProgress = total > 0 ? Math.round(projects.reduce((sum, p) => sum + p.progress, 0) / total) : 0;
    return { total, completed, avgProgress };
}

// Получение статистики для преподавателя
function getTeacherStats() {
    const students = getAllStudents();
    const allProjects = getAllProjects();
    const totalStudents = students.length;
    const totalProjects = allProjects.length;
    const completedProjects = allProjects.filter(p => p.status === 'completed').length;
    const avgProgress = totalProjects > 0 ? Math.round(allProjects.reduce((sum, p) => sum + p.progress, 0) / totalProjects) : 0;
    return { totalStudents, totalProjects, completedProjects, avgProgress };
}

// Инициализация при загрузке
initData();