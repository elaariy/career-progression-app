const apiBaseUrl = new URL("../../../backend/", import.meta.url);
const tokenKey = "careerpath_token";

function request(path, method = "GET", payload) {
    const token = sessionStorage.getItem(tokenKey);

    return new Promise((resolve, reject) => {
        window.jQuery.ajax({
            url: new URL(path, apiBaseUrl).href,
            method,
            contentType: "application/json",
            dataType: "json",
            data: payload === undefined ? undefined : JSON.stringify(payload),

            beforeSend(xhr) {
                if (token) {
                    xhr.setRequestHeader("Authorization", "Bearer " + token);
                }
            },

            success: resolve,

            error(xhr) {
                const publicAuth = path === "auth/login" || path === "auth/register";

                if (xhr.status === 401 && !publicAuth) {
                    sessionStorage.removeItem(tokenKey);
                    window.location.hash = "#login";
                    reject(new Error("Please log in again."));
                    return;
                }

                const messages = {
                    0: "Could not connect to the server.",
                    403: "You do not have permission to do this."
                };

                reject(new Error(
                    xhr.responseJSON?.error || messages[xhr.status] || "The request failed."
                ));
            }
        });
    });
}

export const RestClient = {
    request,
    get: (path) => request(path),
    post: (path, payload) => request(path, "POST", payload),
    put: (path, payload) => request(path, "PUT", payload),
    delete: (path) => request(path, "DELETE")
};