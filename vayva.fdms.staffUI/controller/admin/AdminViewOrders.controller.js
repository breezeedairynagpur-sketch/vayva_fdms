
sap.ui.define([
    "../BaseController",
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
], function (BaseController,Controller, JSONModel, MessageToast, MessageBox) {
    "use strict";

    return BaseController.extend(
        "vayvaFDMSStaffUI.controller.admin.AdminViewOrders",
        {

            onInit: function () {
                this._search = "";
                this._status = "";
                this._paymentMethod = "";

                this.getView().setModel(
                    new JSONModel({
                        orders: [],
                        ordersCount: 0,
                        status: "",
                        paymentMethod: ""
                    }),
                    "viewModel"
                );

                this._loadOrders();
            let bLoggedIn = this.setUpdateLoginUIFlag();
                if (!bLoggedIn) {
                    this.getOwnerComponent().getRouter().navTo("home");
                }
                var oRouter = this.getOwnerComponent().getRouter();		
                oRouter.getRoute("AdminViewOrders").attachPatternMatched(this._onRouteMatched, this);
            },
            _onRouteMatched:function(){
                let bLoggedIn = this.setUpdateLoginUIFlag();
                if (!bLoggedIn) {
                    this.getOwnerComponent().getRouter().navTo("home");
                }
            },

            _getUser: function () {
                return JSON.parse(
                    localStorage.getItem("userDetail") || "{}"
                );
            },

            _loadOrders: async function () {
                try {
                    const params = new URLSearchParams();

                    if (this._search) {
                        params.append("search", this._search);
                    }

                    if (this._status) {
                        params.append("status", this._status);
                    }

                    if (this._paymentMethod) {
                        params.append("paymentMethod", this._paymentMethod);
                    }

                    const url =
                        "/api/manage-order-cash/admin/orders?" +
                        params.toString();

                    const response = await fetch(url, {
                        method: "GET",
                        headers: {
                            "Content-Type": "application/json"
                        }
                    });

                    const result = await response.json();

                    if (!response.ok || result.success === false) {
                        throw new Error(
                            result.message || "Unable to load orders"
                        );
                    }

                    const data = Array.isArray(result)
                        ? result
                        : (result.data || result.orders || []);

                    const model = this.getView().getModel("viewModel");

                    model.setProperty("/orders", data);
                    model.setProperty("/ordersCount", data.length);

                } catch (error) {
                    MessageBox.error(error.message);
                }
            },

            onSearch: function (event) {
                this._search = event.getParameter("newValue") || "";
                this._loadOrders();
            },

            onFilterChange: function () {
                const model = this.getView().getModel("viewModel");

                this._status = model.getProperty("/status") || "";
                this._paymentMethod =
                    model.getProperty("/paymentMethod") || "";

                this._loadOrders();
            },

            onRefresh: function () {
                this._loadOrders();
                MessageToast.show("Orders refreshed");
            },

            onOrderPress: function (event) {
                const item = event.getSource();
                const context = item.getBindingContext("viewModel");
                const order = context.getObject();

                this.getOwnerComponent().getRouter().navTo(
                    "AdminOrderDetails",
                    {
                        id: order.id
                    }
                );
            },

            onNavBack: function () {
                history.go(-1);
            }

        }
    );
});
