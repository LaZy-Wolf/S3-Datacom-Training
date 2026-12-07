interface Task {
    text: string;
    done: boolean;
}

const form = document.getElementById('todo-form');
const input = document.getElementById('task-input');
const list = document.getElementById('todo-list');

if (!(form instanceof HTMLFormElement)
        || !(input instanceof HTMLInputElement)
        || !(list instanceof HTMLUListElement)) {
    throw new Error('The todo form is missing.');
}

const storageKey = 'todo-tasks';

function isTask(value: unknown): value is Task {
    return typeof value === 'object' && value !== null
        && 'text' in value && typeof value.text === 'string'
        && 'done' in value && typeof value.done === 'boolean';
}

function loadTasks(): Task[] {
    const saved = localStorage.getItem(storageKey);

    try {
        const value: unknown = JSON.parse(saved ?? '[]');
        return Array.isArray(value) ? value.filter(isTask) : [];
    } catch {
        return [];
    }
}

const tasks = loadTasks();

function saveTasks(): void {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
}

const showTasks = (): void => {
    list.textContent = '';

    tasks.forEach(function (task, index) {
        const item = document.createElement('li');
        const label = document.createElement('label');
        const checkbox = document.createElement('input');
        const text = document.createElement('span');
        const deleteButton = document.createElement('button');

        checkbox.type = 'checkbox';
        checkbox.checked = task.done;
        text.textContent = task.text;
        deleteButton.textContent = 'Delete';
        deleteButton.type = 'button';
        deleteButton.setAttribute('aria-label', 'Delete ' + task.text);

        checkbox.addEventListener('change', function () {
            task.done = checkbox.checked;
            saveTasks();
        });

        deleteButton.addEventListener('click', function () {
            tasks.splice(index, 1);
            saveTasks();
            showTasks();
        });

        label.append(checkbox, text);
        item.append(label, deleteButton);
        list.append(item);
    });
};

form.addEventListener('submit', function (event) {
    event.preventDefault();

    const text = input.value.trim();
    if (text === '') {
        return;
    }

    tasks.push({ text, done: false });
    saveTasks();
    showTasks();
    input.value = '';
    input.focus();
});

showTasks();
