// DOM references
const addForm = document.getElementById("add-form");
const itemInput = document.getElementById("item-input");
const resetButton = document.getElementById("reset");
const listEl = document.getElementById("list");

// Application state (Single Source of Truth)
let state = {
    itemsById: {},
    order: []
};

// DEV mode
const DEV_MODE = true;

const DEV_ITEMS = [
  { id: "dev-1", text: "T-Shirt", done: false },
  { id: "dev-2", text: "Ladegerät", done: true }
];

if (DEV_MODE && state.length === 0) {
  state = DEV_ITEMS;
  render();
}

function loadInitialState() {
  const saved = localStorage.getItem("packlist");

  if (saved) {
    const parsed = JSON.parse(saved);
    state.itemsById = parsed.itemsById;
    state.order = parsed.order;
    return;
  }

  if (DEV_MODE) {
    DEV_ITEMS.forEach(item => {
      state.itemsById[item.id] = {
        text: item.text,
        done: item.done
      };
      state.order.push(item.id);
    });
  }
}

console.log("DEV_MODE:", DEV_MODE);
console.log("STATE beim Laden:", state);

function generateId() {
    return Date.now().toString();
}

// Wire events (only logs for now)
function wireGlobalEvents() {
    // Form submit (Add)
    addForm.addEventListener("submit", (event) => {
    event.preventDefault(); // stop page reload

    const text = itemInput.value; // read input
    addItem(text);

    itemInput.value = ""; // optional: clear input
    itemInput.focus();    // optional: keep typing flow
    });

    // Reset button
    resetButton.addEventListener("click", () => {
        resetAll();
    });
}

// neues Item hinzufügen
function addItem(text) {
    const trimmed = text.trim();
    if (trimmed === "") return;

    const id = generateId();

    state.itemsById[id] = {
        text: trimmed,
        done: false,
    };
    state.order.push(id);

    console.log(state)

    render();
}

// Checkbox (toggle) um als erledigt zu markieren
function toggleDone(id) {
    const item = state.itemsById[id];
    if (!item) return;

    item.done = !item.done;
    render();
}

// Item Löschen
function deleteItem(id) {
  if (!state.itemsById[id]) return;

  delete state.itemsById[id];
  state.order = state.order.filter((x) => x !== id);

  render();
}

// Reset button
function resetAll() {
  for (const id of state.order) {
    const item = state.itemsById[id];
    if (!item) continue;
    item.done = false;
  }
  render();
}

// UI render
function render() {
    // 1) List container leeren
    listEl.innerHTML = "";

    // 2) Items in order rendern
    for (const id of state.order) {
        const item = state.itemsById[id];
        if (!item) continue;
    
        const li = document.createElement("li");
    
        // Checkbox
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = item.done;

        checkbox.addEventListener("change", () => {
            toggleDone(id);
        });
        
        // Text
        const span = document.createElement("span");
        span.textContent = item.text;

        if (item.done) {
            span.style.textDecoration = "line-through";
        }

        // Delete button
        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.textContent = "Delete";

        delBtn.addEventListener("click", () => {
            deleteItem(id);
        });

        // Edit button (toggles between "Edit" and "Bestätigen")
        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.textContent = "Edit";

        let isEditing = false;
        let editInput = null;
        let ignoreBlur = false;

        function commitEdit() {
            const trimmed = editInput.value.trim();
            if (trimmed !== "") {
                item.text = trimmed;
            }
            render(); // re-build UI (resets button back to "Edit")
        }

        function cancelEdit() {
            render();
        }

        editBtn.addEventListener("mousedown", (event) => {
            event.preventDefault();

            if (!isEditing) {
                isEditing = true;
                editBtn.textContent = "Bestätigen";

                editInput = document.createElement("input");
                editInput.type = "text";
                editInput.value = item.text;

                li.replaceChild(editInput, span);
                editInput.focus();

                editInput.addEventListener("keydown", (event) => {
                if (event.key === "Enter") {
                    ignoreBlur = true;
                    commitEdit();
                } else if (event.key === "Escape") {
                    ignoreBlur = true;
                    cancelEdit();
                }
                });

                editInput.addEventListener("blur", () => {
                if (ignoreBlur) return;
                commitEdit();
                });

                return;
            }

            // already editing -> confirm by button
            ignoreBlur = true;
            commitEdit();
            });

        // Assemble
        li.appendChild(checkbox);
        li.appendChild(span);
        li.appendChild(editBtn);
        li.appendChild(delBtn);

        listEl.appendChild(li);
    }

    resetButton.disabled = state.order.every(id => !state.itemsById[id]?.done);
}

// App entry
function initApp() {
  console.log("init");
  loadInitialState();
  render();
  wireGlobalEvents();
}

initApp();