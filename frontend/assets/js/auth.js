const Auth = {
    saveToken: function (token) {
        localStorage.setItem(Constants.TOKEN_KEY, token);
    },

    getToken: function () {
        return localStorage.getItem(Constants.TOKEN_KEY);
    },

    getUser: function () {
        const token = Auth.getToken();
        if (!token) return null;

        try {
            const payloadPart = token.split(".")[1];
            if (!payloadPart) throw new Error("Malformed token.");

            const base64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
            const bytes = Uint8Array.from(atob(base64), function (character) {
                return character.charCodeAt(0);
            });
            const payload = JSON.parse(new TextDecoder().decode(bytes));

            if (!payload.user || !Number.isFinite(payload.exp)) {
                throw new Error("Invalid token payload.");
            }

            if (payload.exp * 1000 <= Date.now()) {
                Auth.clear();
                return null;
            }

            return payload.user;
        } catch (error) {
            Auth.clear();
            return null;
        }
    },

    isAdmin: function (user) {
        const currentUser = user || Auth.getUser();
        return currentUser !== null && currentUser.role === Constants.ADMIN_ROLE;
    },

    clear: function () {
        localStorage.removeItem(Constants.TOKEN_KEY);
    },

    logout: function () {
        Auth.clear();
        window.location.hash = "#login";
    }
};