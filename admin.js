
(() => {
  "use strict";

  const DB_KEY = "yn_studio_v2";
  const ADMIN_SESSION = "yn_admin_session_v1";

  const $ = s => document.querySelector(s);

  // رمز محلي للتجربة فقط. غيّره قبل الاستخدام المحلي.
  const DEMO_ADMIN_CODE = "CHANGE-THIS-LOCAL-CODE";

  function dbRead() {
    try {
      return JSON.parse(localStorage.getItem(DB_KEY)) || {
        users: [],
        projects: {}
      };
    } catch {
      return { users: [], projects: {} };
    }
  }

  if ($("#adminLogin")) {
    $("#adminLogin").addEventListener("submit", e => {
      e.preventDefault();

      if ($("#adminCode").value === DEMO_ADMIN_CODE) {
        sessionStorage.setItem(ADMIN_SESSION, "yes");
        location.href = "admin.html";
      } else {
        $("#loginError").textContent = "رمز الإدارة غير صحيح";
      }
    });
  }

  if ($("#usersTable")) {
    if (sessionStorage.getItem(ADMIN_SESSION) !== "yes") {
      location.replace("admin-login.html");
      return;
    }

    const db = dbRead();
    const users = db.users || [];
    const projects = db.projects || {};

    $("#userCount").textContent = users.length;

    $("#projectCount").textContent =
      Object.values(projects).reduce(
        (n, p) => n + (p?.length || 0), 0
      );

    const dates = Object.values(projects)
      .flat()
      .map(p => p.updated || 0);

    $("#lastUpdate").textContent = dates.length
      ? new Date(Math.max(...dates)).toLocaleDateString("ar")
      : "—";

    const body = $("#usersTable");

    if (!users.length) {
      body.innerHTML = '<tr><td colspan="3">لا يوجد مستخدمون بعد.</td></tr>';
    } else {
      users.forEach(u => {
        const tr = document.createElement("tr");
        const name = document.createElement("td");
        const count = document.createElement("td");
        const status = document.createElement("td");

        name.textContent = u.username;
        count.textContent = (projects[u.username] || []).length;
        status.textContent = "محلي";

        tr.append(name, count, status);
        body.append(tr);
      });
    }

    $("#exportUsers").addEventListener("click", () => {
      const rows = [
        ["username", "projects"],
        ...users.map(u => [
          u.username,
          (projects[u.username] || []).length
        ])
      ];

      const csv = rows.map(r =>
        r.map(v => '"' + String(v).replaceAll('"', '""') + '"').join(",")
      ).join("\n");

      const a = document.createElement("a");

      a.href = URL.createObjectURL(
        new Blob(["\uFEFF" + csv], {
          type: "text/csv;charset=utf-8"
        })
      );

      a.download = "yamen-users.csv";
      a.click();

      URL.revokeObjectURL(a.href);
    });

    $("#adminLogout").addEventListener("click", () => {
      sessionStorage.removeItem(ADMIN_SESSION);
      location.href = "admin-login.html";
    });
  }
})();
