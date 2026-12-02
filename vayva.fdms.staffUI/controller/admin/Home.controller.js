sap.ui.define([
    "../BaseController",
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
], function (BaseController,
    Controller,
    JSONModel,
    MessageToast,
    MessageBox
) {
    "use strict";

    return BaseController.extend(
        "vayvaFDMSStaffUI.controller.admin.Home",
        {

            onInit: function () {

                this.getView().setModel(
                    new JSONModel({
                        overview: {
                            totalUsers: 0,
                            totalOrders: 0,
                            activeOrders: 0,
                            deliveredOrders: 0,
                            onlinePayments: 0,
                            codCollected: 0,
                            totalRevenue: 0,
                            totalProducts: 0
                        },
                        recentOrders: []
                    }),
                    "adminDashboard"
                );

                this.loadDashboard();

                

                let bLoggedIn = this.setUpdateLoginUIFlag();
                if (!bLoggedIn) {
                    this.getOwnerComponent().getRouter().navTo("home");
                }
                var oRouter = this.getOwnerComponent().getRouter();		
                oRouter.getRoute("admin").attachPatternMatched(this._onRouteMatched, this);
            },
            _onRouteMatched:function(){
                let bLoggedIn = this.setUpdateLoginUIFlag();
                if (!bLoggedIn) {
                    this.getOwnerComponent().getRouter().navTo("home");
                }
            },


            _api: function (path) {
                return "/api/manage-order-cash" + path;
            },

            _request: async function (url, options) {

                options = options || {};

                const response = await fetch(url, {
                    ...options,
                    headers: {
                        "Content-Type": "application/json",
                        ...(options.headers || {})
                    }
                });

                const result = await response.json();

                if (!response.ok || result.success === false) {
                    throw new Error(
                        result.message || "Request failed"
                    );
                }

                return result;
            },

            _getStatusState: function (status) {

                switch (
                    String(status || "").toLowerCase()
                ) {

                    case "delivered":
                        return "Success";

                    case "out_for_delivery":
                    case "processing":
                    case "picked_up":
                    case "accepted":
                        return "Information";

                    case "rejected":
                    case "cancelled":
                    case "returned":
                    case "payment_failed":
                        return "Error";

                    case "order_placed":
                    case "confirmed":
                    case "ready_for_dispatch":
                    case "assigned":
                    case "delivery_attempted":
                    case "rescheduled":
                        return "Warning";

                    default:
                        return "None";
                }
            },

            loadDashboard: async function () {

                try {

                    const result = await this._request(
                        this._api("/admin/dashboard")
                    );

                    const data = result.data || result;

                    const recentOrders = (
                        data.recentOrders || []
                    ).map(function (order) {

                        const customerName =
                            order.contact_name ||
                            [
                                order.first_name,
                                order.last_name
                            ]
                                .filter(Boolean)
                                .join(" ") ||
                            "Customer";

                        return {
                            ...order,
                            customerName: customerName,
                            statusState: this._getStatusState(
                                order.order_status
                            )
                        };

                    }.bind(this));

                    this.getView()
                        .getModel("adminDashboard")
                        .setData({
                            overview: data.overview || {},
                            recentOrders: recentOrders
                        });

                } catch (error) {

                    console.error(
                        "Admin dashboard error:",
                        error
                    );

                    MessageBox.error(
                        error.message ||
                        "Failed to load admin dashboard"
                    );
                }
            },

            onRefresh: function () {

                this.loadDashboard();

                MessageToast.show(
                    "Dashboard refreshed"
                );
            }

        }
    );
});