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

form.addEventListener("submit", event => {
  event.preventDefault();
  const formData = new FormData(form);
  if (!formData.get("email") || !formData.get("password")) {
    loginMessage.textContent = "Enter both email and password.";
    return;
  }

  // Demo-only session until Supabase Authentication is connected.
  sessionStorage.setItem("pj-admin-demo", "active");
  loginMessage.textContent = "";
  window.location.href = "admin.html";
});
