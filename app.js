let isRegistering = false;

function goToScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
}

function toggleAuthMode(event) {
    event.preventDefault();
    isRegistering = !isRegistering;
    
    document.getElementById('nameGroup').style.display = isRegistering ? 'block' : 'none';
    document.getElementById('roleGroup').style.display = isRegistering ? 'block' : 'none';
    document.getElementById('authSubmitBtn').innerText = isRegistering ? 'Create Account' : 'Sign In';
    document.getElementById('authModeText').innerText = isRegistering ? 'Register a new profile on this device.' : 'Sign in to your local workspace account.';
    document.getElementById('switchToggleText').innerText = isRegistering ? 'Already have an account?' : 'New to this device?';
    document.getElementById('switchToggleLink').innerText = isRegistering ? 'Sign In' : 'Create Account';
}

function handleAuth(event) {
    event.preventDefault();
    const identifier = document.getElementById('userInput').value.trim();
    const password = document.getElementById('userPassword').value;
    
    let users = JSON.parse(localStorage.getItem('mettle_users')) || [];

    if (isRegistering) {
        const name = document.getElementById('regName').value.trim();
        const role = document.getElementById('regRole').value;
        
        if (!name) { alert("Please enter your name."); return; }
        
        const existing = users.find(u => u.identifier === identifier);
        if (existing) {
            alert("An account with this email/mobile already exists on this device!");
            return;
        }

        const newUser = { identifier, password, name, role };
        users.push(newUser);
        localStorage.setItem('mettle_users', JSON.stringify(users));
        
        alert("Account created successfully! Please sign in.");
        toggleAuthMode(event);
        return;
    }

    const user = users.find(u => u.identifier === identifier && u.password === password);
    
    if (!user) {
        alert("Invalid login credentials or account doesn't exist. Please check your details or create an account.");
        return;
    }

    localStorage.setItem('mettle_current_user', JSON.stringify(user));
    launchApp(user);
}

function launchApp(user) {
    document.getElementById('displayUser').innerText = `${user.name} (${user.role.toUpperCase()})`;
    
    if (user.role !== 'manager') {
        const managerPanel = document.getElementById('managerTaskPanel');
        if (managerPanel) managerPanel.style.display = 'none';
    }

    const hour = new Date().getHours();
    let greet = "Good Evening";
    if (hour < 12) greet = "Good Morning";
    else if (hour < 17) greet = "Good Afternoon";
    
    document.getElementById('greetingText').innerText = `${greet}, ${user.name}`;
    
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('dateText').innerText = new Date().toLocaleDateString('en-US', options);

    buildWeeklyCalendar();
    renderTodos();
    loadChatMessages();
    loadTasks();
    goToScreen('main-app');
}

function logout() {
    localStorage.removeItem('mettle_current_user');
    goToScreen('login-screen');
}

window.onload = function() {
    const activeUser = JSON.parse(localStorage.getItem('mettle_current_user'));
    if (activeUser) {
        launchApp(activeUser);
    }
};

function switchTab(tabName, btnElement) {
    document.querySelectorAll('.tab-content').forEach(tc => tc.classList.remove('active'));
    document.querySelectorAll('.app-nav .nav-btn').forEach(nb => nb.classList.remove('active'));
    
    document.getElementById(`page-${tabName}`).classList.add('active');
    btnElement.classList.add('active');
}

function addTodo() {
    const input = document.getElementById('todoInput');
    if (!input.value.trim()) return;
    
    let tasks = JSON.parse(localStorage.getItem('mettle_todos')) || [];
    tasks.push(input.value);
    localStorage.setItem('mettle_todos', JSON.stringify(tasks));
    
    renderTodos();
    input.value = '';
}

function renderTodos() {
    const todoList = document.getElementById('todoList');
    todoList.innerHTML = '';
    
    let tasks = JSON.parse(localStorage.getItem('mettle_todos')) || [];
    tasks.forEach(task => {
        const li = document.createElement('li');
        li.innerHTML = `<i class="fa-regular fa-square"></i> ${task}`;
        li.onclick = function() { this.classList.toggle('completed'); };
        todoList.appendChild(li);
    });
}

function buildWeeklyCalendar() {
    const calendarEl = document.getElementById('weeklyCalendar');
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const tasks = ['Client Review', 'Office Sync', 'Audit', 'Free', 'Strategy', 'Report', 'Rest'];
    
    calendarEl.innerHTML = '';
    days.forEach((day, index) => {
        const div = document.createElement('div');
        div.className = 'cal-day';
        div.innerHTML = `<strong>${day}</strong><span>${tasks[index]}</span>`;
        calendarEl.appendChild(div);
    });
}

function switchChat(contactName) {
    document.getElementById('activeChatTitle').innerText = `Chat with ${contactName}`;
    loadChatMessages();
}

function sendChatMessage() {
    const txtInput = document.getElementById('chatInputText');
    if (!txtInput.value.trim()) return;
    
    let messages = JSON.parse(localStorage.getItem('mettle_chats')) || [];
    messages.push({ text: txtInput.value, type: 'sent' });
    localStorage.setItem('mettle_chats', JSON.stringify(messages));
    
    loadChatMessages();
    txtInput.value = '';
}

function loadChatMessages() {
    const msgBox = document.getElementById('chatMessages');
    msgBox.innerHTML = '';
    
    let messages = JSON.parse(localStorage.getItem('mettle_chats')) || [];
    if(messages.length === 0) {
        messages = [{ text: 'Please review the client documentation submitted yesterday.', type: 'received' }];
        localStorage.setItem('mettle_chats', JSON.stringify(messages));
    }
    
    messages.forEach(msg => {
        const newMsg = document.createElement('div');
        newMsg.className = `msg ${msg.type}`;
        newMsg.innerText = msg.text;
        msgBox.appendChild(newMsg);
    });
    msgBox.scrollTop = msgBox.scrollHeight;
}

function attachFile(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    let messages = JSON.parse(localStorage.getItem('mettle_chats')) || [];
    messages.push({ text: `Attached File: ${file.name}`, type: 'sent' });
    localStorage.setItem('mettle_chats', JSON.stringify(messages));
    loadChatMessages();
}

function allocateTask(event) {
    event.preventDefault();
    const title = document.getElementById('taskTitle').value;
    const assignee = document.getElementById('taskAssignee').value;
    const deadline = document.getElementById('taskDeadline').value;
    
    let assignedTasks = JSON.parse(localStorage.getItem('mettle_assigned_tasks')) || [];
    assignedTasks.push({ title, assignee, deadline });
    localStorage.setItem('mettle_assigned_tasks', JSON.stringify(assignedTasks));
    
    loadTasks();
    event.target.reset();
}

function loadTasks() {
    const tbody = document.getElementById('taskTableBody');
    tbody.innerHTML = '';
    
    let assignedTasks = JSON.parse(localStorage.getItem('mettle_assigned_tasks')) || [
        { title: 'Client Onboarding Script Revision', assignee: 'Marcus Vance', deadline: 'Aug 21, 2026' }
    ];
    
    assignedTasks.forEach(t => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${t.title}</td>
            <td>${t.assignee}</td>
            <td>${t.deadline}</td>
            <td><span class="badge warning">In Progress</span></td>
        `;
        tbody.appendChild(row);
    });
}