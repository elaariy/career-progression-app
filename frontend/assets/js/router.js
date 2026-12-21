const Router = {
    routes: {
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
    },

    options: null,
    renderId: 0,

    init: function (options) {
        Router.options = options;
        $(window).off("hashchange.careerPath").on("hashchange.careerPath", Router.render);
        Router.render();
    },

    render: function () {
        const requestedPage = window.location.hash.slice(1) || "dashboard";
        const currentPage = Router.routes[requestedPage] ? requestedPage : "dashboard";
        const route = Router.routes[currentPage];
        const currentRenderId = ++Router.renderId;
        const isPublicPage = currentPage === "login" || currentPage === "register";

        if (!isPublicPage && !Auth.getUser()) {
            if (currentPage !== "login") window.location.hash = "#login";
            else Router.loadView(currentPage, route, currentRenderId, null);
            return;
        }

        if (route.adminOnly) {
            RestClient.get("auth/me", function (user) {
                if (currentRenderId !== Router.renderId) return;
                const allowedRoles = [Constants.ADMIN_ROLE, Constants.CTO_ROLE, Constants.TECHLEAD_ROLE];
                if (!allowedRoles.includes(user.role)) {
                    window.location.hash = "#dashboard";
                    return;
                }
                Router.loadView(currentPage, route, currentRenderId, user);
            });
            return;
        }

        Router.loadView(currentPage, route, currentRenderId, null);
    },

    loadView: function (page, route, renderId, user) {
        const app = $(Router.options.app);
        const isAuthPage = page === "login" || page === "register";
        const isAdminPage = route.adminOnly === true;

        document.body.classList.toggle("auth-page", isAuthPage);
        $("#workspace-nav").toggleClass("d-none", isAdminPage);
        $("#admin-nav").toggleClass("d-none", !isAdminPage);
        $("#sidebar-section-label").text(isAdminPage ? "ADMINISTRATION" : "WORKSPACE");
        $(Router.options.pageTitle).text(route.title);
        Router.options.navLinks.forEach(function (link) {
            link.classList.toggle("active", link.dataset.page === page);
        });

        $.get("views/" + route.view).done(function (view) {
            if (renderId !== Router.renderId) return;
            app.html(view);
            Utils.clearNotification();
            const pageObject = Router.options.pages[page];
            if (pageObject && pageObject.init) pageObject.init(page, user);
        }).fail(function () {
            if (renderId !== Router.renderId) return;
            app.html('<div class="alert alert-danger" role="alert">This page could not be loaded. Please try again.</div>');
        });
    }
};