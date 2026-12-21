const AdminPage = {
    groups: {
        admin: ["users", "user-skills", "user-resources"],
        "admin-roles": ["roles"],
        "admin-career-path": ["career-types", "positions", "levels", "level-positions", "skills", "level-skills"],
        "admin-projects": ["projects", "project-users"],
        "admin-resources": ["resources"],
        "admin-progression": ["career-progressions", "progression-requests", "progression-comments"]
    },

    entities: {},
    current: null,
    canManage: false,
    requestId: 0,
    editor: null,

    init: function (page, viewer) {
        AdminPage.current = null;
        AdminPage.canManage = false;
        AdminPage.editor = AdminPage.createEditor();
        $("#admin-status").text("Loading...");

        function start(user) {
            AdminPage.canManage = Auth.isAdmin(user);
            if (page === "admin-dashboard") {
                AdminPage.loadDashboard();
                return;
            }

            const group = AdminPage.groups[page];
            if (group) AdminPage.renderTabs(group);
        }

        if (viewer) start(viewer);
        else RestClient.get("auth/me", start, function (message) { $("#admin-status").text(message); });
    },

    field: function (name, label, options) {
        return Object.assign({ name: name, label: label, kind: "text", required: true }, options || {});
    },

    reference: function (name, label, source, options) {
        return AdminPage.field(name, label, Object.assign({ kind: "reference", source: source }, options || {}));
    },

    notes: function (name, label, required) {
        return AdminPage.field(name, label, { kind: "textarea", required: Boolean(required) });
    },

    number: function (name, label, max) {
        return AdminPage.field(name, label, { kind: "number", min: 0, max: max, initial: 0 });
    },

    flag: function (name, label, initial, labels) {
        return AdminPage.field(name, label, { kind: "flag", initial: initial, labels: labels });
    },

    date: function (name, label, required) {
        return AdminPage.field(name, label, { kind: "date", required: Boolean(required) });
    },

    timestamp: function (name, label, omitOnCreate) {
        return AdminPage.field(name, label, { kind: "datetime-local", required: false, omitOnCreate: omitOnCreate !== false });
    },

    getEntities: function () {
        const field = AdminPage.field;
        const reference = AdminPage.reference;
        const notes = AdminPage.notes;
        const number = AdminPage.number;
        const flag = AdminPage.flag;
        const date = AdminPage.date;
        const timestamp = AdminPage.timestamp;
        const description = notes("description", "Description", false);
        const user = reference("user_id", "Employee", "users");
        const levelPosition = reference("level_position_id", "Position and level", "level-positions");

        return {
            users: {
                title: "Employees", singular: "Employee",
                label: function (row) { return `${row.first_name} ${row.last_name} (${row.email})`; },
                fields: [
                    field("first_name", "First name", { maxLength: 100 }),
                    field("last_name", "Last name", { maxLength: 100 }),
                    field("email", "Email", { kind: "email", maxLength: 255 }),
                    field("password", "Password", { kind: "password", minLength: 8 }),
                    reference("role_id", "Role", "roles"),
                    reference("career_type_id", "Career type", "career-types", { requiredOnCreate: true, required: false }),
                    reference("current_level_position_id", "Position and level", "level-positions", { requiredOnCreate: true, required: false, filterByCareerType: true }),
                    number("experience_years", "Years of experience"),
                    flag("is_active", "Status", 1, ["Inactive", "Active"])
                ]
            },
            roles: { title: "Roles", singular: "Role", fields: [field("name", "Name", { maxLength: 50 }), description] },
            "career-types": { title: "Career types", singular: "Career type", fields: [field("name", "Name", { maxLength: 100 }), description] },
            positions: {
                title: "Positions", singular: "Position",
                fields: [field("name", "Name", { maxLength: 100 }), reference("career_type_id", "Career type", "career-types"), description]
            },
            levels: {
                title: "Levels", singular: "Level",
                fields: [field("name", "Name", { maxLength: 50 }), field("level_code", "Code", { maxLength: 10 }), description]
            },
            "level-positions": {
                title: "Position levels", singular: "Position level",
                label: function (row, catalogs) {
                    return `${AdminPage.recordName("positions", row.position_id, catalogs)} — ${AdminPage.recordName("levels", row.level_id, catalogs)}`;
                },
                fields: [reference("position_id", "Position", "positions"), reference("level_id", "Level", "levels")]
            },
            skills: { title: "Skills", singular: "Skill", fields: [field("name", "Name", { maxLength: 150 }), description] },
            "level-skills": {
                title: "Level skills", singular: "Level skill",
                fields: [reference("level_id", "Level", "levels"), reference("skill_id", "Skill", "skills")]
            },
            resources: {
                title: "Learning resources", singular: "Resource",
                fields: [field("title", "Title", { maxLength: 200 }), description, field("url", "URL", { kind: "url", required: false, maxLength: 500 })]
            },
            "user-skills": {
                title: "Employee skills", singular: "Employee skill",
                fields: [user, reference("skill_id", "Skill", "skills"), number("progress_percent", "Progress (%)", 100),
                    flag("is_completed", "Completed", 0, ["No", "Yes"]), timestamp("last_updated_at", "Last update", false)]
            },
            "user-resources": {
                title: "Employee resources", singular: "Employee resource",
                fields: [user, reference("resource_id", "Resource", "resources"), timestamp("saved_at", "Saved at")]
            },
            projects: {
                title: "Projects", singular: "Project",
                fields: [field("name", "Name", { maxLength: 200 }), description, date("start_date", "Start date", false),
                    date("end_date", "End date", false), field("status", "Status", { maxLength: 30, initial: "planned" })]
            },
            "project-users": {
                title: "Project members", singular: "Project member",
                label: function (row, catalogs) {
                    return `${AdminPage.recordName("projects", row.project_id, catalogs)} — ${AdminPage.recordName("users", row.user_id, catalogs)}`;
                },
                fields: [reference("project_id", "Project", "projects"), user, timestamp("joined_at", "Joined at")]
            },
            "career-progressions": {
                title: "Career history", singular: "Career record",
                fields: [user, levelPosition, date("start_date", "Start date", true), date("end_date", "End date", false), notes("notes", "Notes", false)]
            },
            "progression-requests": {
                title: "Progression requests", singular: "Progression request",
                label: function (row, catalogs) { return `#${row.id} — ${AdminPage.recordName("users", row.user_id, catalogs)}`; },
                fields: [user, reference("from_level_position_id", "From position and level", "level-positions"),
                    reference("to_level_position_id", "To position and level", "level-positions"),
                    field("status", "Status", { maxLength: 20, initial: "pending" }), notes("reason", "Reason", false),
                    timestamp("requested_at", "Requested at"), reference("reviewed_by", "Reviewed by", "users", { required: false }),
                    timestamp("reviewed_at", "Reviewed at", false)]
            },
            "progression-comments": {
                title: "Progression comments", singular: "Progression comment",
                fields: [reference("progression_request_id", "Progression request", "progression-requests"), user, notes("comment", "Comment", true)]
            }
        };
    },

    renderTabs: function (group) {
        const tabs = $("#admin-entity-tabs").empty();
        group.forEach(function (endpoint, index) {
            const entity = AdminPage.getEntities()[endpoint];
            const button = document.createElement("button");
            button.type = "button";
            button.className = "nav-link" + (index === 0 ? " active" : "");
            button.textContent = entity.title;
            $(button).off("click").on("click", function () {
                tabs.children().removeClass("active");
                $(button).addClass("active");
                AdminPage.load(endpoint);
            });
            tabs.append(button);
        });

        if (group.length === 1) tabs.prop("hidden", true);
        AdminPage.editor.bindTableEvents();
        AdminPage.load(group[0]);
    },

    loadDashboard: function () {
        const root = $("#admin-overview").empty().prop("hidden", false);
        const status = $("#admin-status").text("Loading...");
        const summaries = [["users", "Employees"], ["projects", "Projects"], ["skills", "Skills"], ["progression-requests", "Progression requests"]];
        let remaining = summaries.length;

        summaries.forEach(function (summary) {
            RestClient.get(summary[0], function (records) {
                AdminPage.renderSummary(root, summary[1], records.length);
                remaining -= 1;
                if (remaining === 0) status.text("");
            }, function () {
                AdminPage.renderSummary(root, summary[1], "Unavailable");
                remaining -= 1;
                if (remaining === 0) status.text("");
            });
        });
    },

    renderSummary: function (root, title, value) {
        const column = document.createElement("div");
        column.className = "col-12 col-sm-6 col-xl-3";
        const box = document.createElement("div");
        box.className = "border rounded-3 p-3 h-100";
        const heading = document.createElement("h2");
        heading.className = "h6";
        heading.textContent = title;
        const count = document.createElement("p");
        count.className = "mb-0 fw-bold";
        count.textContent = value;
        box.append(heading, count);
        column.append(box);
        root.append(column);
    },

    load: function (endpoint, successMessage) {
        const entity = AdminPage.getEntities()[endpoint];
        const requestId = ++AdminPage.requestId;
        $("#admin-overview").prop("hidden", true);
        $("#admin-records").prop("hidden", false);
        $("#admin-entity-title").text(entity.title);
        $("#admin-status").text("Loading records...");
        $("#admin-search").val("").prop("disabled", true);
        $("#admin-add").prop("hidden", !AdminPage.canManage).text("Add " + entity.singular);
        $("#admin-head, #admin-body").empty();

        AdminPage.loadEntity(endpoint, requestId, successMessage);
    },

    loadEntity: function (endpoint, requestId, successMessage) {
        RestClient.get(endpoint, function (rows) {
            const entity = AdminPage.getEntities()[endpoint];
            const dependencies = new Set([endpoint]);

            function includeReferences(path) {
                AdminPage.getEntities()[path].fields.forEach(function (field) {
                    if (field.kind === "reference" && !dependencies.has(field.source)) {
                        dependencies.add(field.source);
                        if (["level-positions", "progression-requests"].includes(field.source)) includeReferences(field.source);
                    }
                });
            }

            includeReferences(endpoint);
            const sources = Array.from(dependencies).filter(function (path) { return path !== endpoint; });
            const catalogs = new Map();
            catalogs.set(endpoint, new Map(rows.map(function (row) { return [String(row.id), row]; })));
            AdminPage.loadReferences(sources, 0, catalogs, function () {
                if (requestId !== AdminPage.requestId || !$("#admin-records").length) return;
                const columns = entity.fields.filter(function (field) { return field.kind !== "password"; });
                AdminPage.current = { endpoint: endpoint, rows: rows, columns: columns, catalogs: catalogs };
                AdminPage.render();
                $("#admin-search").prop("disabled", false);
                $("#admin-add").prop("hidden", !AdminPage.canManage);
                $("#admin-status").text(successMessage || (rows.length ? "" : "No records found."));
            });
        }, function (message) {
            if (requestId === AdminPage.requestId) $("#admin-status").text(message);
        });
    },

    loadReferences: function (sources, index, catalogs, onComplete) {
        if (index >= sources.length) {
            onComplete();
            return;
        }

        RestClient.get(sources[index], function (rows) {
            catalogs.set(sources[index], new Map(rows.map(function (row) { return [String(row.id), row]; })));
            AdminPage.loadReferences(sources, index + 1, catalogs, onComplete);
        }, function () {
            AdminPage.loadReferences(sources, index + 1, catalogs, onComplete);
        });
    },

    render: function () {
        const state = AdminPage.current;
        if (!state) return;

        const query = $("#admin-search").val().trim().toLowerCase();
        const head = $("#admin-head").empty();
        const body = $("#admin-body").empty();
        const header = document.createElement("tr");
        const headings = state.columns.map(function (field) { return field.label; });
        if (AdminPage.canManage) headings.push("Actions");

        headings.forEach(function (label) {
            const cell = document.createElement("th");
            cell.scope = "col";
            cell.textContent = label;
            header.append(cell);
        });
        head.append(header);

        state.rows.forEach(function (record) {
            const values = state.columns.map(function (field) {
                const value = record[field.name];
                if (field.kind === "reference") return AdminPage.recordName(field.source, value, state.catalogs);
                if (field.kind === "flag" && value != null) return field.labels[Number(value)] ?? value;
                return value ?? "—";
            });
            if (query && !values.join(" ").toLowerCase().includes(query)) return;

            const row = document.createElement("tr");
            values.forEach(function (value) {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.append(cell);
            });

            if (AdminPage.canManage) {
                const actions = document.createElement("div");
                actions.className = "d-flex gap-2";
                const edit = AdminPage.button("Edit", "btn-outline-primary", "btn-edit");
                const remove = AdminPage.button("Delete", "btn-outline-danger", "btn-delete");
                edit.dataset.id = record.id;
                remove.dataset.id = record.id;
                actions.append(edit, remove);
                const cell = document.createElement("td");
                cell.append(actions);
                row.append(cell);
            }

            body.append(row);
        });

        if (!body.children.length) $("#admin-status").text("No records found.");
    },

    button: function (label, styleClass, actionClass) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "btn btn-sm " + styleClass + " " + actionClass;
        button.textContent = label;
        return button;
    },

    recordName: function (endpoint, id, catalogs) {
        if (id === null || id === undefined || id === "") return "—";
        const row = catalogs.get(endpoint)?.get(String(id));
        if (!row) return "#" + id;
        const entity = AdminPage.getEntities()[endpoint];
        return entity.label ? entity.label(row, catalogs) : row.name || row.title || "#" + id;
    },

    save: function (endpoint, record, payload, onSuccess, onError) {
        const success = function (saved) {
            if (onSuccess) onSuccess(saved);
            AdminPage.load(endpoint, "Record saved.");
        };
        const error = function (message) {
            if (onError) onError(message);
        };

        if (record) RestClient.put(endpoint + "/" + record.id, payload, success, error);
        else RestClient.post(endpoint, payload, success, error);
    },

    remove: function (id, button) {
        const state = AdminPage.current;
        const record = state.rows.find(function (row) { return String(row.id) === String(id); });
        if (!record || !window.confirm("Delete this " + AdminPage.getEntities()[state.endpoint].singular.toLowerCase() + "?")) return;

        button.disabled = true;
        RestClient.delete(state.endpoint + "/" + record.id, function () {
            AdminPage.load(state.endpoint, "Record deleted.");
        }, function (message) {
            $("#admin-status").text(message);
            button.disabled = false;
        });
    },

    createEditor: function () {
        const dialog = $("#admin-editor")[0];
        const form = $("#admin-editor-form");
        const fields = $("#admin-editor-fields");
        const status = $("#admin-editor-status");
        const cancel = $("#admin-editor-cancel");
        const save = $("#admin-editor-save");

        cancel.off("click").on("click", function () { dialog.close(); });
        $(dialog).off("cancel").on("cancel", function (event) {
            if (save.prop("disabled")) event.preventDefault();
        });
        $(dialog).off("close").on("close", function () { fields.empty(); });

        return {
            bindTableEvents: function () {
                $("#admin-search").off("input").on("input", AdminPage.render);
                $("#admin-add").off("click").on("click", function () {
                    if (AdminPage.current) AdminPage.openEditor(AdminPage.current.endpoint, null);
                });
                $("#admin-body").off("click")
                    .on("click", ".btn-edit", function () {
                        const state = AdminPage.current;
                        const record = state.rows.find(function (row) { return String(row.id) === String(this.dataset.id); }.bind(this));
                        if (record) AdminPage.openEditor(state.endpoint, record);
                    })
                    .on("click", ".btn-delete", function () {
                        AdminPage.remove(this.dataset.id, this);
                    });
            }
        };
    },

    openEditor: function (endpoint, record) {
        const entity = AdminPage.getEntities()[endpoint];
        const catalogs = AdminPage.current.catalogs;
        const dialog = $("#admin-editor")[0];
        const form = $("#admin-editor-form");
        const fields = $("#admin-editor-fields");
        const title = $("#admin-editor-title");
        const status = $("#admin-editor-status");
        const cancel = $("#admin-editor-cancel");
        const saveButton = $("#admin-editor-save");
        const controls = new Map();

        title.textContent = `${record ? "Edit" : "Add"} ${entity.singular}`;
        status.text("");
        fields.empty().prop("disabled", false);
        saveButton.prop("disabled", false);
        cancel.prop("disabled", false);

        entity.fields.forEach(function (field) {
            const group = document.createElement("div");
            group.className = field.kind === "textarea" ? "col-12" : "col-md-6";
            const label = document.createElement("label");
            const tag = ["reference", "flag"].includes(field.kind) ? "select" : field.kind === "textarea" ? "textarea" : "input";
            const input = document.createElement(tag);
            input.name = field.name;
            input.id = "admin-field-" + field.name;
            input.required = field.kind === "password" ? !record
                : Boolean(field.required || (!record && field.requiredOnCreate));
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
        });

        function fillReference(field, value) {
            const input = controls.get(field.name);
            input.replaceChildren(new Option(input.required ? "Select an option" : "None", ""));
            const source = catalogs.get(field.source);

            if (!source) {
                if (value) input.add(new Option("#" + value, value));
                input.value = value || "";
                return;
            }

            const careerType = controls.get("career_type_id")?.value;
            source.forEach(function (row) {
                if (field.filterByCareerType) {
                    const position = catalogs.get("positions")?.get(String(row.position_id));
                    if (String(position?.career_type_id) !== careerType && String(row.id) !== String(value)) return;
                }
                input.add(new Option(AdminPage.recordName(field.source, row.id, catalogs), row.id));
            });
            input.value = value || "";
        }

        entity.fields.forEach(function (field) {
            const input = controls.get(field.name);
            const value = record?.[field.name] ?? field.initial ?? "";
            if (field.kind === "reference") fillReference(field, value);
            else if (field.kind === "datetime-local" && value) input.value = String(value).replace(" ", "T").slice(0, 16);
            else if (field.kind !== "password") input.value = value;
        });

        const positionField = entity.fields.find(function (field) { return field.filterByCareerType; });
        if (positionField) {
            $(controls.get("career_type_id")).off("change").on("change", function () {
                fillReference(positionField, "");
            });
        }

        form.off("submit").on("submit", function (event) {
            event.preventDefault();
            const payload = {};

            entity.fields.forEach(function (field) {
                const input = controls.get(field.name);
                let value = ["text", "textarea", "url", "email"].includes(field.kind) ? input.value.trim() : input.value;
                if (field.kind === "password" && !value) return;
                if (field.kind === "datetime-local") {
                    if (!value && (!record || field.omitOnCreate)) return;
                    if (value) value = value.replace("T", " ") + ":00";
                }
                if (value === "") value = null;
                else if (["reference", "number", "flag"].includes(field.kind)) value = Number(value);
                payload[field.name] = value;
            });

            fields.prop("disabled", true);
            saveButton.prop("disabled", true);
            cancel.prop("disabled", true);
            status.text("Saving...");

            AdminPage.save(endpoint, record, payload, function () {
                dialog.close();
            }, function (message) {
                status.text(message);
                fields.prop("disabled", false);
                saveButton.prop("disabled", false);
                cancel.prop("disabled", false);
            });
        });

        dialog.showModal();
    }
};

AdminPage.entities = AdminPage.getEntities();