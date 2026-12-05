try {
  if (localStorage.getItem("tema") === "dark") {
    document.documentElement.setAttribute("data-bs-theme", "dark");
  }
} catch {}
