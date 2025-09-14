const API = "http://localhost:3000";

// REGISTER
const registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const res = await fetch(`${API}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await res.json();
    alert(data.message || "Registered!");
    if (res.ok) window.location.href = "login.html"; // redirect to login
  });
}

// LOGIN
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const res = await fetch(`${API}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    if (res.ok) {
      localStorage.setItem("token", data.token);
      window.location.href = "profile.html"; // redirect to profile
    } else {
      alert(data.message || "Login failed!");
    }
  });
}

// PROFILE
if (window.location.pathname.endsWith("profile.html")) {
  const token = localStorage.getItem("token");
  if (!token) {
    alert("Please log in first!");
    window.location.href = "login.html";
  } else {
    fetch(`${API}/profile`, { headers: { Authorization: "Bearer " + token } })
      .then((res) => res.json())
      .then((user) => {
        document.getElementById("profile").innerText =
          `Name: ${user.name}\nEmail: ${user.email}\nBalance: ${user.balance}`;
      })
      .catch(() => {
        alert("Session expired, please log in again.");
        window.location.href = "login.html";
      });
  }
}

// LOGOUT
function logout() {
  localStorage.removeItem("token");
  window.location.href = "login.html";
}
