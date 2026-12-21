const LoginPage = {
    init: function () {
        $("#login-form").off("submit").on("submit", function (event) {
            event.preventDefault();

            const email = $("#login-email").val().trim();
            const password = $("#login-password").val();
            $("#login-message").text("Logging in...");

            RestClient.post("auth/login", { email: email, password: password }, function (response) {
                Auth.saveToken(response.token);
                $("#login-form")[0].reset();

                RestClient.get("auth/me", function (user) {
                    window.location.hash = Auth.isAdmin(user) ? "#admin" : "#profile";
                }, function (message) {
                    $("#login-message").text(message);
                });
            }, function (message) {
                $("#login-message").text(message);
            });
        });
    }
};