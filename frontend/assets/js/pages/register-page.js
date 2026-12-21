const RegisterPage = {
    init: function () {
        $("#register-form").off("submit").on("submit", function (event) {
            event.preventDefault();

            const form = this;
            const button = $(form).find('button[type="submit"]');
            const message = $("#register-message");
            const user = {
                first_name: $("#register-first-name").val().trim(),
                last_name: $("#register-last-name").val().trim(),
                email: $("#register-email").val().trim(),
                password: $("#register-password").val()
            };

            button.prop("disabled", true);
            message.text("Creating account...");

            RestClient.post("auth/register", user, function (response) {
                Auth.saveToken(response.token);
                form.reset();
                window.location.hash = "#profile";
                button.prop("disabled", false);
            }, function (errorMessage) {
                message.text(errorMessage);
                button.prop("disabled", false);
            });
        });
    }
};