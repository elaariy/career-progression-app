$(document).ready(function () {
    const pages = {
        login: LoginPage,
        register: RegisterPage,
        dashboard: DashboardPage,
        "career-path": CareerPathPage,
        goals: GoalsPage,
        skills: SkillsPage,
        resources: ResourcesPage,
        profile: ProfilePage,
        admin: AdminPage,
        "admin-dashboard": AdminPage,
        "admin-roles": AdminPage,
        "admin-career-path": AdminPage,
        "admin-projects": AdminPage,
        "admin-resources": AdminPage,
        "admin-progression": AdminPage
    };

    $("#logout-button").off("click").on("click", Auth.logout);

    Router.init({
        app: "#app",
        pageTitle: "#page-title",
        navLinks: document.querySelectorAll("[data-page]"),
        pages: pages
    });
});
