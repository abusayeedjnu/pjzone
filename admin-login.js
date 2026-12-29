"use strict";

const form = document.querySelector("#loginForm");
const password = document.querySelector("#password");
const passwordToggle = document.querySelector("#passwordToggle");
const loginMessage = document.querySelector("#loginMessage");

passwordToggle.addEventListener("click", () => {
  const visible = password.type === "text";
  password.type = visible ? "password" : "text";
  passwordToggle.textContent = visible ? "Show" : "Hide";
  passwordToggle.setAttribute("aria-label", visible ? "Show password" : "Hide password");
  passwordToggle.setAttribute("aria-pressed", String(!visible));
});

document.querySelector("#forgotPassword").addEventListener("click", () => {
  loginMessage.textContent = "Contact the store owner to reset your admin password.";
});

db.auth.getSession().then(({data: {session}}) => {
  if (session) window.location.replace("admin-dashboard.html");
});

form.addEventListener("submit", async event => {
  event.preventDefault();
  const formData = new FormData(form);
  if (!formData.get("email") || !formData.get("password")) {
    loginMessage.textContent = "Enter both email and password.";
    return;
  }

  loginMessage.textContent = "Signing in…";
  const {error} = await db.auth.signInWithPassword({
    email: String(formData.get("email")).trim(),
    password: String(formData.get("password"))
  });
  if (error) {
    loginMessage.textContent = error.message;
    return;
  }

  window.location.replace("admin-dashboard.html");
});
