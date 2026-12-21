const DashboardPage = {
    init: function () {
        DashboardPage.load();
    },

    load: function () {
        $("#dashboard-status").text("Loading dashboard...");
        CareerPathPage.loadData(function (data) {
            RestClient.get("resources", function (resources) {
                DashboardPage.render(data, resources);
            }, function (message) {
                DashboardPage.render(data, null);
                $("#dashboard-status").text(message);
            });
        }, function (message) {
            $("#dashboard-status").text(message);
        });
    },

    render: function (data, resources) {
        const levels = CareerPathPage.getLevels(data);
        const currentId = Number(data.user.current_level_position_id);
        const current = levels.find(function (item) { return item.id === currentId; });
        const assignments = data.userSkills;
        const skillNames = new Map(data.skills.map(function (skill) {
            return [Number(skill.id), skill.name];
        }));
        const activeGoals = assignments.filter(function (assignment) {
            return Number(assignment.is_completed) !== 1 && Number(assignment.progress_percent) < 100;
        });

        $("#dashboard-current-position").text(current ? current.position.name : "No current position assigned");
        $("#dashboard-current-level").text(current ? current.level.level_code : "No current level");
        $("#dashboard-projects-status").text("Project assignments are not available through an employee-specific API endpoint.");
        $("#dashboard-active-goals-count").text(activeGoals.length);
        $("#dashboard-skills-count").text(assignments.length);
        $("#dashboard-resources-count").text(resources ? resources.length : "Unavailable");
        CareerPathPage.renderLevels(levels, assignments, "#dashboard-career-levels", false, currentId);

        const goals = $("#dashboard-goals-progress").empty();
        if (!assignments.length) goals.text("No assigned skills yet.");
        assignments.slice(0, 3).forEach(function (assignment) {
            const progress = Math.max(0, Math.min(100, Number(assignment.progress_percent) || 0));
            const group = document.createElement("div");
            group.className = "mb-4";
            const heading = document.createElement("div");
            heading.className = "d-flex justify-content-between mb-2";
            const name = document.createElement("span");
            name.className = "fw-semibold";
            name.textContent = skillNames.get(Number(assignment.skill_id)) || "Assigned skill";
            const percent = document.createElement("span");
            percent.className = "badge bg-primary-subtle text-primary";
            percent.textContent = progress + "%";
            heading.append(name, percent);
            group.append(heading);
            group.append($(Utils.progressBar(progress, "bg-primary", "Skill progress"))[0]);
            goals.append(group);
        });
        $("#dashboard-status").text("");
    }
};