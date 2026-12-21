const Utils = {
    formData: function (formSelector) {
        const form = $(formSelector)[0];
        if (!form) return {};

        const data = Object.fromEntries(new FormData(form).entries());
        $(form).find(':checkbox[name]').each(function () {
            data[this.name] = this.checked;
        });
        return data;
    },

    progressBar: function (value, color, label) {
        const progress = Math.max(0, Math.min(100, Number(value) || 0));
        return `
            <div class="progress" role="progressbar" aria-label="${label || "Progress"}"
                 aria-valuenow="${progress}" aria-valuemin="0" aria-valuemax="100">
                <div class="progress-bar progress-${progress} ${color || ""}"></div>
            </div>
        `;
    },

    showNotification: function (message, type) {
        let notice = document.getElementById("app-notice");

        if (!notice) {
            notice = document.createElement("div");
            notice.id = "app-notice";
            notice.setAttribute("role", "alert");
            document.querySelector(".main-content")?.prepend(notice);
        }

        notice.className = `alert alert-${type || "info"} mb-3`;
        notice.textContent = message;
    },

    clearNotification: function () {
        $("#app-notice").addClass("d-none").text("");
    }
};