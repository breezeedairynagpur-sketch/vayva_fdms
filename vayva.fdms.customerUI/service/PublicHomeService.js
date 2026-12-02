sap.ui.define(["vayvaFDMSCustomerUI/util/Util"], function (Util) {
    "use strict";
    return {
        getHome: async function () {
            const response = await fetch(Util.API.PUBLIC_HOME, {
                method: "GET",
                credentials: "include",
                headers: { "Accept": "application/json" }
            });
            let payload = {};
            try { payload = await response.json(); } catch (e) {}
            if (!response.ok || payload.success === false) {
                throw new Error(payload.message || "Could not load homepage information.");
            }
            return payload.data || {};
        }
    };
});