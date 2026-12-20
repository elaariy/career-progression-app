import { initRouter } from "./router.js";
import { RestClient } from "./rest-client.js";

const app = document.getElementById("app");
const pageTitle = document.getElementById("page-title");
const navLinks = document.querySelectorAll("[data-page]");

const careerLevels = [
    {
        code: "FR1",
        name: "Frontend Engineer 1",
        status: "completed",
        skills: ["HTML fundamentals", "CSS fundamentals", "Git basics"]
    },
    {
        code: "FR2",
        name: "Frontend Engineer 2",
        status: "completed",
        skills: ["Responsive design", "JavaScript fundamentals", "Bootstrap"]
    },
    {
        code: "FR3",
        name: "Frontend Engineer 3",
        status: "active",
        skills: ["Advanced JavaScript", "API integration", "Testing"]
    },
    {
        code: "FR4",
        name: "Frontend Engineer 4",
        status: "locked",
        skills: [
            "Application architecture",
            "Performance optimization",
            "Mentoring"
        ]
    }
];

const completedSkills = [
    "HTML fundamentals",
    "CSS fundamentals",
    "Git basics",
    "Responsive design",
    "JavaScript fundamentals",
    "Bootstrap"
];

const goals = [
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
];

const resources = [
    {
        category: "Development",
        badge: "resource-badge",
        title: "Learn Laravel With: Laracasts",
        description: "A new era of web development is here. Laravel, AI, agents... we gotcha!",
        url: "https://laracasts.com/path"
    },
    {
        category: "PHP",
        badge: "text-bg-success",
        title: "FlightPHP",
        description: "Learn FlightPHP from its official documentation.",
        url: "https://docs.flightphp.com/en/v3/"
    },
    {
        category: "Design",
        badge: "text-bg-warning",
        title: "Bootstrap Docs",
        description: "Learn responsive layouts and reusable interface components.",
        url: "https://getbootstrap.com/docs/"
    }
];

function getLevelBadge(status) {
    if (status === "completed") {
        return '<span class="badge text-bg-success">Completed</span>';
    }

    if (status === "active") {
        return '<span class="badge bg-primary">Active</span>';
    }

    return '<span class="badge text-bg-secondary">Locked</span>';
}

function getProgressBar(value, color, label = "Progress") {
    return `
        <div class="progress"
             role="progressbar"
             aria-label="${label}"
             aria-valuenow="${value}"
             aria-valuemin="0"
             aria-valuemax="100">
            <div class="progress-bar progress-${value} ${color}"></div>
        </div>
    `;
}

function getCareerLevelCards(showSkills = false) {
    return careerLevels.map((level) => {
        const isCurrent = level.status === "active";

        const skillsHTML = level.skills.map((skill) => {
            const isCompleted = completedSkills.includes(skill);

            return `
                <li class="d-flex align-items-start gap-2 mb-2">
                    <i class="bi ${
                        isCompleted
                            ? "bi-check-circle-fill text-success"
                            : "bi-circle text-secondary"
                    }"></i>
                    <span class="${isCompleted ? "" : "text-secondary"}">
                        ${skill}
                    </span>
                </li>
            `;
        }).join("");

        return `
            <div class="col-12 col-sm-6 col-xl-3">
                <div class="card rounded-4 shadow-sm h-100
                            career-level-card ${isCurrent ? "current-level" : ""}">
                    <div class="card-body p-4">

                        <div class="d-flex justify-content-between
                                    align-items-start mb-2">
                            <h4 class="fw-bold mb-0 career-level-title">
                                ${level.code}
                            </h4>

                            ${isCurrent
                                ? '<i class="bi bi-star-fill current-level-icon"></i>'
                                : ""}
                        </div>

                        <p class="text-secondary small mb-3">
                            ${level.name}
                        </p>

                        ${getLevelBadge(level.status)}

                        ${isCurrent
                            ? `<p class="small fw-semibold mt-2 mb-0
                                        current-level-label">Current Level</p>`
                            : ""}

                        ${showSkills ? `
                            <hr class="my-3">
                            <p class="small fw-bold text-uppercase mb-3">
                                Skills
                            </p>
                            <ul class="list-unstyled small mb-0">
                                ${skillsHTML}
                            </ul>
                        ` : ""}
                    </div>
                </div>
            </div>
        `;
    }).join("");
}

function getGoalCards() {
    return goals.map((goal) => `
        <div class="col-12 col-lg-6">
            <div class="card border-0 rounded-4 shadow-sm h-100">
                <div class="card-body p-4">
                    <span class="badge text-bg-primary mb-3">
                        In progress
                    </span>

                    <h5 class="fw-bold">${goal.title}</h5>
                    <p class="text-secondary">${goal.description}</p>

                    <div class="d-flex justify-content-between small mb-2">
                        <span>Progress</span>
                        <span>${goal.progress}%</span>
                    </div>

                    <div class="mb-3">
                        ${getProgressBar(
                            goal.progress,
                            goal.color,
                            goal.title + " progress"
                        )}
                    </div>

                    <p class="small text-secondary mb-0">
                        Target: ${goal.target}
                    </p>
                </div>
            </div>
        </div>
    `).join("");
}

async function loadMySkills() {
    const form = document.getElementById("add-skill-form");
    const select = document.getElementById("skill-select");
    const button = form.querySelector('button[type="submit"]');
    const message = document.getElementById("skills-message");
    const list = document.getElementById("skills-list");

    try {
        const [catalog, assignments, user] = await Promise.all([
            RestClient.get("skills"),
            RestClient.get("user-skills"),
            RestClient.get("auth/me")
        ]);

        const mySkills = assignments.filter(
            (assignment) => Number(assignment.user_id) === Number(user.id)
        );
        const skillNames = new Map(
            catalog.map((skill) => [Number(skill.id), skill.name])
        );

        function renderSkills() {
            const assignedIds = new Set(
                mySkills.map((assignment) => Number(assignment.skill_id))
            );
            const available = catalog.filter(
                (skill) => !assignedIds.has(Number(skill.id))
            );

            select.replaceChildren(new Option(
                available.length ? "Select a skill" : "No skills available to add",
                ""
            ));

            for (const skill of available) {
                select.add(new Option(skill.name, skill.id));
            }

            select.disabled = button.disabled = available.length === 0;
            list.replaceChildren();

            if (mySkills.length === 0) {
                list.textContent = "You have no skills yet.";
            }

            for (const assignment of mySkills) {
                const progress = Number(assignment.progress_percent) || 0;
                const card = document.createElement("div");
                card.className = "col-12 col-md-6";
                card.innerHTML = `
                    <div class="card border-0 rounded-4 shadow-sm h-100">
                        <div class="card-body p-4">
                            <div class="d-flex justify-content-between mb-3">
                                <h5 class="fw-bold mb-0"></h5>
                                <span class="text-secondary">${progress}%</span>
                            </div>
                            ${getProgressBar(progress, "progress-purple")}
                        </div>
                    </div>
                `;
                card.querySelector("h5").textContent =
                    skillNames.get(Number(assignment.skill_id)) || "Unknown skill";
                list.append(card);
            }
        }

        renderSkills();

        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            if (button.disabled || !select.value) return;

            const skillId = select.value;
            button.disabled = true;
            message.textContent = "Adding skill…";

            try {
                const assignment = await RestClient.post(`user-skills/me/${skillId}`);
                mySkills.push(assignment);
                renderSkills();
                message.textContent = "Skill added.";
            } catch (error) {
                message.textContent = error.message;
                button.disabled = false;
            }
        });
    } catch (error) {
        message.textContent = error.message;
    }
}

function LearningVideoSearch() {
    const form = document.getElementById("learning-video-form");
    const status = document.getElementById("learning-video-status");
    const results = document.getElementById("learning-video-results");
    const button = form.querySelector("button");

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const query = form.elements.query.value.trim();
        results.replaceChildren();

        if (query.length < 2) {
            status.textContent = "Enter at least two characters.";
            return;
        }

        button.disabled = true;
        status.textContent = "Searching for tutorials…";

        try {
            const data = await RestClient.get("learning-videos?" + new URLSearchParams({ q: query }));

            for (const video of data) {
                const item = document.createElement("li");
                item.className = "list-group-item";

                const link = document.createElement("a");
                link.href = video.url;
                link.textContent = video.title;
                link.target = "_blank";
                link.rel = "noopener noreferrer";

                const channel = document.createElement("small");
                channel.className = "d-block text-secondary";
                channel.textContent = video.channel;

                item.append(link, channel);
                results.append(item);
            }

            status.textContent = data.length ? "" : "No tutorials found.";
        } catch (error) {
            status.textContent = error.message;
        } finally {
            button.disabled = false;
        }
    });
}


function getResourceCards() {
    return resources.map((resource) => `
        <div class="col-12 col-md-6 col-xl-4">
            <div class="card border-0 rounded-4 shadow-sm h-100">
                <div class="card-body p-4">
                    <span class="badge mb-3 ${resource.badge}">
                        ${resource.category}
                    </span>

                    <h5 class="fw-bold">${resource.title}</h5>

                    <p class="text-secondary">
                        ${resource.description}
                    </p>

                    <a href="${resource.url}"
                       target="_blank"
                       rel="noopener noreferrer">
                        Explore resource ↗
                    </a>
                </div>
            </div>
        </div>
    `).join("");
}

async function loadProfile() {
    const fields = document.getElementById("profile-fields");
    document.getElementById("profile-skills").closest(".card").classList.add("d-none");
    fields.textContent = "Loading profile…";

    try {
        const user = await RestClient.get("auth/me");

        document.getElementById("profile-name").textContent =
            `${user.first_name} ${user.last_name}`;
        document.getElementById("profile-initials").textContent =
            `${user.first_name[0]}${user.last_name[0]}`.toUpperCase();

        fields.replaceChildren();

        for (const [label, value] of [
            ["Email", user.email],
            ["Experience", `${user.experience_years ?? 0} years`]
        ]) {
            const field = document.createElement("div");
            field.className = "col-12 col-md-6";
            field.textContent = `${label}: ${value}`;
            fields.append(field);
        }
    } catch (error) {
        fields.textContent = error.message;
    }
}
//admin functions employees
const adminGroups = {
    admin: ["users", "user-skills", "user-resources"],
    "admin-roles": ["roles"],
    "admin-career-path": ["career-types", "positions", "levels", "level-positions", "skills", "level-skills"],
    "admin-projects": ["projects", "project-users"],
    "admin-resources": ["resources"],
    "admin-progression": ["career-progressions", "progression-requests", "progression-comments"]
};

const adminField = (name, label, options = {}) => ({
    name, label, kind: "text", required: true, ...options
});
const adminReference = (name, label, source, options = {}) =>
    adminField(name, label, { kind: "reference", source, ...options });
const adminNotes = (name, label, required = false) =>
    adminField(name, label, { kind: "textarea", required });
const adminNumber = (name, label, max) =>
    adminField(name, label, { kind: "number", min: 0, max, initial: 0 });
const adminFlag = (name, label, initial, labels) =>
    adminField(name, label, { kind: "flag", initial, labels });
const adminDate = (name, label, required = false) =>
    adminField(name, label, { kind: "date", required });
const adminTimestamp = (name, label, omitOnCreate = true) =>
    adminField(name, label, { kind: "datetime-local", required: false, omitOnCreate });
const adminDescription = adminNotes("description", "Description");
const adminUser = adminReference("user_id", "Employee", "users");
const adminLevelPosition = adminReference("level_position_id", "Position and level", "level-positions");

const adminEntities = {
    users: {
        title: "Employees", singular: "Employee",
        label: (row) => `${row.first_name} ${row.last_name} (${row.email})`,
        fields: [
            adminField("first_name", "First name", { maxLength: 100 }),
            adminField("last_name", "Last name", { maxLength: 100 }),
            adminField("email", "Email", { kind: "email", maxLength: 255 }),
            adminField("password", "Password", { kind: "password", minLength: 8 }),
            adminReference("role_id", "Role", "roles"),
            adminReference("career_type_id", "Career type", "career-types", { requiredOnCreate: true, required: false }),
            adminReference("current_level_position_id", "Position and level", "level-positions",
                { requiredOnCreate: true, required: false, filterByCareerType: true }),
            adminNumber("experience_years", "Years of experience"),
            adminFlag("is_active", "Status", 1, ["Inactive", "Active"])
        ]
    },
    roles: {
        title: "Roles", singular: "Role",
        fields: [adminField("name", "Name", { maxLength: 50 }), adminDescription]
    },
    "career-types": {
        title: "Career types", singular: "Career type",
        fields: [adminField("name", "Name", { maxLength: 100 }), adminDescription]
    },
    positions: {
        title: "Positions", singular: "Position",
        fields: [adminField("name", "Name", { maxLength: 100 }),
            adminReference("career_type_id", "Career type", "career-types"), adminDescription]
    },
    levels: {
        title: "Levels", singular: "Level",
        fields: [adminField("name", "Name", { maxLength: 50 }),
            adminField("level_code", "Code", { maxLength: 10 }), adminDescription]
    },
    "level-positions": {
        title: "Position levels", singular: "Position level",
        label: (row, catalogs) =>
            `${adminRecordName("positions", row.position_id, catalogs)} — ${adminRecordName("levels", row.level_id, catalogs)}`,
        fields: [adminReference("position_id", "Position", "positions"),
            adminReference("level_id", "Level", "levels")]
    },
    skills: {
        title: "Skills", singular: "Skill",
        fields: [adminField("name", "Name", { maxLength: 150 }), adminDescription]
    },
    "level-skills": {
        title: "Level skills", singular: "Level skill",
        fields: [adminReference("level_id", "Level", "levels"), adminReference("skill_id", "Skill", "skills")]
    },
    resources: {
        title: "Learning resources", singular: "Resource",
        fields: [adminField("title", "Title", { maxLength: 200 }), adminDescription,
            adminField("url", "URL", { kind: "url", required: false, maxLength: 500 })]
    },
    "user-skills": {
        title: "Employee skills", singular: "Employee skill",
        fields: [adminUser, adminReference("skill_id", "Skill", "skills"),
            adminNumber("progress_percent", "Progress (%)", 100),
            adminFlag("is_completed", "Completed", 0, ["No", "Yes"]),
            adminTimestamp("last_updated_at", "Last update", false)]
    },
    "user-resources": {
        title: "Employee resources", singular: "Employee resource",
        fields: [adminUser, adminReference("resource_id", "Resource", "resources"),
            adminTimestamp("saved_at", "Saved at")]
    },
    projects: {
        title: "Projects", singular: "Project",
        fields: [adminField("name", "Name", { maxLength: 200 }), adminDescription,
            adminDate("start_date", "Start date"), adminDate("end_date", "End date"),
            adminField("status", "Status", { maxLength: 30, initial: "planned" })]
    },
    "project-users": {
        title: "Project members", singular: "Project member",
        fields: [adminReference("project_id", "Project", "projects"), adminUser,
            adminTimestamp("joined_at", "Joined at")]
    },
    "career-progressions": {
        title: "Career history", singular: "Career record",
        fields: [adminUser, adminLevelPosition, adminDate("start_date", "Start date", true),
            adminDate("end_date", "End date"), adminNotes("notes", "Notes")]
    },
    "progression-requests": {
        title: "Progression requests", singular: "Progression request",
        label: (row, catalogs) => `#${row.id} — ${adminRecordName("users", row.user_id, catalogs)}`,
        fields: [adminUser, adminReference("from_level_position_id", "From position and level", "level-positions"),
            adminReference("to_level_position_id", "To position and level", "level-positions"),
            adminField("status", "Status", { maxLength: 20, initial: "pending" }),
            adminNotes("reason", "Reason"), adminTimestamp("requested_at", "Requested at"),
            adminReference("reviewed_by", "Reviewed by", "users", { required: false }),
            adminTimestamp("reviewed_at", "Reviewed at", false)]
    },
    "progression-comments": {
        title: "Progression comments", singular: "Progression comment",
        fields: [adminReference("progression_request_id", "Progression request", "progression-requests"),
            adminUser, adminNotes("comment", "Comment", true)]
    }
};

function adminRecordName(endpoint, id, catalogs) {
    if (id === null || id === undefined || id === "") return "—";
    const row = catalogs.get(endpoint)?.get(String(id));
    if (!row) return `#${id}`;
    return adminEntities[endpoint].label?.(row, catalogs) ?? row.name ?? row.title ?? `#${id}`;
}

function adminButton(label, handler, className = "btn-outline-primary") {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `btn btn-sm ${className}`;
    button.textContent = label;
    button.addEventListener("click", handler);
    return button;
}

async function loadAdminManagement(page) {
    const root = document.getElementById("admin-overview");
    const panel = document.getElementById("admin-records");
    const tabs = document.getElementById("admin-entity-tabs");
    const status = document.getElementById("admin-status");

    status.textContent = "Loading…";
    try {
        const viewer = await RestClient.get("auth/me");
        if (!root.isConnected) return;

        if (page === "admin-dashboard") {
            root.hidden = false;
            const summaries = [
                ["users", "Employees"], ["projects", "Projects"],
                ["skills", "Skills"], ["progression-requests", "Progression requests"]
            ];
            const results = await Promise.allSettled(summaries.map(([path]) => RestClient.get(path)));
            if (!root.isConnected) return;

            for (const [index, result] of results.entries()) {
                const column = document.createElement("div");
                column.className = "col-12 col-sm-6 col-xl-3";
                const box = document.createElement("div");
                box.className = "border rounded-3 p-3 h-100";
                const title = document.createElement("h2");
                title.className = "h6";
                title.textContent = summaries[index][1];
                const count = document.createElement("p");
                count.className = "mb-0 fw-bold";
                count.textContent = result.status === "fulfilled" ? result.value.length : "Unavailable";
                box.append(title, count);
                column.append(box);
                root.append(column);
            }
            status.textContent = "";
            return;
        }

        const group = adminGroups[page];
        if (!group) return;
        const canManage = viewer.role === "admin";
        const show = createAdminRecords(panel, status, canManage);

        for (const endpoint of group) {
            const button = adminButton(adminEntities[endpoint].title, () => {
                for (const item of tabs.children) item.classList.toggle("active", item === button);
                show(endpoint);
            }, "btn-outline-primary");
            tabs.append(button);
        }
        if (group.length === 1) tabs.hidden = true;
        tabs.firstElementChild.click();
    } catch (error) {
        status.textContent = error.message;
    }
}

function createAdminRecords(panel, status, canManage) {
    const title = document.getElementById("admin-entity-title");
    const search = document.getElementById("admin-search");
    const head = document.getElementById("admin-head");
    const body = document.getElementById("admin-body");
    const add = document.getElementById("admin-add");
    const openEditor = createAdminEditor();
    let requestId = 0;
    let current = null;

    function render() {
        if (!current) return;

        const { rows, columns, catalogs } = current;
        const query = search.value.trim().toLowerCase();
        body.replaceChildren();

        for (const record of rows) {
            const values = columns.map((field) => {
                const value = record[field.name];
                if (field.kind === "reference") return adminRecordName(field.source, value, catalogs);
                if (field.kind === "flag" && value != null) return field.labels[Number(value)] ?? value;
                return value ?? "—";
            });
            if (query && !values.join(" ").toLowerCase().includes(query)) continue;

            const row = body.insertRow();
            for (const value of values) row.insertCell().textContent = value;

            if (canManage) {
                const actions = document.createElement("div");
                actions.className = "d-flex gap-2";
                row.insertCell().append(actions);
                actions.append(
                    adminButton("Edit", () => edit(current, record)),
                    adminButton("Delete", (event) => remove(current, record, event.currentTarget), "btn-outline-danger")
                );
            }
        }

        status.textContent = body.rows.length ? "" : "No records found.";
    }

    async function remove(state, record, button) {
        if (!window.confirm(`Delete this ${adminEntities[state.endpoint].singular.toLowerCase()}?`)) return;

        button.disabled = true;
        try {
            await RestClient.delete(`${state.endpoint}/${record.id}`);
            state.rows = state.rows.filter((row) => String(row.id) !== String(record.id));
            if (current === state) {
                render();
                status.textContent = "Record deleted.";
            }
        } catch (error) {
            if (current === state) status.textContent = error.message;
        } finally {
            button.disabled = false;
        }
    }

    function edit(state, record = null) {
        openEditor(state.endpoint, state.catalogs, record, (saved) => {
            const index = state.rows.findIndex((row) => String(row.id) === String(saved.id));
            if (index < 0) state.rows.push(saved);
            else state.rows[index] = saved;

            if (current === state) {
                search.value = "";
                render();
                status.textContent = "Record saved.";
            }
        });
    }

    search.addEventListener("input", render);
    add.addEventListener("click", () => {
        if (current) edit(current);
    });

    return async function show(endpoint) {
        const id = ++requestId;
        const entity = adminEntities[endpoint];
        current = null;
        title.textContent = entity.title;
        status.textContent = "Loading records…";
        panel.hidden = false;
        search.value = "";
        search.disabled = true;
        add.hidden = true;
        head.replaceChildren();
        body.replaceChildren();

        const dependencies = new Set([endpoint]);
        function includeReferences(path) {
            for (const field of adminEntities[path].fields) {
                if (field.kind === "reference" && !dependencies.has(field.source)) {
                    dependencies.add(field.source);
                    if (["level-positions", "progression-requests"].includes(field.source)) {
                        includeReferences(field.source);
                    }
                }
            }
        }
        includeReferences(endpoint);

        const catalogs = new Map();
        try {
            const rows = await RestClient.get(endpoint);
            const sources = [...dependencies].filter((path) => path !== endpoint);
            const references = await Promise.allSettled(sources.map((path) => RestClient.get(path)));
            if (id !== requestId || !panel.isConnected) return;

            catalogs.set(endpoint, new Map(rows.map((row) => [String(row.id), row])));
            for (const [index, result] of references.entries()) {
                if (result.status === "fulfilled") {
                    catalogs.set(sources[index], new Map(result.value.map((row) => [String(row.id), row])));
                }
            }

            const columns = entity.fields.filter((field) => field.kind !== "password");
            current = { endpoint, rows, columns, catalogs };
            const header = head.insertRow();
            for (const label of [...columns.map((field) => field.label), ...(canManage ? ["Actions"] : [])]) {
                const cell = document.createElement("th");
                cell.scope = "col";
                cell.textContent = label;
                header.append(cell);
            }
            search.disabled = false;
            add.hidden = !canManage;
            add.textContent = `Add ${entity.singular}`;
            render();
        } catch (error) {
            if (id === requestId && panel.isConnected) status.textContent = error.message;
        }
    };
}

function createAdminEditor() {
    const dialog = document.getElementById("admin-editor");
    const form = document.getElementById("admin-editor-form");
    const fields = document.getElementById("admin-editor-fields");
    const title = document.getElementById("admin-editor-title");
    const status = document.getElementById("admin-editor-status");
    const cancel = document.getElementById("admin-editor-cancel");
    const save = document.getElementById("admin-editor-save");

    cancel.addEventListener("click", () => dialog.close());
    dialog.addEventListener("cancel", (event) => {
        if (save.disabled) event.preventDefault();
    });
    dialog.addEventListener("close", () => fields.replaceChildren());

    return function open(endpoint, catalogs, record, onSaved) {
        const entity = adminEntities[endpoint];
        const controls = new Map();

        title.textContent = `${record ? "Edit" : "Add"} ${entity.singular}`;
        status.textContent = "";
        fields.replaceChildren();
        save.disabled = false;
        cancel.disabled = false;
        fields.disabled = false;

        for (const field of entity.fields) {
            const group = document.createElement("div");
            group.className = field.kind === "textarea" ? "col-12" : "col-md-6";
            const label = document.createElement("label");
            const input = document.createElement(
                ["reference", "flag"].includes(field.kind) ? "select"
                    : field.kind === "textarea" ? "textarea" : "input"
            );
            input.name = field.name;
            input.id = `admin-field-${field.name}`;
            input.required = field.kind === "password" ? !record
                : field.required || (!record && field.requiredOnCreate) || false;
            label.className = "form-label";
            label.htmlFor = input.id;
            label.textContent = field.kind === "password" && record ? "New password (optional)" : field.label;

            if (input.tagName === "SELECT") {
                input.className = "form-select";
                if (field.kind === "flag") {
                    input.add(new Option(field.labels[0], "0"));
                    input.add(new Option(field.labels[1], "1"));
                }
            } else {
                input.className = "form-control";
                if (input.tagName === "INPUT") input.type = field.kind;
                if (field.maxLength !== undefined) input.maxLength = field.maxLength;
                if (field.minLength !== undefined) input.minLength = field.minLength;
                if (field.min !== undefined) input.min = field.min;
                if (field.max !== undefined) input.max = field.max;
                if (field.kind === "password") input.autocomplete = "new-password";
            }

            controls.set(field.name, input);
            group.append(label, input);
            fields.append(group);
        }

        function fillReference(field, value = "") {
            const input = controls.get(field.name);
            input.replaceChildren(new Option(input.required ? "Select an option" : "None", ""));
            const source = catalogs.get(field.source);
            if (!source) {
                if (value) input.add(new Option(`#${value}`, value));
                input.value = value;
                return;
            }

            const careerType = controls.get("career_type_id")?.value;
            for (const row of source.values()) {
                if (field.filterByCareerType) {
                    const position = catalogs.get("positions")?.get(String(row.position_id));
                    if (String(position?.career_type_id) !== careerType && String(row.id) !== String(value)) continue;
                }
                input.add(new Option(adminRecordName(field.source, row.id, catalogs), row.id));
            }
            input.value = value;
        }

        for (const field of entity.fields) {
            const input = controls.get(field.name);
            const value = record?.[field.name] ?? field.initial ?? "";
            if (field.kind === "reference") fillReference(field, value);
            else if (field.kind === "datetime-local" && value) input.value = value.replace(" ", "T").slice(0, 16);
            else if (field.kind !== "password") input.value = value;
        }

        const positionField = entity.fields.find((field) => field.filterByCareerType);
        if (positionField) {
            controls.get("career_type_id").addEventListener("change", () => fillReference(positionField));
        }
        if (entity.fields.some((field) => field.source && !catalogs.has(field.source))) {
            status.textContent = "Some linked records are unavailable.";
        }

        form.onsubmit = async (event) => {
            event.preventDefault();
            if (save.disabled) return;

            const payload = {};
            for (const field of entity.fields) {
                const input = controls.get(field.name);
                let value = ["text", "textarea", "url", "email"].includes(field.kind)
                    ? input.value.trim() : input.value;
                if (field.kind === "password" && !value) continue;
                if (field.kind === "datetime-local") {
                    if (!value && (!record || field.omitOnCreate)) continue;
                    if (value) value = value.replace("T", " ") + ":00";
                }
                if (value === "") value = null;
                else if (["reference", "number", "flag"].includes(field.kind)) value = Number(value);
                payload[field.name] = value;
            }

            fields.disabled = save.disabled = cancel.disabled = true;
            status.textContent = "Saving…";

            try {
                const saved = record
                    ? await RestClient.put(`${endpoint}/${record.id}`, payload)
                    : await RestClient.post(endpoint, payload);
                dialog.close();
                onSaved(saved);
            } catch (error) {
                status.textContent = error.message;
            } finally {
                fields.disabled = save.disabled = cancel.disabled = false;
            }
        };

        dialog.showModal();
    };
}
function initializePage(currentPage) {
    if (currentPage === "profile") {
        loadProfile();
    }

    if (currentPage === "admin" || currentPage.startsWith("admin-")) {
        loadAdminManagement(currentPage);
        return;
    }

    if (currentPage === "career-path") {
        document.getElementById("career-levels").innerHTML =
            getCareerLevelCards(true);
        document.getElementById("request-progression-button")
            ?.addEventListener("click", showProgressionForm);
        document.getElementById("review-form")
            ?.addEventListener("submit", handleReviewSubmit);
    }

    if (currentPage === "goals") {
        document.getElementById("goals-list").innerHTML = getGoalCards();
        document.getElementById("add-goal-button")
            ?.addEventListener("click", showGoalForm);
    }

    if (currentPage === "skills") {
        loadMySkills();
    }

    if (currentPage === "resources") {
        document.getElementById("resources-list").innerHTML = getResourceCards();
        LearningVideoSearch();
    }

    document.getElementById("login-form")
        ?.addEventListener("submit", handleLoginSubmit);
    document.getElementById("register-form")
        ?.addEventListener("submit", handleRegisterSubmit);
}


function showProgressionForm() {
    const container = document.getElementById("progression-form-container");

    container.innerHTML = `
        <div class="card border-0 rounded-4 shadow-sm mb-4">
            <div class="card-body p-4">
                <h4 class="fw-bold mb-3">
                    Progression Request
                </h4>

                <form id="progression-form">
                    <div class="mb-3">
                        <label for="from-level" class="form-label">
                            From Level Position
                        </label>
                        <select id="from-level"
                                class="form-select"
                                required>
                            <option value="">
                                Choose starting level
                            </option>
                            <option value="FR1">
                                FR1 — Frontend Engineer 1
                            </option>
                            <option value="FR2">
                                FR2 — Frontend Engineer 2
                            </option>
                            <option value="FR3" selected>
                                FR3 — Frontend Engineer 3
                            </option>
                            <option value="FR4">
                                FR4 — Frontend Engineer 4
                            </option>
                        </select>
                    </div>

                    <div class="mb-3">
                        <label for="to-level" class="form-label">
                            To Level Position
                        </label>
                        <select id="to-level"
                                class="form-select"
                                required>
                            <option value="">
                                Choose target level
                            </option>
                            <option value="FR1">
                                FR1 — Frontend Engineer 1
                            </option>
                            <option value="FR2">
                                FR2 — Frontend Engineer 2
                            </option>
                            <option value="FR3">
                                FR3 — Frontend Engineer 3
                            </option>
                            <option value="FR4">
                                FR4 — Frontend Engineer 4
                            </option>
                        </select>
                    </div>

                    <div class="mb-3">
                        <label for="progression-reason"
                               class="form-label">
                            Reason
                        </label>
                        <textarea id="progression-reason"
                                  class="form-control"
                                  rows="4"
                                  required></textarea>
                    </div>

                    <div class="d-flex gap-2">
                        <button type="submit"
                                class="btn btn-primary">
                            Submit
                        </button>

                        <button type="button"
                                id="cancel-progression-button"
                                class="btn btn-outline-secondary">
                            Cancel
                        </button>
                    </div>

                    <p id="progression-message"
                       class="small mt-3 mb-0"
                       aria-live="polite"></p>
                </form>
            </div>
        </div>
    `;

    document.getElementById("progression-form")
        .addEventListener("submit", (event) => {
            event.preventDefault();

            const fromLevel = document.getElementById("from-level").value;
            const toLevel = document.getElementById("to-level").value;
            const message = document.getElementById("progression-message");

            if (fromLevel === toLevel) {
                message.className = "small mt-3 mb-0 text-danger";
                message.textContent =
                    "Please choose a different target level.";
                return;
            }

            message.className = "small mt-3 mb-0 text-secondary";
            message.textContent =
                "Demo only: progression requests will be saved in a later milestone.";
        });

    document.getElementById("cancel-progression-button")
        .addEventListener("click", () => {
            container.innerHTML = "";
        });
}

function handleReviewSubmit(event) {
    event.preventDefault();

    document.getElementById("review-message").textContent =
        "Demo only: comments will be saved in a later milestone.";
}

function showGoalForm() {
    const container = document.getElementById("goal-form-container");

    container.innerHTML = `
        <div class="card border-0 rounded-4 shadow-sm mb-4">
            <div class="card-body p-4">
                <h3 class="h5 fw-bold mb-3">
                    Add a career goal
                </h3>

                <form id="new-goal-form">
                    <div class="mb-3">
                        <label for="goal-title" class="form-label">
                            Goal title
                        </label>
                        <input id="goal-title"
                               class="form-control"
                               placeholder="e.g. Learn SQL"
                               required>
                    </div>

                    <div class="mb-3">
                        <label for="goal-description"
                               class="form-label">
                            Description
                        </label>
                        <textarea id="goal-description"
                                  class="form-control"
                                  rows="2"
                                  placeholder="What do you want to achieve?"></textarea>
                    </div>

                    <div class="d-flex gap-2">
                        <button class="btn btn-primary"
                                type="submit">
                            Add goal
                        </button>

                        <button class="btn btn-outline-secondary"
                                id="cancel-goal-button"
                                type="button">
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;

    document.getElementById("new-goal-form")
        .addEventListener("submit", (event) => {
            event.preventDefault();

            const title = document.getElementById("goal-title").value.trim();
            const description = document.getElementById("goal-description").value.trim();

            if (!title) return;

            const goalCard = document.createElement("div");
            goalCard.className = "col-12 col-lg-6";

            const card = document.createElement("div");
            card.className = "card border-0 rounded-4 shadow-sm h-100";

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
            card.append(body);
            goalCard.append(card);

            document.getElementById("goals-list").append(goalCard);

            container.innerHTML = "";
        });

    document.getElementById("cancel-goal-button")
        .addEventListener("click", () => {
            container.innerHTML = "";
        });
}

async function handleLoginSubmit(event) {
    event.preventDefault();

    const message = document.getElementById("login-message");
    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;

    message.textContent = "Logging in…";

    try {
        const data = await RestClient.post("auth/login", { email, password });
        sessionStorage.setItem("careerpath_token", data.token);

        const user = await RestClient.get("auth/me");
        const canOpenAdmin = ["admin", "cto", "techlead"].includes(user.role);
        window.location.hash = canOpenAdmin ? "#admin" : "#profile";
    } catch (error) {
        message.textContent = error.message;
    }
}

async function handleRegisterSubmit(event) {
    event.preventDefault();

    const message = document.getElementById("register-message");
    const button = event.currentTarget.querySelector('button[type="submit"]');
    const payload = {
        first_name: document.getElementById("register-first-name").value.trim(),
        last_name: document.getElementById("register-last-name").value.trim(),
        email: document.getElementById("register-email").value.trim(),
        password: document.getElementById("register-password").value
    };

    button.disabled = true;
    message.textContent = "Creating account…";

    try {
        const data = await RestClient.post("auth/register", payload);

        sessionStorage.setItem("careerpath_token", data.token);
        window.location.hash = "#profile";
    } catch (error) {
        message.textContent = error.message;
    } finally {
        button.disabled = false;
    }
}

document.getElementById("logout-button")
    ?.addEventListener("click", () => {
        sessionStorage.removeItem("careerpath_token");
        window.location.hash = "#login";
    });

initRouter({ app, pageTitle, navLinks, onPageLoaded: initializePage });
