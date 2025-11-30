/* To-Do List with localStorage, edit, delete, filter */
const input = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const list = document.getElementById('taskList');
const filters = document.querySelectorAll('.filter');
const clearCompletedBtn = document.getElementById('clearCompleted');
const itemsLeft = document.getElementById('itemsLeft');

let todos = JSON.parse(localStorage.getItem('todos_v1')) || [];

/* Render tasks based on filter */
function render(filter='all'){
  list.innerHTML = '';
  const filtered = todos.filter(t => {
    if(filter === 'all') return true;
    if(filter === 'active') return !t.done;
    return t.done;
  });

  filtered.forEach(task => {
    const li = document.createElement('li');
    li.className = 'task-item' + (task.done ? ' completed' : '');
    li.dataset.id = task.id;

    const left = document.createElement('div'); left.className = 'task-left';
    const cb = document.createElement('div'); cb.className = 'checkbox' + (task.done ? ' checked':'');
    cb.setAttribute('role','button'); cb.setAttribute('aria-pressed', task.done);
    cb.addEventListener('click', () => toggleDone(task.id));

    const span = document.createElement('div'); span.className = 'task-text';
    span.textContent = task.text;
    span.title = "Double-click to edit";
    span.addEventListener('dblclick', () => startEdit(task.id));

    left.appendChild(cb); left.appendChild(span);

    const actions = document.createElement('div'); actions.className = 'actions';
    const editBtn = document.createElement('button'); editBtn.className='icon-btn'; editBtn.innerText='Edit';
    editBtn.addEventListener('click', () => startEdit(task.id));
    const delBtn = document.createElement('button'); delBtn.className='icon-btn'; delBtn.innerText='Delete';
    delBtn.addEventListener('click', () => deleteTask(task.id));

    actions.appendChild(editBtn); actions.appendChild(delBtn);

    li.appendChild(left); li.appendChild(actions);
    list.appendChild(li);
  });

  updateFooter();
}

/* Update footer and save */
function updateFooter(){
  const leftCount = todos.filter(t => !t.done).length;
  itemsLeft.textContent = `${leftCount} item${leftCount!==1? 's':''} left`;
  localStorage.setItem('todos_v1', JSON.stringify(todos));
}

/* Add a new task */
function addTask(){
  const text = input.value.trim();
  if(!text) return;
  const task = { id: Date.now().toString(), text, done:false };
  todos.unshift(task);
  input.value = '';
  render(getActiveFilter());
}

/* Toggle done */
function toggleDone(id){
  todos = todos.map(t => t.id===id ? {...t, done: !t.done} : t);
  render(getActiveFilter());
}

/* Delete task */
function deleteTask(id){
  todos = todos.filter(t => t.id!==id);
  render(getActiveFilter());
}

/* Start inline edit */
function startEdit(id){
  const task = todos.find(t => t.id===id);
  if(!task) return;
  const li = document.querySelector(`li[data-id="${id}"]`);
  const span = li.querySelector('.task-text');

  // Replace with input
  const inputEl = document.createElement('input');
  inputEl.type = 'text';
  inputEl.value = task.text;
  inputEl.className = 'edit-input';
  span.replaceWith(inputEl);
  inputEl.focus();
  inputEl.select();

  // Save on Enter, cancel on Escape or blur
  function finish(e){
    const newText = inputEl.value.trim();
    if(newText === ''){
      // if empty, don't save, restore
      render(getActiveFilter());
    } else {
      todos = todos.map(t => t.id===id ? {...t, text: newText} : t);
      render(getActiveFilter());
    }
  }
  inputEl.addEventListener('keydown', (e) => {
    if(e.key === 'Enter') finish();
    if(e.key === 'Escape') render(getActiveFilter());
  });
  inputEl.addEventListener('blur', finish);
}

/* Clear completed tasks */
function clearCompleted(){
  todos = todos.filter(t => !t.done);
  render(getActiveFilter());
}

/* Filters */
filters.forEach(btn => {
  btn.addEventListener('click', (e) => {
    filters.forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    render(btn.dataset.filter);
  });
});
function getActiveFilter(){
  const active = document.querySelector('.filter.active');
  return active ? active.dataset.filter : 'all';
}

/* Events */
addBtn.addEventListener('click', addTask);
input.addEventListener('keydown', (e) => {
  if(e.key === 'Enter') addTask();
});
clearCompletedBtn.addEventListener('click', clearCompleted);

/* Initial render */
render();
