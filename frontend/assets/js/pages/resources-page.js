const ResourcesPage = {
    resources: [
        {
            category: "Development", badge: "resource-badge",
            title: "Learn Laravel With: Laracasts",
            description: "A new era of web development is here. Laravel, AI, agents... we gotcha!",
            url: "https://laracasts.com/path"
        },
        {
            category: "PHP", badge: "text-bg-success", title: "FlightPHP",
            description: "Learn FlightPHP from its official documentation.",
            url: "https://docs.flightphp.com/en/v3/"
        },
        {
            category: "Design", badge: "text-bg-warning", title: "Bootstrap Docs",
            description: "Learn responsive layouts and reusable interface components.",
            url: "https://getbootstrap.com/docs/"
        }
    ],

    init: function () {
        ResourcesPage.render(ResourcesPage.resources);
        $("#learning-video-form").off("submit").on("submit", ResourcesPage.searchVideos);
    },

    render: function (resources) {
        $("#resources-list").html(resources.map(function (resource) {
            return `<div class="col-12 col-md-6 col-xl-4">
                <div class="card border-0 rounded-4 shadow-sm h-100">
                    <div class="card-body p-4">
                        <span class="badge mb-3 ${resource.badge}">${resource.category}</span>
                        <h5 class="fw-bold">${resource.title}</h5>
                        <p class="text-secondary">${resource.description}</p>
                        <a href="${resource.url}" target="_blank" rel="noopener noreferrer">Explore resource ↗</a>
                    </div>
                </div>
            </div>`;
        }).join(""));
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