// StudentHub: login token aur server requests ka helper

// Live Server (port 5500) se chalne par backend localhost:3000 pe hai.
// Server se hi page khulne par (ya online deploy par) same address use hota hai.
const API_BASE =
  window.location.port === "3000" || window.location.protocol === "https:"
    ? ""
    : "http://localhost:3000";

const TOKEN_KEY = "studenthub_token";
const USER_KEY = "studenthub_user";

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function getUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch (e) {
    return null;
  }
}

function saveSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

function logout() {
  clearSession();
  window.location.href = "login.html";
}

async function apiRequest(path, method, body) {
  const headers = {};
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  const token = getToken();
  if (token) {
    headers["Authorization"] = "Bearer " + token;
  }

  let response;
  try {
    response = await fetch(API_BASE + path, {
      method: method,
      headers: headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    throw new Error("Cannot reach the server. Check your internet and try again.");
  }

  let data = null;
  try {
    data = await response.json();
  } catch (e) {
    data = null;
  }

  const isAuthCall = path.startsWith("/api/auth/login") || path.startsWith("/api/auth/register");
  if (response.status === 401 && !isAuthCall) {
    clearSession();
    window.location.href = "login.html";
    throw new Error("Please log in again.");
  }

  if (!response.ok) {
    throw new Error((data && data.error) || "Something went wrong");
  }
  return data;
}

const api = {
  get: (path) => apiRequest(path, "GET"),
  post: (path, body) => apiRequest(path, "POST", body),
  patch: (path, body) => apiRequest(path, "PATCH", body),
  put: (path, body) => apiRequest(path, "PUT", body),
  delete: (path) => apiRequest(path, "DELETE"),
};

// Login page ke alawa har page pe login zaroori hai
const onLoginPage = window.location.pathname.endsWith("login.html");
if (!onLoginPage && !getToken()) {
  window.location.href = "login.html";
}

// Sidebar ke neeche user ka naam aur Logout button
document.addEventListener("DOMContentLoaded", function () {
  const sidebar = document.querySelector(".sidebar");
  const user = getUser();
  if (!sidebar || !user) {
    return;
  }

  const box = document.createElement("div");
  box.style.marginTop = "24px";
  box.style.padding = "12px";
  box.style.borderTop = "1px solid rgba(255, 255, 255, 0.2)";
  box.style.color = "#e2e8f0";
  box.style.fontSize = "14px";

  const name = document.createElement("p");
  name.textContent = user.name;
  name.style.margin = "0 0 10px";

  const button = document.createElement("button");
  button.textContent = "Logout";
  button.style.cursor = "pointer";
  button.style.padding = "8px 14px";
  button.style.border = "none";
  button.style.borderRadius = "8px";
  button.style.background = "#2563eb";
  button.style.color = "#ffffff";
  button.addEventListener("click", logout);

  box.appendChild(name);
  box.appendChild(button);
  sidebar.appendChild(box);
});