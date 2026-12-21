const GoalsPage = {
    goals: [
        {
            title: "Learn web development",
            description: "Build confidence with HTML, CSS, JavaScript, and PHP.",
            progress: 65,
            target: "December 2026",
            color: "progress-purple"
        },
        {
            title: "Strengthen communication",
            description: "Practice presenting ideas and collaborating with others.",
            progress: 40,
            target: "January 2027",
            color: "bg-success"
        }
    ],

    init: function () {
        GoalsPage.render(GoalsPage.goals);
        $("#add-goal-button").off("click").on("click", GoalsPage.showForm);
        $("#goal-form-container")
            .off("submit", "#new-goal-form")
            .on("submit", "#new-goal-form", GoalsPage.save)
            .off("click", "#cancel-goal-button")
            .on("click", "#cancel-goal-button", function () {
                $("#goal-form-container").empty();
            });
    },

    render: function (goals) {
        $("#goals-list").html(goals.map(function (goal) {
            return `<div class="col-12 col-lg-6">
                <div class="card border-0 rounded-4 shadow-sm h-100">
                    <div class="card-body p-4">
                        <span class="badge text-bg-primary mb-3">In progress</span>
                        <h5 class="fw-bold">${goal.title}</h5>
                        <p class="text-secondary">${goal.description}</p>
                        <div class="d-flex justify-content-between small mb-2">
                            <span>Progress</span><span>${goal.progress}%</span>
                        </div>
                        <div class="mb-3">${Utils.progressBar(goal.progress, goal.color, goal.title + " progress")}</div>
                        <p class="small text-secondary mb-0">Target: ${goal.target}</p>
                    </div>
                </div>
            </div>`;
        }).join(""));
    },

    showForm: function () {
        $("#goal-form-container").html(`
            <div class="card border-0 rounded-4 shadow-sm mb-4">
                <div class="card-body p-4">
                    <h3 class="h5 fw-bold mb-3">Add a career goal</h3>
                    <form id="new-goal-form">
                        <div class="mb-3">
                            <label for="goal-title" class="form-label">Goal title</label>
                            <input id="goal-title" class="form-control" placeholder="e.g. Learn SQL" required>
                        </div>
                        <div class="mb-3">
                            <label for="goal-description" class="form-label">Description</label>
                            <textarea id="goal-description" class="form-control" rows="2" placeholder="What do you want to achieve?"></textarea>
                        </div>
                        <div class="d-flex gap-2">
                            <button class="btn btn-primary" type="submit">Add goal</button>
                            <button class="btn btn-outline-secondary" id="cancel-goal-button" type="button">Cancel</button>
                        </div>
                    </form>
                </div>
            </div>
        `);
    },

    save: function (event) {
        event.preventDefault();
        const title = $("#goal-title").val().trim();
        const description = $("#goal-description").val().trim();
        if (!title) return;

        const card = document.createElement("div");
        card.className = "col-12 col-lg-6";
        const panel = document.createElement("div");
        panel.className = "card border-0 rounded-4 shadow-sm h-100";
        const body = document.createElement("div");
        body.className = "card-body p-4";
        const badge = document.createElement("span");
        badge.className = "badge text-bg-secondary mb-3";
        badge.textContent = "New goal";
        const heading = document.createElement("h5");
        heading.className = "fw-bold";
        heading.textContent = title;
        const paragraph = document.createElement("p");
        paragraph.className = "text-secondary";
        paragraph.textContent = description || "No description added yet.";

        body.append(badge, heading, paragraph);
        panel.append(body);
        card.append(panel);
        $("#goals-list").append(card);
        $("#goal-form-container").empty();
    }
};