import { RestClient } from "./rest-client.js";

const routes = {
    dashboard: { title: "Dashboard", view: "dashboard.html" },
    "career-path": { title: "Career Path", view: "career-path.html" },
    goals: { title: "Career Goals", view: "goals.html" },
    skills: { title: "My Skills", view: "skills.html" },
    resources: { title: "Learning Resources", view: "resources.html" },
    profile: { title: "My Profile", view: "profile.html" },
    login: { title: "Log in", view: "login.html" },
    register: { title: "Create an account", view: "register.html" },
    admin: { title: "Employees", view: "admin-management.html", adminOnly: true },
    "admin-dashboard": { title: "Admin Dashboard", view: "admin-management.html", adminOnly: true },
    "admin-roles": { title: "Roles", view: "admin-management.html", adminOnly: true },
    "admin-career-path": { title: "Career Path & Skills", view: "admin-management.html", adminOnly: true },
    "admin-projects": { title: "Projects", view: "admin-management.html", adminOnly: true },
    "admin-resources": { title: "Learning Resources", view: "admin-management.html", adminOnly: true },
    "admin-progression": { title: "Progression", view: "admin-management.html", adminOnly: true }
};

export function initRouter({ app, pageTitle, navLinks, onPageLoaded }) {
    let renderId = 0;

    async function renderPage() {
        const requestedPage = window.location.hash.slice(1) || "dashboard";
        const currentPage = routes[requestedPage] ? requestedPage : "dashboard";
        const route = routes[currentPage];
        const currentRenderId = ++renderId;

        if (route.adminOnly) {
            try {
                const user = await RestClient.get("auth/me");
                if (currentRenderId !== renderId) return;

                if (!["admin", "cto", "techlead"].includes(user.role)) {
                    window.location.hash = "#dashboard";
                    return;
                }
            } catch (error) {
                if (currentRenderId === renderId) {
                    app.textContent = error.message;
                }
                return;
            }
        }

        const isAuthPage = currentPage === "login" || currentPage === "register";
        document.body.classList.toggle("auth-page", isAuthPage);

        const isAdminPage = route.adminOnly === true;

        document.getElementById("workspace-nav").classList.toggle("d-none", isAdminPage);
        document.getElementById("admin-nav").classList.toggle("d-none", !isAdminPage);
        document.getElementById("sidebar-section-label").textContent =isAdminPage ? "ADMINISTRATION" : "WORKSPACE";

        pageTitle.textContent = route.title;
        navLinks.forEach((link) => {
            link.classList.toggle("active", link.dataset.page === currentPage);
        });

        try {
            const viewUrl = new URL(`../../views/${route.view}`, import.meta.url);
            const response = await fetch(viewUrl);

            if (!response.ok) {
                throw new Error(`Could not load ${route.view}: ${response.status}`);
            }

            const view = await response.text();
            if (currentRenderId !== renderId) return;

            app.innerHTML = view;
            onPageLoaded(currentPage);
        } catch (error) {
            if (currentRenderId !== renderId) return;

            console.error(error);
            app.innerHTML = `
                <div class="alert alert-danger" role="alert">
                    This page could not be loaded. Please try again.
                </div>
            `;
        }
    }

    window.addEventListener("hashchange", renderPage);
    renderPage();
}