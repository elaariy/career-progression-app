const CareerPathPage = {
    data: null,

    init: function () {
        $("#career-path-progression-area")
            .off("submit", "#progression-request-form")
            .on("submit", "#progression-request-form", CareerPathPage.saveRequest);
        CareerPathPage.load();
    },

    load: function (successMessage) {
        $("#career-path-status").text("Loading career path...");
        CareerPathPage.loadData(function (data) {
            CareerPathPage.data = data;
            CareerPathPage.render(data);
            $("#career-path-status").text(successMessage || "");
        }, function (message) {
            $("#career-path-status").text(message);
        });
    },

    loadData: function (onSuccess, onError) {
        const requests = [
            ["auth/me", "user"], ["career-types", "careerTypes"], ["levels", "levels"],
            ["positions", "positions"], ["level-positions", "levelPositions"],
            ["level-skills", "levelSkills"], ["skills", "skills"], ["user-skills", "userSkills"]
        ];
        const data = {};

        function loadNext(index) {
            if (index >= requests.length) {
                data.userSkills = data.userSkills.filter(function (assignment) {
                    return Number(assignment.user_id) === Number(data.user.id);
                });
                onSuccess(data);
                return;
            }

            RestClient.get(requests[index][0], function (result) {
                data[requests[index][1]] = result;
                loadNext(index + 1);
            }, onError);
        }

        loadNext(0);
    },

    loadProjects: function (selector) {
        RestClient.get("project-users/me", function (assignments) {
            RestClient.get("projects", function (projects) {
                const assignedProjects = projects.filter(function (project) {
                    return assignments.some(function (assignment) {
                        return Number(assignment.project_id) === Number(project.id);
                    });
                });

                const names = assignedProjects.map(function (project) {
                    return project.name;
                });

                $(selector).text(
                    names.length ? names.join(", ") : "No assigned projects."
                );
            }, function (message) {
                $(selector).text(message);
            });
        }, function (message) {
            $(selector).text(message);
        });
    },

    getCareerTypeId: function (data) {
        if (data.user.career_type_id) return Number(data.user.career_type_id);
        const current = data.levelPositions.find(function (item) {
            return Number(item.id) === Number(data.user.current_level_position_id);
        });
        const position = current && data.positions.find(function (item) {
            return Number(item.id) === Number(current.position_id);
        });
        return position ? Number(position.career_type_id) : null;
    },

    getLevels: function (data) {
        const careerTypeId = CareerPathPage.getCareerTypeId(data);
        if (!careerTypeId) return [];

        const positions = data.positions.filter(function (position) {
            return Number(position.career_type_id) === careerTypeId;
        });
        const positionIds = new Set(positions.map(function (position) { return Number(position.id); }));
        const levels = new Map(data.levels.map(function (level) { return [Number(level.id), level]; }));
        const skills = new Map(data.skills.map(function (skill) { return [Number(skill.id), skill]; }));
        const skillsByLevel = new Map();

        data.levelSkills.forEach(function (relation) {
            const levelId = Number(relation.level_id);
            if (!skillsByLevel.has(levelId)) skillsByLevel.set(levelId, []);
            skillsByLevel.get(levelId).push(relation);
        });

        return data.levelPositions.filter(function (item) {
            return positionIds.has(Number(item.position_id)) && levels.has(Number(item.level_id));
        }).map(function (item) {
            const level = levels.get(Number(item.level_id));
            return {
                id: Number(item.id),
                level: level,
                position: positions.find(function (entry) { return Number(entry.id) === Number(item.position_id); }),
                skills: (skillsByLevel.get(Number(level.id)) || []).map(function (relation) {
                    return skills.get(Number(relation.skill_id));
                }).filter(Boolean)
            };
        }).sort(function (first, second) {
            return String(first.level.level_code).localeCompare(String(second.level.level_code), "en", { numeric: true });
        });
    },

    render: function (data) {
        const levels = CareerPathPage.getLevels(data);
        const currentId = Number(data.user.current_level_position_id);
        const current = levels.find(function (item) { return item.id === currentId; });
        const careerTypeId = CareerPathPage.getCareerTypeId(data);
        const careerType = data.careerTypes.find(function (item) { return Number(item.id) === careerTypeId; });

        $("#career-path-type").text(careerType ? careerType.name : "Career type not assigned");
        $("#career-path-current-position").text(current ? current.position.name : "No current position assigned");
        $("#career-path-current-level").text(current ? current.level.level_code : "No current level");
        CareerPathPage.renderLevels(levels, data.userSkills, "#career-levels", true, currentId);
        CareerPathPage.renderRequestArea(data, levels, currentId);
        CareerPathPage.loadProjects("#career-path-projects-status");
    },

    renderLevels: function (levels, assignments, selector, showSkills, currentLevelPositionId) {
        const container = $(selector).empty();
        const assignmentBySkill = new Map(assignments.map(function (assignment) {
            return [Number(assignment.skill_id), assignment];
        }));

        if (!levels.length) {
            container.text("No career levels are configured for this career type.");
            return;
        }

        levels.forEach(function (item) {
            const isCurrent = item.id === currentLevelPositionId;
            const column = document.createElement("div");
            column.className = "col-12 col-sm-6 col-xl-3";
            const card = document.createElement("div");
            card.className = "card rounded-4 shadow-sm h-100 career-level-card" + (isCurrent ? " current-level" : "");
            const body = document.createElement("div");
            body.className = "card-body p-4";
            const heading = document.createElement("h4");
            heading.className = "fw-bold mb-1 career-level-title";
            heading.textContent = item.level.level_code;
            const position = document.createElement("p");
            position.className = "text-secondary small mb-2";
            position.textContent = item.position.name + " · " + item.level.name;
            const description = document.createElement("p");
            description.className = "small text-secondary mb-2";
            description.textContent = item.level.description || "";
            const badge = document.createElement("span");
            badge.className = "badge " + (isCurrent ? "bg-primary" : "text-bg-light");
            badge.textContent = isCurrent ? "Current level" : item.level.level_code;
            body.append(heading, position, description, badge);

            if (showSkills) {
                const divider = document.createElement("hr");
                const list = document.createElement("ul");
                list.className = "list-unstyled small mb-0";
                if (!item.skills.length) {
                    const empty = document.createElement("li");
                    empty.className = "text-secondary";
                    empty.textContent = "No skills are linked to this level.";
                    list.append(empty);
                }

                item.skills.forEach(function (skill) {
                    const assignment = assignmentBySkill.get(Number(skill.id));
                    const progress = Math.max(0, Math.min(100, Number(assignment && assignment.progress_percent) || 0));
                    const complete = Boolean(assignment && (Number(assignment.is_completed) === 1 || progress >= 100));
                    const skillItem = document.createElement("li");
                    skillItem.className = "mb-3";
                    const label = document.createElement("div");
                    label.className = "d-flex justify-content-between gap-2 mb-1";
                    const name = document.createElement("span");
                    name.textContent = skill.name;
                    const percent = document.createElement("span");
                    percent.className = "text-secondary text-nowrap";
                    percent.textContent = progress + "%";
                    label.append(name, percent);
                    const state = document.createElement("small");
                    state.className = complete ? "text-success" : "text-secondary";
                    state.textContent = complete ? "Completed" : assignment ? "In progress" : "Not started";
                    skillItem.append(label, $(Utils.progressBar(progress, complete ? "bg-success" : "bg-primary", "Skill progress"))[0], state);
                    list.append(skillItem);
                });
                body.append(divider, list);
            }

            card.append(body);
            column.append(card);
            container.append(column);
        });
    },

    renderRequestArea: function (data, levels, currentLevelPositionId) {
        const area = $("#career-path-progression-area").empty();
        const canCreateRequest = data.user.role === Constants.ADMIN_ROLE;

        const form = $("<form id='progression-request-form'></form>");
        const fromGroup = $("<div class='mb-3'></div>");
        const fromLabel = $("<label class='form-label' for='progression-from'></label>").text("From level and position");
        const fromSelect = $("<select class='form-select mb-3' id='progression-from' required><option value=''>Choose starting level and position</option></select>");
        const toGroup = $("<div class='mb-3'></div>");
        const toLabel = $("<label class='form-label' for='progression-to'></label>").text("To level and position");
        const toSelect = $("<select class='form-select mb-3' id='progression-to' required><option value=''>Choose target level and position</option></select>");
        const reasonLabel = $("<label class='form-label' for='progression-reason'></label>").text("Reason");
        const reason = $("<textarea class='form-control mb-3' id='progression-reason' rows='3' placeholder='Reason (optional)'></textarea>");
        const button = $("<button class='btn btn-primary' type='submit'></button>")
            .text("Submit request").prop("disabled", !canCreateRequest);
        const message = $("<p id='progression-request-message' class='small mt-3 mb-0' role='status'></p>");

        levels.forEach(function (item) {
            const label = item.level.level_code + " — " + item.position.name;
            fromSelect.append(new Option(label, item.id));
            toSelect.append(new Option(label, item.id));
        });
        fromSelect.val(String(currentLevelPositionId || ""));
        fromSelect.prop("disabled", !canCreateRequest);
        toSelect.prop("disabled", !canCreateRequest);
        reason.prop("disabled", !canCreateRequest);
        fromGroup.append(fromLabel, fromSelect);
        toGroup.append(toLabel, toSelect);
        form.append(fromGroup, toGroup, reasonLabel, reason, button, message);
        form.off("submit").on("submit", CareerPathPage.saveRequest);
        area.append(form);
        if (!canCreateRequest) {
            message.text("The current API permits only administrators to submit progression requests.");
        }
    },

    saveRequest: function (event) {
        event.preventDefault();
        if (!CareerPathPage.data || CareerPathPage.data.user.role !== Constants.ADMIN_ROLE) return;
        const fromLevelPositionId = Number($("#progression-from").val());
        const toLevelPositionId = Number($("#progression-to").val());
        const message = $("#progression-request-message");
        if (!fromLevelPositionId || !toLevelPositionId || fromLevelPositionId === toLevelPositionId) {
            message.text("Choose two different level positions.");
            return;
        }

        $("#progression-request-form button[type='submit']").prop("disabled", true);
        RestClient.post("progression-requests", {
            user_id: Number(CareerPathPage.data.user.id),
            from_level_position_id: fromLevelPositionId,
            to_level_position_id: toLevelPositionId,
            reason: $("#progression-reason").val().trim()
        }, function () {
            CareerPathPage.load("Progression request submitted.");
        }, function (errorMessage) {
            message.text(errorMessage);
            $("#progression-request-form button[type='submit']").prop("disabled", false);
        });
    }
};