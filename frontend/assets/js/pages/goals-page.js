const GoalsPage = {
    skills: [],
    assignments: [],

    init: function () {
        $("#goal-form-container").off("submit", "#goal-form").on("submit", "#goal-form", GoalsPage.save);
        GoalsPage.load();
    },

    load: function (successMessage) {
        $("#goals-status").text("Loading goals...");
        RestClient.get("skills", function (skills) {
            GoalsPage.skills = skills;
            RestClient.get("user-skills", function (assignments) {
                const user = Auth.getUser();
                GoalsPage.assignments = assignments.filter(function (assignment) {
                    return user && Number(assignment.user_id) === Number(user.id);
                });
                GoalsPage.render();
                $("#goals-status").text(successMessage || "");
            }, GoalsPage.showError);
        }, GoalsPage.showError);
    },

    isComplete: function (assignment) {
        return Number(assignment.is_completed) === 1 || Number(assignment.progress_percent) >= 100;
    },

    render: function () {
        const skillsById = new Map(GoalsPage.skills.map(function (skill) {
            return [Number(skill.id), skill];
        }));
        const assignedIds = new Set(GoalsPage.assignments.map(function (assignment) {
            return Number(assignment.skill_id);
        }));
        const list = $("#goals-list").empty();

        if (!GoalsPage.assignments.length) list.text("No skill goals yet. Choose a skill below to get started.");

        GoalsPage.assignments.forEach(function (assignment) {
            const skill = skillsById.get(Number(assignment.skill_id));
            const progress = Math.max(0, Math.min(100, Number(assignment.progress_percent) || 0));
            const complete = GoalsPage.isComplete(assignment);
            const column = document.createElement("div");
            column.className = "col-12 col-lg-6";
            const card = document.createElement("div");
            card.className = "card border-0 rounded-4 shadow-sm h-100";
            const body = document.createElement("div");
            body.className = "card-body p-4";
            const badge = document.createElement("span");
            badge.className = "badge mb-3 " + (complete ? "text-bg-success" : "text-bg-primary");
            badge.textContent = complete ? "Completed" : "In progress";
            const title = document.createElement("h5");
            title.className = "fw-bold";
            title.textContent = skill ? skill.name : "Unknown skill";
            const description = document.createElement("p");
            description.className = "text-secondary";
            description.textContent = skill && skill.description ? skill.description : "No description available.";
            const row = document.createElement("div");
            row.className = "d-flex justify-content-between small mb-2";
            const progressLabel = document.createElement("span");
            progressLabel.textContent = "Progress";
            const value = document.createElement("span");
            value.textContent = progress + "%";
            row.append(progressLabel, value);
            body.append(badge, title, description, row);
            body.insertAdjacentHTML("beforeend", Utils.progressBar(progress, complete ? "bg-success" : "bg-primary", title.textContent + " progress"));
            card.append(body);
            column.append(card);
            list.append(column);
        });

        GoalsPage.renderForm(GoalsPage.skills.filter(function (skill) {
            return !assignedIds.has(Number(skill.id));
        }));
    },

    renderForm: function (availableSkills) {
        const container = $("#goal-form-container").empty();
        if (!GoalsPage.skills.length) {
            container.text("No skills are available yet.");
            return;
        }
        if (!availableSkills.length) {
            container.text("All available skills have been added.");
            return;
        }

        const form = $("<form id='goal-form' class='mb-4'></form>");
        const label = $("<label class='form-label' for='goal-skill-select'></label>").text("Choose a skill goal");
        const controls = $("<div class='d-flex gap-2'></div>");
        const select = $("<select id='goal-skill-select' class='form-select' required><option value=''>Select a skill</option></select>");
        availableSkills.forEach(function (skill) {
            select.append(new Option(skill.name, skill.id));
        });
        const button = $("<button type='submit' class='btn btn-primary text-nowrap'></button>").text("Add goal");
        controls.append(select, button);
        form.append(label, controls);
        container.append(form);
    },

    save: function (event) {
        event.preventDefault();
        const skillId = $("#goal-skill-select").val();
        if (!skillId) return;

        $("#goal-form button[type='submit']").prop("disabled", true);
        $("#goals-status").text("Adding skill goal...");
        RestClient.post("user-skills/me/" + encodeURIComponent(skillId), null, function () {
            GoalsPage.load("Skill goal added.");
        }, GoalsPage.showError);
    },

    showError: function (message) {
        $("#goals-status").text(message);
        $("#goal-form button[type='submit']").prop("disabled", false);
    }
};