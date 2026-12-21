const CareerPathPage = {
    levels: [
        { code: "FR1", name: "Frontend Engineer 1", status: "completed", skills: ["HTML fundamentals", "CSS fundamentals", "Git basics"] },
        { code: "FR2", name: "Frontend Engineer 2", status: "completed", skills: ["Responsive design", "JavaScript fundamentals", "Bootstrap"] },
        { code: "FR3", name: "Frontend Engineer 3", status: "active", skills: ["Advanced JavaScript", "API integration", "Testing"] },
        { code: "FR4", name: "Frontend Engineer 4", status: "locked", skills: ["Application architecture", "Performance optimization", "Mentoring"] }
    ],

    completedSkills: [
        "HTML fundamentals", "CSS fundamentals", "Git basics",
        "Responsive design", "JavaScript fundamentals", "Bootstrap"
    ],

    init: function () {
        CareerPathPage.render();

        $("#request-progression-button").off("click").on("click", CareerPathPage.showProgressionForm);
        $("#review-form").off("submit").on("submit", CareerPathPage.handleReviewSubmit);
        $("#progression-form-container")
            .off("submit", "#progression-form")
            .on("submit", "#progression-form", CareerPathPage.submitProgressionForm)
            .off("click", "#cancel-progression-button")
            .on("click", "#cancel-progression-button", function () {
                $("#progression-form-container").empty();
            });
    },

    render: function () {
        $("#career-levels").html(CareerPathPage.levels.map(function (level) {
            return CareerPathPage.card(level);
        }).join(""));
    },

    card: function (level) {
        const isCurrent = level.status === "active";
        const badge = level.status === "completed"
            ? '<span class="badge text-bg-success">Completed</span>'
            : isCurrent
                ? '<span class="badge bg-primary">Active</span>'
                : '<span class="badge text-bg-secondary">Locked</span>';
        const skills = level.skills.map(function (skill) {
            const completed = CareerPathPage.completedSkills.includes(skill);
            return `<li class="d-flex align-items-start gap-2 mb-2">
                <i class="bi ${completed ? "bi-check-circle-fill text-success" : "bi-circle text-secondary"}"></i>
                <span class="${completed ? "" : "text-secondary"}">${skill}</span>
            </li>`;
        }).join("");

        return `<div class="col-12 col-sm-6 col-xl-3">
            <div class="card rounded-4 shadow-sm h-100 career-level-card ${isCurrent ? "current-level" : ""}">
                <div class="card-body p-4">
                    <div class="d-flex justify-content-between align-items-start mb-2">
                        <h4 class="fw-bold mb-0 career-level-title">${level.code}</h4>
                        ${isCurrent ? '<i class="bi bi-star-fill current-level-icon"></i>' : ""}
                    </div>
                    <p class="text-secondary small mb-3">${level.name}</p>
                    ${badge}
                    ${isCurrent ? '<p class="small fw-semibold mt-2 mb-0 current-level-label">Current Level</p>' : ""}
                    <hr class="my-3">
                    <p class="small fw-bold text-uppercase mb-3">Skills</p>
                    <ul class="list-unstyled small mb-0">${skills}</ul>
                </div>
            </div>
        </div>`;
    },

    showProgressionForm: function () {
        $("#progression-form-container").html(`
            <div class="card border-0 rounded-4 shadow-sm mb-4">
                <div class="card-body p-4">
                    <h4 class="fw-bold mb-3">Progression Request</h4>
                    <form id="progression-form">
                        <div class="mb-3">
                            <label for="from-level" class="form-label">From Level Position</label>
                            <select id="from-level" class="form-select" required>
                                <option value="">Choose starting level</option>
                                <option value="FR1">FR1 — Frontend Engineer 1</option>
                                <option value="FR2">FR2 — Frontend Engineer 2</option>
                                <option value="FR3" selected>FR3 — Frontend Engineer 3</option>
                                <option value="FR4">FR4 — Frontend Engineer 4</option>
                            </select>
                        </div>
                        <div class="mb-3">
                            <label for="to-level" class="form-label">To Level Position</label>
                            <select id="to-level" class="form-select" required>
                                <option value="">Choose target level</option>
                                <option value="FR1">FR1 — Frontend Engineer 1</option>
                                <option value="FR2">FR2 — Frontend Engineer 2</option>
                                <option value="FR3">FR3 — Frontend Engineer 3</option>
                                <option value="FR4">FR4 — Frontend Engineer 4</option>
                            </select>
                        </div>
                        <div class="mb-3">
                            <label for="progression-reason" class="form-label">Reason</label>
                            <textarea id="progression-reason" class="form-control" rows="4" required></textarea>
                        </div>
                        <div class="d-flex gap-2">
                            <button type="submit" class="btn btn-primary">Submit</button>
                            <button type="button" id="cancel-progression-button" class="btn btn-outline-secondary">Cancel</button>
                        </div>
                        <p id="progression-message" class="small mt-3 mb-0" aria-live="polite"></p>
                    </form>
                </div>
            </div>
        `);
    },

    submitProgressionForm: function (event) {
        event.preventDefault();
        const fromLevel = $("#from-level").val();
        const toLevel = $("#to-level").val();
        const message = $("#progression-message");

        if (fromLevel === toLevel) {
            message.attr("class", "small mt-3 mb-0 text-danger").text("Please choose a different target level.");
            return;
        }

        message.attr("class", "small mt-3 mb-0 text-secondary")
            .text("Demo only: progression requests will be saved in a later milestone.");
    },

    handleReviewSubmit: function (event) {
        event.preventDefault();
        $("#review-message").text("Demo only: comments will be saved in a later milestone.");
    }
};