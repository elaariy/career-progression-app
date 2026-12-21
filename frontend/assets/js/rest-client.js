const RestClient = {
    request: function (method, url, data, onSuccess, onError) {
        $.ajax({
            url: Constants.API_BASE_URL + url,
            type: method,
            contentType: "application/json",
            dataType: "json",
            data: data ? JSON.stringify(data) : undefined,

            beforeSend: function (xhr) {
                const token = Auth.getToken();
                if (token) xhr.setRequestHeader("Authorization", "Bearer " + token);
            },

            success: function (response) {
                if (onSuccess) onSuccess(response);
            },

            error: function (xhr) {
                RestClient.handleError(xhr, url, onError);
            }
        });
    },

    get: function (url, onSuccess, onError) {
        RestClient.request("GET", url, null, onSuccess, onError);
    },

    post: function (url, data, onSuccess, onError) {
        RestClient.request("POST", url, data, onSuccess, onError);
    },

    put: function (url, data, onSuccess, onError) {
        RestClient.request("PUT", url, data, onSuccess, onError);
    },

    delete: function (url, onSuccess, onError) {
        RestClient.request("DELETE", url, null, onSuccess, onError);
    },

    handleError: function (xhr, url, onError) {
        const response = xhr.responseJSON || {};
        const responseMessage = response.error || response.message;
        const isLoginRequest = url.split("?")[0] === "auth/login";
        let message = responseMessage || "The request could not be completed.";

        if (xhr.status === 0) {
            message = "Cannot reach the server. Check your connection and try again.";
        } else if (xhr.status === 400) {
            message = responseMessage || "Please check the submitted information.";
        } else if (xhr.status === 401 && !isLoginRequest) {
            Auth.clear();
            Utils.showNotification("Your session has expired. Please log in again.", "warning");
            window.location.hash = "#login";
            return;
        } else if (xhr.status === 403) {
            message = responseMessage || "You do not have permission to do this.";
            Utils.showNotification("You do not have permission to do this.", "danger");
        } else if (xhr.status === 404) {
            message = responseMessage || "The requested record was not found.";
        } else if (xhr.status >= 500) {
            message = "The server encountered a problem. Please try again later.";
        }

        if (onError) {
            onError(message, xhr);
        } else {
            Utils.showNotification(message, xhr.status === 403 ? "danger" : "warning");
        }
    }
};