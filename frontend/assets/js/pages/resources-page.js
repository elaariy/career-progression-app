const ResourcesPage = {
    resources: [],

    init: function () {
        $("#learning-video-form").off("submit").on("submit", ResourcesPage.searchVideos);
        ResourcesPage.load();
    },

    load: function () {
        $("#resources-status").text("Loading resources...");
        RestClient.get("resources", function (resources) {
            ResourcesPage.resources = resources;
            ResourcesPage.render(resources);
        }, function (message) {
            $("#resources-status").text(message);
        });
    },

    render: function (resources) {
        const list = $("#resources-list").empty();
        $("#resources-status").text(resources.length ? "" : "No learning resources are available.");

        resources.forEach(function (resource) {
            const column = document.createElement("div");
            column.className = "col-12 col-md-6 col-xl-4";
            const card = document.createElement("div");
            card.className = "card border-0 rounded-4 shadow-sm h-100";
            const body = document.createElement("div");
            body.className = "card-body p-4";
            const title = document.createElement("h5");
            title.className = "fw-bold";
            title.textContent = resource.title || "Untitled resource";
            const description = document.createElement("p");
            description.className = "text-secondary";
            description.textContent = resource.description || "No description available.";
            body.append(title, description);

            if (resource.url) {
                try {
                    const url = new URL(resource.url, window.location.origin);
                    if (url.protocol === "http:" || url.protocol === "https:") {
                        const link = document.createElement("a");
                        link.href = url.href;
                        link.target = "_blank";
                        link.rel = "noopener noreferrer";
                        link.textContent = "Explore resource ↗";
                        body.append(link);
                    }
                } catch (error) {
                    const invalidUrl = document.createElement("p");
                    invalidUrl.className = "small text-secondary mb-0";
                    invalidUrl.textContent = "Resource link unavailable.";
                    body.append(invalidUrl);
                }
            }

            card.append(body);
            column.append(card);
            list.append(column);
        });
    },

    searchVideos: function (event) {
        event.preventDefault();
        const query = $("#learning-video-form [name='query']").val().trim();
        const results = $("#learning-video-results").empty();
        const status = $("#learning-video-status");
        const button = $("#learning-video-form button[type='submit']");

        if (query.length < 2) {
            status.text("Enter at least two characters.");
            return;
        }

        button.prop("disabled", true);
        status.text("Searching for tutorials...");

        RestClient.get("learning-videos?" + new URLSearchParams({ q: query }).toString(), function (videos) {
            videos.forEach(function (video) {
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
            });

            status.text(videos.length ? "" : "No tutorials found.");
            button.prop("disabled", false);
        }, function (message) {
            status.text(message);
            button.prop("disabled", false);
        });
    }
};