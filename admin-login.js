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

  const {data: admin, error: roleError} = await db.rpc("is_admin");
  if (roleError || !admin) {
    await db.auth.signOut();
    loginMessage.textContent = "This account does not have admin access.";
    return;
  }

  sessionStorage.setItem("pj-admin-demo", "active");
  window.location.href = "admin-dashboard.html";
});
