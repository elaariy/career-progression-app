const SkillsPage = {
    catalog: [],
    assignments: [],

    init: function () {
        $("#add-skill-form").off("submit").on("submit", function (event) {
            event.preventDefault();
            const skillId = $("#skill-select").val();
            if (skillId) SkillsPage.save(skillId);
        });

        SkillsPage.load();
    },

    load: function () {
        $("#skills-message").text("Loading skills...");
        RestClient.get("skills", function (catalog) {
            SkillsPage.catalog = catalog;
            RestClient.get("user-skills", function (assignments) {
                const user = Auth.getUser();
                SkillsPage.assignments = assignments.filter(function (assignment) {
                    return user && Number(assignment.user_id) === Number(user.id);
                });
                SkillsPage.render(SkillsPage.assignments);
            }, SkillsPage.showError);
        }, SkillsPage.showError);
    },

    render: function (assignments) {
        const assignedIds = new Set(assignments.map(function (assignment) {
            return Number(assignment.skill_id);
        }));
        const available = SkillsPage.catalog.filter(function (skill) {
            return !assignedIds.has(Number(skill.id));
        });
        const select = $("#skill-select").empty();
        select.append(new Option(available.length ? "Select a skill" : "No skills available to add", ""));

        available.forEach(function (skill) {
            select.append(new Option(skill.name, skill.id));
        });

        const button = $("#add-skill-form button[type='submit']");
        select.prop("disabled", available.length === 0);
        button.prop("disabled", available.length === 0);

        const names = new Map(SkillsPage.catalog.map(function (skill) {
            return [Number(skill.id), skill.name];
        }));
        const list = $("#skills-list").empty();

        if (assignments.length === 0) {
            list.text("You have no skills yet.");
        }

        assignments.forEach(function (assignment) {
            const progress = Number(assignment.progress_percent) || 0;
            const column = document.createElement("div");
            column.className = "col-12 col-md-6";
            column.innerHTML = `<div class="card border-0 rounded-4 shadow-sm h-100">
                <div class="card-body p-4">
                    <div class="d-flex justify-content-between mb-3">
                        <h5 class="fw-bold mb-0"></h5><span class="text-secondary">${progress}%</span>
                    </div>
                    ${Utils.progressBar(progress, "progress-purple", "Skill progress")}
                </div>
            </div>`;
            column.querySelector("h5").textContent = names.get(Number(assignment.skill_id)) || "Unknown skill";
            list.append(column);
        });

        $("#skills-message").text("");
    },

    save: function (skillId) {
        const button = $("#add-skill-form button[type='submit']").prop("disabled", true);
        $("#skills-message").text("Adding skill...");

        RestClient.post("user-skills/me/" + encodeURIComponent(skillId), null, function () {
            $("#skills-message").text("Skill added.");
            SkillsPage.load();
        }, function (message) {
            SkillsPage.showError(message);
        });

        button.prop("disabled", true);
    },

    showError: function (message) {
        $("#skills-message").text(message);
        $("#skill-select").prop("disabled", false);
        $("#add-skill-form button[type='submit']").prop("disabled", false);
    }
};