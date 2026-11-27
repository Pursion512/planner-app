(function() {
  // DOM Elements
  const taskForm = document.getElementById('taskForm');
  const taskTitleInput = document.getElementById('taskTitle');
  const taskDueDateInput = document.getElementById('taskDueDate');
  const taskPriorityInput = document.getElementById('taskPriority');
  const tasksList = document.getElementById('tasksList');
  const emptyState = document.getElementById('emptyState');
  const themeToggle = document.getElementById('themeToggle');
  const sunIcon = document.getElementById('sunIcon');
  const moonIcon = document.getElementById('moonIcon');
  const totalTasksEl = document.getElementById('totalTasks');
  const activeTasksEl = document.getElementById('activeTasks');
  const completedTasksEl = document.getElementById('completedTasks');

  // Task search, filter, sort elements
  const taskSearch = document.getElementById('taskSearch');
  const taskFilter = document.getElementById('taskFilter');
  const taskSort = document.getElementById('taskSort');

  // Theme handling
  function getTheme() {
    return localStorage.getItem('planner-theme') || 'light';
  }

  function setTheme(theme) {
    localStorage.setItem('planner-theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    updateThemeIcons(theme);
  }

  function updateThemeIcons(theme) {
    if (theme === 'dark') {
      moonIcon.style.display = 'none';
      sunIcon.style.display = 'block';
    } else {
      moonIcon.style.display = 'block';
      sunIcon.style.display = 'none';
    }
  }

  // Initialize theme
  setTheme(getTheme());

  themeToggle.addEventListener('click', () => {
    const current = getTheme();
    setTheme(current === 'dark' ? 'light' : 'dark');
  });

  // Task data
  function getTasks() {
    return JSON.parse(localStorage.getItem('planner-tasks') || '[]');
  }

  function saveTasks(tasks) {
    localStorage.setItem('planner-tasks', JSON.stringify(tasks));
  }

  function createTask(id, title, dueDate, priority) {
    return {
      id: Date.now() + Math.floor(Math.random() * 1000),
      title: title.trim(),
      dueDate: dueDate || null,
      priority: priority || 'medium',
      completed: false,
      createdAt: Date.now()
    };
  }

  function formatDueDate(dateStr) {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
  }

  function getPriorityClass(priority) {
    return `priority-${priority}`;
  }

  function getPriorityLabel(priority) {
    const labels = {
      'low': 'Низкий',
      'medium': 'Средний',
      'high': 'Высокий'
    };
    return labels[priority] || labels['medium'];
  }

  function updateStats() {
    const tasks = getTasks();
    totalTasksEl.textContent = tasks.length;
    activeTasksEl.textContent = tasks.filter(t => !t.completed).length;
    completedTasksEl.textContent = tasks.filter(t => t.completed).length;
  }

  function filterTasks(tasks) {
    const searchTerm = taskSearch.value.trim().toLowerCase();
    const filterValue = taskFilter.value;

    return tasks.filter(task => {
      // Search filter
      const matchesSearch = task.title.toLowerCase().includes(searchTerm);
      if (filterValue === 'active') {
        return matchesSearch && !task.completed;
      }
      if (filterValue === 'completed') {
        return matchesSearch && task.completed;
      }
      return matchesSearch;
    });
  }

  function sortTasks(tasks) {
    const sortValue = taskSort.value;
    const sorted = [...tasks];

    if (sortValue === 'newest') {
      return sorted.sort((a, b) => b.createdAt - a.createdAt);
    }
    if (sortValue === 'oldest') {
      return sorted.sort((a, b) => a.createdAt - b.createdAt);
    }
    if (sortValue === 'dueDate') {
      return sorted.sort((a, b) => {
        const aDate = new Date(a.dueDate || 0);
        const bDate = new Date(b.dueDate || 0);
        return aDate - bDate;
      });
    }
    return sorted;
  }

  function renderTasks(filteredSortedTasks) {
    if (filteredSortedTasks.length === 0) {
      emptyState.style.display = 'block';
      tasksList.innerHTML = '<div class="empty-state" id="emptyState"><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 8.25c0-2.485-2.065-4.5-4.5-4.5S6.75 5.765 6.75 8.25S8.765 11 11 11c1.98 0 3.75-1.09 5.12-2.66L21 3.5l-1.63 1.63zM3 18.75c0 2.485 2.065 4.5 4.5 4.5s4.5-2.015 4.5-4.5S6.485 12 3 12S1.5 9.505 1.5 7 3 4.515 3 7zM8.25 21c0-2.485 2.065-4.5 4.5-4.5s4.5-2.015 4.5-4.5S13.515 15 11 15 6.5 17.015 6.5 19.5 8.565 21 8.25 21z"></path></svg><h3>Нет задач</h3><p>Нажмите кнопку «Добавить задачу» выше, чтобы начать</p></div>';
      updateStats();
      return;
    }

    emptyState.style.display = 'none';
    tasksList.innerHTML = filteredSortedTasks.map(task => `
      <div class="task-item${task.completed ? ' completed' : ''}" data-id="${task.id}">
        <div class="task-content">
          <div class="task-title">${escapeHtml(task.title)}</div>
          ${task.dueDate ? `<div class="task-meta">${formatDueDate(task.dueDate)}</div>` : ''}
          <div class="task-priority ${getPriorityClass(task.priority)}">${getPriorityLabel(task.priority)}</div>
        </div>
        <button class="task-delete" aria-label="Удалить задачу" title="Удалить задачу">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 6h18M8 6v4m8-4v4M19 6l-1 14H6L5 6m5 4v6m4-6v6"></path>
          </svg>
        </button>
      </div>
    `).join('');

    updateStats();
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function deleteTask(id) {
    const tasks = getTasks().filter(t => t.id !== id);
    saveTasks(tasks);
    renderAndUpdate();
  }

  function toggleComplete(id) {
    const tasks = getTasks();
    const task = tasks.find(t => t.id === id);
    if (task) {
      task.completed = !task.completed;
      saveTasks(tasks);
      renderAndUpdate();
    }
  }

  function renderAndUpdate() {
    const tasks = getTasks();
    const filtered = filterTasks(tasks);
    const sorted = sortTasks(filtered);
    renderTasks(sorted);
  }

  taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = taskTitleInput.value.trim();
    const dueDate = taskDueDateInput.value || null;
    const priority = taskPriorityInput.value;

    if (!title) return;

    const tasks = getTasks();
    tasks.push(createTask(Date.now(), title, dueDate, priority));
    saveTasks(tasks);
    taskTitleInput.value = '';
    taskDueDateInput.value = '';
    taskPriorityInput.value = 'medium';
    renderAndUpdate();
  });

  taskSearch.addEventListener('input', renderAndUpdate);
  taskFilter.addEventListener('change', renderAndUpdate);
  taskSort.addEventListener('change', renderAndUpdate);

  tasksList.addEventListener('click', (e) => {
    const deleteBtn = e.target.closest('.task-delete');
    if (deleteBtn) {
      const taskItem = deleteBtn.closest('.task-item');
      const id = parseInt(taskItem.dataset.id);
      deleteTask(id);
      return;
    }

    const taskItem = e.target.closest('.task-item');
    if (taskItem) {
      const id = parseInt(taskItem.dataset.id);
      toggleComplete(id);
    }
  });

  // Keyboard shortcut: Enter to add task
  taskTitleInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      taskForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    }
  });

  // Initialize render
  renderAndUpdate();
})();