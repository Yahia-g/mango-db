const $ = (selector) => document.querySelector(selector);

const list = $("#list");
const statusLine = $("#status");
const courseDialog = $("#course-dialog");
const courseForm = $("#course-form");
const deleteDialog = $("#delete-dialog");
const deleteForm = $("#delete-form");

let courses = [];
let editing = null; // course being edited, or null when adding
let deleting = null;

async function api(path = "", method = "GET", body) {
  let res;
  try {
    res = await fetch("/courses" + path, {
      method,
      headers: body && { "Content-Type": "application/json" },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error("Can't reach the server. Check that it is running.");
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.message || "The server couldn't complete the request. Check its database connection.");
  }
  return data;
}

// The API identifies courses by title.
const pathFor = (course) => "/" + encodeURIComponent(course.title);

// Build elements with textContent so course data is never treated as HTML.
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function formatPrice(price) {
  if (price == null) return "No price";
  if (price === 0) return "Free";
  return price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function courseItem(course) {
  const item = el("li");

  const info = el("div", "info");
  info.append(el("h2", "", course.title || "Untitled"));
  const meta = [course.instructor, course.category, `${course.enrolledStudents ?? 0} enrolled`];
  info.append(el("p", "meta", meta.filter(Boolean).join(", ")));
  if (course.description) info.append(el("p", "", course.description));

  const side = el("div", "side");
  side.append(el("span", "price", formatPrice(course.price)));
  if (course.title) {
    const actions = el("div", "actions");
    const edit = el("button", "", "Edit");
    edit.setAttribute("aria-label", `Edit ${course.title}`);
    edit.onclick = () => openForm(course);
    const remove = el("button", "", "Delete");
    remove.setAttribute("aria-label", `Delete ${course.title}`);
    remove.onclick = () => openDelete(course);
    actions.append(edit, remove);
    side.append(actions);
  }

  item.append(info, side);
  return item;
}

function render() {
  const query = $("#search").value.trim().toLowerCase();
  const shown = courses.filter((c) =>
    [c.title, c.instructor, c.category].some((v) => (v || "").toLowerCase().includes(query))
  );
  list.replaceChildren(...shown.map(courseItem));

  statusLine.className = "";
  if (!courses.length) statusLine.textContent = "No courses yet. Add the first one.";
  else if (!shown.length) statusLine.textContent = "No courses match your search.";
  else statusLine.textContent = `${shown.length} ${shown.length === 1 ? "course" : "courses"}`;
}

async function load() {
  if (!courses.length) statusLine.textContent = "Loading courses…";
  try {
    courses = await api();
    render();
  } catch (error) {
    statusLine.className = "error";
    statusLine.textContent = error.message;
  }
}

function openForm(course) {
  editing = course;
  courseForm.reset();
  $("#form-error").textContent = "";
  $("#form-heading").textContent = course ? "Edit course" : "Add course";
  if (course) {
    for (const input of courseForm.querySelectorAll("[name]")) input.value = course[input.name] ?? "";
  }
  courseDialog.showModal();
}

function openDelete(course) {
  deleting = course;
  $("#delete-error").textContent = "";
  $("#delete-heading").textContent = `Delete "${course.title}"?`;
  deleteDialog.showModal();
}

// Run a form's request, then close its dialog and refresh, or show the error in it.
async function submit(form, errorLine, request) {
  const button = form.querySelector("button:not([type=button])");
  button.disabled = true;
  errorLine.textContent = "";
  try {
    await request();
    form.closest("dialog").close();
    await load();
  } catch (error) {
    errorLine.textContent = error.message;
  } finally {
    button.disabled = false;
  }
}

courseForm.onsubmit = (event) => {
  event.preventDefault();
  const course = Object.fromEntries(new FormData(courseForm));
  course.title = course.title.trim();
  course.price = course.price === "" ? null : Number(course.price);
  course.enrolledStudents = Number(course.enrolledStudents);

  submit(courseForm, $("#form-error"), async () => {
    if (!course.title) throw new Error("Enter a title.");
    // Duplicate titles would make edits and deletes hit the wrong course.
    if (courses.some((c) => c.title === course.title && c._id !== editing?._id)) {
      throw new Error("A course with this title already exists. Choose another title.");
    }
    if (editing) await api(pathFor(editing), "PUT", course);
    else await api("", "POST", course);
  });
};

deleteForm.onsubmit = (event) => {
  event.preventDefault();
  submit(deleteForm, $("#delete-error"), () => api(pathFor(deleting), "DELETE"));
};

for (const button of document.querySelectorAll("[data-close]")) {
  button.onclick = () => button.closest("dialog").close();
}
$("#add").onclick = () => openForm(null);
$("#search").oninput = render;

load();
