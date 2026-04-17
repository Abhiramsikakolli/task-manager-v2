const BASE_TASKS = "/tasks";
const BASE_AUTH = "/auth";

const getToken = () => localStorage.getItem("token");

async function handleResponse(res) {
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Something went wrong");
  return json;
}

function authHeaders() {
  return { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` };
}

export const authApi = {
  signup: (name, email, password) =>
    fetch(`${BASE_AUTH}/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    }).then(handleResponse),

  login: (email, password) =>
    fetch(`${BASE_AUTH}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    }).then(handleResponse),
};

export const api = {
  fetchTasks: (filter = "all") => {
    const url = filter !== "all" ? `${BASE_TASKS}?filter=${filter}` : BASE_TASKS;
    return fetch(url, { headers: authHeaders() }).then(handleResponse);
  },
  createTask: (title, notes = "") =>
    fetch(BASE_TASKS, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ title, notes }),
    }).then(handleResponse),
  updateTask: (id, patch) =>
    fetch(`${BASE_TASKS}/${id}`, {
      method: "PATCH",
      headers: authHeaders(),
      body: JSON.stringify(patch),
    }).then(handleResponse),
  deleteTask: (id) =>
    fetch(`${BASE_TASKS}/${id}`, { method: "DELETE", headers: authHeaders() }).then(handleResponse),
};
