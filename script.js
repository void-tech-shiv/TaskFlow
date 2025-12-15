// Task Management Dashboard JavaScript

// DOM Elements
const taskForm = document.getElementById('taskForm');
const taskList = document.getElementById('taskList');
const priorityFilter = document.getElementById('priorityFilter');
const statusFilter = document.getElementById('statusFilter');
const loadExternalDataBtn = document.getElementById('loadExternalData');
const externalDataContainer = document.getElementById('externalData');
const errorMessage = document.getElementById('errorMessage');

// Local API endpoint
const EXTERNAL_API_URL = 'http://localhost:3000/api/tasks';

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    loadTasksFromStorage();
    setupEventListeners();
});

// Set up event listeners
function setupEventListeners() {
    // Form submission
    taskForm.addEventListener('submit', handleFormSubmit);
    
    // Filter changes
    priorityFilter.addEventListener('change', filterTasks);
    statusFilter.addEventListener('change', filterTasks);
    
    // Load external data
    loadExternalDataBtn.addEventListener('click', loadExternalTasks);
}

// Handle form submission
function handleFormSubmit(e) {
    e.preventDefault();
    
    const title = document.getElementById('taskTitle').value;
    const description = document.getElementById('taskDescription').value;
    const priority = document.getElementById('taskPriority').value;
    
    if (!title.trim()) {
        showError('Task title is required!');
        return;
    }
    
    const newTask = {
        id: Date.now(), // Simple ID generation
        title,
        description,
        priority,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    saveTask(newTask);
    renderTasks();
    
    // Reset form
    taskForm.reset();
}

// Save task to localStorage
function saveTask(task) {
    try {
        let tasks = getTasksFromStorage();
        tasks.push(task);
        localStorage.setItem('tasks', JSON.stringify(tasks));
    } catch (error) {
        showError('Failed to save task: ' + error.message);
    }
}

// Get tasks from localStorage
function getTasksFromStorage() {
    try {
        const tasksJSON = localStorage.getItem('tasks');
        return tasksJSON ? JSON.parse(tasksJSON) : [];
    } catch (error) {
        showError('Failed to load tasks: ' + error.message);
        return [];
    }
}

// Load tasks from localStorage and render them
function loadTasksFromStorage() {
    renderTasks();
}

// Render tasks based on filters
function renderTasks() {
    const tasks = getTasksFromStorage();
    const priorityValue = priorityFilter.value;
    const statusValue = statusFilter.value;
    
    // Apply filters
    const filteredTasks = tasks.filter(task => {
        const matchesPriority = priorityValue === 'all' || task.priority === priorityValue;
        const matchesStatus = statusValue === 'all' || 
                             (statusValue === 'pending' && !task.completed) || 
                             (statusValue === 'completed' && task.completed);
        return matchesPriority && matchesStatus;
    });
    
    if (filteredTasks.length === 0) {
        taskList.innerHTML = '<p>No tasks found. Add a new task to get started!</p>';
        return;
    }
    
    taskList.innerHTML = filteredTasks.map(task => `
        <div class="task-item ${task.priority} ${task.completed ? 'completed' : ''}" data-id="${task.id}">
            <div class="task-title">${task.title}</div>
            <div class="task-description">${task.description || 'No description provided'}</div>
            <div class="task-meta">
                <span>Priority: ${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}</span>
                <span>Status: ${task.completed ? 'Completed' : 'Pending'}</span>
            </div>
            <div class="task-actions">
                <button class="complete-btn" onclick="toggleTaskCompletion(${task.id})">
                    ${task.completed ? 'Mark as Pending' : 'Mark as Completed'}
                </button>
                <button class="edit-btn" onclick="editTask(${task.id})">Edit</button>
                <button class="delete-btn" onclick="deleteTask(${task.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

// Toggle task completion status
function toggleTaskCompletion(id) {
    try {
        let tasks = getTasksFromStorage();
        const taskIndex = tasks.findIndex(task => task.id === id);
        
        if (taskIndex !== -1) {
            tasks[taskIndex].completed = !tasks[taskIndex].completed;
            localStorage.setItem('tasks', JSON.stringify(tasks));
            renderTasks();
        }
    } catch (error) {
        showError('Failed to update task: ' + error.message);
    }
}

// Edit task
function editTask(id) {
    try {
        const tasks = getTasksFromStorage();
        const task = tasks.find(task => task.id === id);
        
        if (task) {
            // Populate form with task data
            document.getElementById('taskTitle').value = task.title;
            document.getElementById('taskDescription').value = task.description || '';
            document.getElementById('taskPriority').value = task.priority;
            
            // Remove the task temporarily
            deleteTask(id);
            
            // Scroll to form
            document.querySelector('.task-form-section').scrollIntoView({ behavior: 'smooth' });
        }
    } catch (error) {
        showError('Failed to edit task: ' + error.message);
    }
}

// Delete task
function deleteTask(id) {
    try {
        let tasks = getTasksFromStorage();
        tasks = tasks.filter(task => task.id !== id);
        localStorage.setItem('tasks', JSON.stringify(tasks));
        renderTasks();
    } catch (error) {
        showError('Failed to delete task: ' + error.message);
    }
}

// Filter tasks when filter changes
function filterTasks() {
    renderTasks();
}

// Load external tasks using fetch API
async function loadExternalTasks() {
    try {
        // Show loading state
        externalDataContainer.innerHTML = '<p class="loading">Loading external tasks...</p>';
        
        // Simulate network delay for better UX
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Fetch data from external API
        const response = await fetch(EXTERNAL_API_URL);
        
        // Check if response is ok
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        
        const externalTasks = await response.json();
        
        // Render external tasks
        if (externalTasks.length === 0) {
            externalDataContainer.innerHTML = '<p>No external tasks available.</p>';
            return;
        }
        
        externalDataContainer.innerHTML = externalTasks.map(task => `
            <div class="external-task">
                <div class="task-title">${task.title}</div>
                <div class="task-meta">
                    <span>ID: ${task.id}</span>
                    <span>Status: ${task.completed ? 'Completed' : 'Pending'}</span>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading external tasks:', error);
        showError('Failed to load external tasks: ' + error.message);
        externalDataContainer.innerHTML = '<p>Failed to load external tasks. Please try again later.</p>';
    }
}

// Show error message
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden');
    
    // Hide error after 5 seconds
    setTimeout(() => {
        errorMessage.classList.add('hidden');
    }, 5000);
}

// Add sample tasks if localStorage is empty (for demo purposes)
function addSampleTasks() {
    const tasks = getTasksFromStorage();
    
    if (tasks.length === 0) {
        const sampleTasks = [
            {
                id: 1,
                title: 'Complete project proposal',
                description: 'Finish the project proposal document and send it to the team',
                priority: 'high',
                completed: false,
                createdAt: new Date().toISOString()
            },
            {
                id: 2,
                title: 'Review code changes',
                description: 'Review pull requests from team members',
                priority: 'medium',
                completed: true,
                createdAt: new Date().toISOString()
            },
            {
                id: 3,
                title: 'Update documentation',
                description: 'Update user guide with new features',
                priority: 'low',
                completed: false,
                createdAt: new Date().toISOString()
            }
        ];
        
        try {
            localStorage.setItem('tasks', JSON.stringify(sampleTasks));
            renderTasks();
        } catch (error) {
            showError('Failed to add sample tasks: ' + error.message);
        }
    }
}

// Uncomment the line below if you want to add sample tasks automatically
// addSampleTasks();