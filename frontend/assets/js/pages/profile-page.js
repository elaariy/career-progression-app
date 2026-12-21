const ProfilePage = {
    init: function () {
        ProfilePage.load();
    },

    load: function () {
        const fields = $("#profile-fields");
        $("#profile-skills").closest(".card").addClass("d-none");
        fields.text("Loading profile...");

        RestClient.get("auth/me", function (user) {
            ProfilePage.render(user);
        }, function (message) {
            fields.text(message);
        });
    },

    render: function (user) {
        const firstName = user.first_name || "";
        const lastName = user.last_name || "";
        $("#profile-name").text((firstName + " " + lastName).trim());
        $("#profile-initials").text((firstName.charAt(0) + lastName.charAt(0)).toUpperCase());

        const fields = $("#profile-fields").empty();
        [["Email", user.email], ["Experience", `${user.experience_years ?? 0} years`]].forEach(function (entry) {
            const field = document.createElement("div");
            field.className = "col-12 col-md-6";
            field.textContent = `${entry[0]}: ${entry[1] ?? ""}`;
            fields.append(field);
        });
    }
};