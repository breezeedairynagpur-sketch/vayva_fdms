sap.ui.define([
    "./BaseController",
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "vayvaFDMSCustomerUI/util/MapHelper"
], function (BaseController, Controller, JSONModel, MessageToast, MessageBox, MapHelper) {
    "use strict";

    return BaseController.extend("vayvaFDMSCustomerUI.controller.customerCheckout", {


        onInit: function () {
            this.getView().byId("idCustomerCheckoutContainer").setVisible(false);
            var oSessionUser = this.getSession()?.user;
            this._customer = oSessionUser;

            var oRouter = this.getOwnerComponent().getRouter();

            var oRoute = oRouter.getRoute("customerCheckout");

            oRoute.attachPatternMatched(
                this._onRouteMatched,
                this
            );

        },
        _onRouteMatched: async function (oEvent) {

            
             let bLoggedIn = this.setUpdateLoginUIFlag();
                if (!bLoggedIn) {
                    this.getOwnerComponent().getRouter().navTo("home");
                }


            var aCart = this.getCustomerCart();
            if (!aCart || aCart.length === 0) {
            this.getView().byId("idCustomerCheckoutContainer").setVisible(false);
                this.getOwnerComponent()
                    .getRouter()
                    .navTo("home", {}, true);

                return;
            }
            else{
                this.getView().byId("idCustomerCheckoutContainer").setVisible(true);
            }
            await this._setModels();

        },
        _setModels: async function () {

            var oAddress = await this.getAddress();

            var oCheckoutModel = new JSONModel({
                step: 1,

                couponCode: "",
                couponDiscount: 0,

                subtotal: 0,
                deliveryCharge: 0,
                codCharge: 0,
                total: 0,

                freeDeliveryApplied: false,
                minimumOrderAmount: 0,
                maximumOrderAmount: null,

                availablePaymentMethods: {
                    cod: true,
                    online: true
                },

                makeDefaultAddress: false,

                paymentIndex: 0,
                paymentMethod: "cod",

                address: oAddress,

                order: {
                    order_id: "",
                    order_number: "",
                    order_status: "",
                    payment_status: "",
                    payment_method: "",
                    payment_transaction_id: "",
                    grand_total: 0,
                    paid_amount: 0,
                    payment_due_amount: 0
                }
            });

            this.getView().setModel(oCheckoutModel, "checkout");

            this.getView().setModel(
                new JSONModel([]),
                "cart"
            );

            await this._refreshCheckoutSummary("");
        },
        _setModelsBK1: async function () {

            var oAddress = await this.getAddress();

            var oCheckoutModel = new JSONModel({
                step: 1,

                couponCode: "",
                couponDiscount: 0,

                subtotal: 0,
                deliveryCharge: 0,
                total: 0,

                makeDefaultAddress: false,

                paymentIndex: 0,
                paymentMethod: "cod",

                address: oAddress,

                order: {
                    order_id: "",
                    order_number: "",
                    order_status: "",
                    payment_status: "",
                    payment_method: "",
                    payment_transaction_id: "",
                    grand_total: 0,
                    paid_amount: 0,
                    payment_due_amount: 0
                }
            });

            this.getView().setModel(oCheckoutModel, "checkout");

            this.getView().setModel(
                new JSONModel([]),
                "cart"
            );

            await this._refreshCheckoutSummary("");
        },
        _setModelsBK: async function () {

            var oAddress = await this.getAddress();

            var oCheckoutModel = new JSONModel({
                step: 1,

                couponCode: "",
                couponDiscount: 0,

                subtotal: 0,
                deliveryCharge: 0,
                total: 0,

                makeDefaultAddress: false,

                paymentIndex: 0,
                paymentMethod: "cod",

                address: oAddress,

                order: {
                    order_number: "",
                    order_status: "",
                    payment_status: "",
                    payment_method: ""
                }
            });

            this.getView().setModel(oCheckoutModel, "checkout");

            // Get existing cart
            var oCartData = this.getCustomerCart();

            if (oCartData instanceof JSONModel) {
                oCartData = oCartData.getData();
            }

            if (!Array.isArray(oCartData)) {
                oCartData = [];
            }

            this.getView().setModel(
                new JSONModel([]),
                "cart"
            );

            // Call backend checkout API
            await this._refreshCheckoutSummary("");

        },
        _refreshCheckoutSummary: function (sCouponCode) {

            var that = this;

            var aCart = this.getCustomerCart();

            var oCheckoutModel = this.getView()
                .getModel("checkout");

            var sPaymentMethod = oCheckoutModel.getProperty(
                "/paymentMethod"
            ) || "online";

            var aItems = aCart.map(function (oItem) {

                return {
                    product_id: Number(
                        oItem.product_id || oItem.id
                    ),
                    qty: Number(
                        oItem.qty || oItem.quantity
                    )
                };

            });

            var oPayload = {

                user_id: Number(this._customer.id),

                items: aItems,

                coupon_code: sCouponCode || "",

                payment_method: sPaymentMethod

            };

            return new Promise(function (resolve, reject) {

                $.ajax({

                    url: "/api/customers/checkout/getCheckoutItems",

                    type: "POST",

                    contentType: "application/json",

                    dataType: "json",

                    data: JSON.stringify(oPayload),

                    success: function (oResponse) {

                        if (!oResponse.success) {
                            reject(oResponse.message);
                            return;
                        }

                        var oData = oResponse.data;

                        var oCartModel = that.getView()
                            .getModel("cart");

                        oCartModel.setData(oData.items || []);

                        oCheckoutModel.setProperty(
                            "/subtotal",
                            Number(oData.subtotal || 0)
                        );

                        oCheckoutModel.setProperty(
                            "/deliveryCharge",
                            Number(oData.delivery_charge || 0)
                        );

                        oCheckoutModel.setProperty(
                            "/codCharge",
                            Number(oData.cod_charge || 0)
                        );

                        oCheckoutModel.setProperty(
                            "/couponDiscount",
                            Number(oData.discount || 0)
                        );

                        oCheckoutModel.setProperty(
                            "/couponCode",
                            oData.coupon_code || sCouponCode || ""
                        );

                        oCheckoutModel.setProperty(
                            "/total",
                            Number(oData.total || 0)
                        );

                        oCheckoutModel.setProperty(
                            "/freeDeliveryApplied",
                            Boolean(oData.free_delivery_applied)
                        );

                        oCheckoutModel.setProperty(
                            "/minimumOrderAmount",
                            Number(oData.minimum_order_amount || 0)
                        );

                        oCheckoutModel.setProperty(
                            "/maximumOrderAmount",
                            oData.maximum_order_amount == null
                                ? null
                                : Number(oData.maximum_order_amount)
                        );

                        oCheckoutModel.setProperty(
                            "/availablePaymentMethods",
                            oData.available_payment_methods || {
                                cod: true,
                                online: true
                            }
                        );

                        resolve(oData);

                    },

                    error: function (xhr) {

                        reject(
                            xhr.responseJSON?.message ||
                            "Unable to calculate checkout summary"
                        );

                    }

                });

            });

        },

        _refreshCheckoutSummaryBK1: function (sCouponCode) {

            var that = this;

            var aCart = this.getCustomerCart();

            var aItems = aCart.map(function (oItem) {

                return {
                    product_id: Number(
                        oItem.product_id || oItem.id
                    ),
                    qty: Number(
                        oItem.qty || oItem.quantity
                    )
                };

            });

            var oPayload = {
                user_id: Number(this._customer.id),
                items: aItems,
                coupon_code: sCouponCode || ""
            };

            return new Promise(function (resolve, reject) {

                $.ajax({

                    url: "/api/customers/checkout/getCheckoutItems",
                    type: "POST",
                    contentType: "application/json",
                    dataType: "json",
                    data: JSON.stringify(oPayload),

                    success: function (oResponse) {

                        if (!oResponse.success) {
                            reject(oResponse.message);
                            return;
                        }

                        var oData = oResponse.data;

                        that.getView()
                            .getModel("cart")
                            .setData(oData.items || []);

                        var oModel = that.getView()
                            .getModel("checkout");

                        oModel.setProperty(
                            "/subtotal",
                            Number(oData.subtotal || 0)
                        );

                        oModel.setProperty(
                            "/deliveryCharge",
                            Number(oData.delivery_charge || 0)
                        );

                        oModel.setProperty(
                            "/couponDiscount",
                            Number(oData.discount || 0)
                        );

                        oModel.setProperty(
                            "/couponCode",
                            oData.coupon_code || sCouponCode || ""
                        );

                        oModel.setProperty(
                            "/total",
                            Number(oData.total || 0)
                        );

                        resolve(oData);

                    },

                    error: function (xhr) {

                        reject(
                            xhr.responseJSON?.message ||
                            "Unable to calculate checkout summary"
                        );

                    }

                });

            });

        },
        _refreshCheckoutSummaryBK: function (sCouponCode) {

            var that = this;

            var oCart = this.getCustomerCart();

            var aItems = oCart.map(function (oItem) {

                return {
                    product_id: Number(oItem.id),
                    qty: Number(oItem.qty || oItem.quantity)
                };

            });

            var oPayload = {

                user_id: this._customer.id,

                items: aItems,

                coupon_code: sCouponCode || ""

            };

            return new Promise(function (resolve, reject) {

                $.ajax({

                    url: "/api/customers/checkout/getCheckoutItems",

                    type: "POST",

                    contentType: "application/json",

                    dataType: "json",

                    data: JSON.stringify(oPayload),

                    success: function (oResponse) {

                        if (!oResponse.success) {
                            reject(oResponse.message);
                            return;
                        }

                        var oData = oResponse.data;

                        // Update cart items
                        that.getView()
                            .getModel("cart")
                            .setData(oData.items || []);

                        // Update checkout summary
                        var oCheckoutModel = that.getView()
                            .getModel("checkout");

                        oCheckoutModel.setProperty(
                            "/subtotal",
                            oData.subtotal
                        );

                        oCheckoutModel.setProperty(
                            "/deliveryCharge",
                            oData.delivery_charge
                        );

                        oCheckoutModel.setProperty(
                            "/couponDiscount",
                            oData.discount
                        );

                        oCheckoutModel.setProperty(
                            "/couponCode",
                            oData.coupon_code || ""
                        );

                        oCheckoutModel.setProperty(
                            "/total",
                            oData.total
                        );

                        resolve(oData);

                    },

                    error: function (xhr) {

                        var sMessage = "Unable to calculate checkout summary";

                        if (xhr.responseJSON && xhr.responseJSON.message) {
                            sMessage = xhr.responseJSON.message;
                        }

                        reject(sMessage);

                    }

                });

            });

        },
        // INITIALIZE MODELS
        _setModels1: async function () {
            var oAddress = await this.getAddress();
            var oCheckoutModel = new JSONModel({
                step: 1,
                couponCode: "270",
                couponDiscount: 0,
                subtotal: 0,
                deliveryCharge: 0,
                total: 0,
                makeDefaultAddress: false,
                paymentIndex: 0,
                paymentMethod: "cod",

                address: oAddress,

                order: {
                    order_number: "",
                    order_status: "",
                    payment_status: "",
                    payment_method: ""
                }
            });

            this.getView().setModel(oCheckoutModel, "checkout");

            var oCartItems = await this.getCustomerCart();
            var oCartModel = new JSONModel(oCartItems);

            this.getView().setModel(oCartModel, "cart");

            this._calculateTotals();
        },

        // DUMMY ADDRESS JSON
        getAddress: function () {

            return new Promise(function (resolve) {

                $.ajax({
                    url: "/api/customers/" + this._customer.id + "/default-address",
                    type: "GET",
                    dataType: "json",

                    success: function (oData) {
                        resolve(oData.data || {});
                    },

                    error: function (oError) {
                        console.error("Failed to load default address:", oError);
                        resolve({});
                    }
                });

            }.bind(this));


            return {
                id: 4,
                customer_id: 1,
                address_type: "home",
                first_name: "Rithu",
                last_name: "Prvn",
                contact_name: "",
                contact_mobile: "962983434",
                alternative_mobile: null,
                address_line1: "PRVN appartmenrt",
                address_line2: null,
                landmark: null,
                city: "erode",
                state: "TN",
                country: "India",
                pincode: "638109",
                latitude: "12.9506576",
                longitude: "77.6433749",
                map_location_url: "https://www.google.com/maps?q=12.9506576,77.6433749",
                location_accuracy_meters: "85.00",
                location_captured_at: "2026-11-26T05:29:13.000Z",
                location_source: "gps",
                delivery_instructions: null,
                is_default: true,
                is_verified: false,
                status: true,
                created_at: "2026-11-26T05:29:21.000Z",
                updated_at: null
            };
        },// DUMMY ADDRESS JSON
        getCustomerCart: function () {

            var oCart = sap.ui.getCore().getModel("checkOutCart");

            if (oCart instanceof JSONModel) {
                return oCart.getData() || [];
            }

            return Array.isArray(oCart) ? oCart : [];

        },
        getCustomerCartBK: function () {

            return sap.ui.getCore().getModel("checkOutCart") || [];

            //  return [
            //                 {
            //                     product_id: 101,
            //                     product_name: "Wireless Bluetooth Headphones",
            //                     price: 1499,
            //                     quantity: 1,
            //                     total: 1499
            //                 },
            //             ];

        },

        // DUMMY CART JSON
        getCart: function () {
            return [
                {
                    product_id: 101,
                    product_name: "Wireless Bluetooth Headphones",
                    price: 1499,
                    quantity: 1,
                    total: 1499
                },
                {
                    product_id: 102,
                    product_name: "Smart Watch",
                    price: 2499,
                    quantity: 2,
                    total: 4998
                },
                {
                    product_id: 103,
                    product_name: "USB Type-C Cable",
                    price: 299,
                    quantity: 2,
                    total: 598
                }
            ];
        },

        // CALCULATE TOTALS
        _calculateTotals: function () {

            var oCheckoutModel = this.getView().getModel("checkout");
            var oCartModel = this.getView().getModel("cart");

            var aCart = oCartModel.getData();
            var fSubtotal = 0;

            aCart.forEach(function (oItem) {
                oItem.total = Number(oItem.price) * Number(oItem.quantity);
                fSubtotal += oItem.total;
            });

            oCartModel.refresh(true);

            var fDeliveryCharge = 50;
            var fDiscount = Number(oCheckoutModel.getProperty("/couponDiscount")) || 0;

            var fTotal = fSubtotal + fDeliveryCharge - fDiscount;

            if (fTotal < 0) {
                fTotal = 0;
            }

            oCheckoutModel.setProperty("/subtotal", fSubtotal);
            oCheckoutModel.setProperty("/deliveryCharge", fDeliveryCharge);
            oCheckoutModel.setProperty("/total", fTotal);
        },

        // BACK BUTTON
        onBack: function () {

            var oModel = this.getView().getModel("checkout");
            var iStep = oModel.getProperty("/step");

            if (iStep > 1) {
                oModel.setProperty("/step", iStep - 1);
            } else {
                window.history.back();
            }
        },

        // SELECT DELIVERY LOCATION
        // =========================================
        // SELECT DELIVERY LOCATION - GPS + MAP
        // =========================================

        onSelectDeliveryLocation: function () {

            var that = this;

            MapHelper.getCurrentLocation(

                function (oLocation) {

                    that._openDeliveryMap(
                        oLocation.latitude,
                        oLocation.longitude,
                        oLocation.accuracy,
                        oLocation.source
                    );

                },

                function () {

                    var oAddress = that.getView()
                        .getModel("checkout")
                        .getProperty("/address");

                    if (oAddress.latitude && oAddress.longitude) {

                        that._openDeliveryMap(
                            Number(oAddress.latitude),
                            Number(oAddress.longitude),
                            Number(oAddress.location_accuracy_meters) || 0,
                            oAddress.location_source || "saved"
                        );

                        MessageToast.show("Using previously saved location");

                    } else {

                        MessageBox.error(
                            "Unable to detect your location."
                        );

                    }

                }

            );

        },

        // =========================================
        // OPEN LEAFLET MAP DIALOG
        // =========================================

        _openDeliveryMap: function (
            fLatitude,
            fLongitude,
            fAccuracy,
            sSource
        ) {

            var that = this;

            MapHelper.openDeliveryMap(
                fLatitude,
                fLongitude,
                fAccuracy,
                sSource,

                function (oSelectedLocation) {

                    that._confirmDeliveryLocation(
                        oSelectedLocation
                    );

                }
            );

        },


        // =========================================
        // CONFIRM DELIVERY LOCATION
        // =========================================

        _confirmDeliveryLocation: async function (oSelectedLocation) {

            var oModel = this.getView().getModel("checkout");

            MessageToast.show("Getting selected address...");

            var oLocationData = MapHelper.getLocationData(
                oSelectedLocation.latitude,
                oSelectedLocation.longitude,
                oSelectedLocation.accuracy,
                oSelectedLocation.source
            );

            // Save coordinates immediately

            Object.keys(oLocationData).forEach(function (sKey) {

                oModel.setProperty(
                    "/address/" + sKey,
                    oLocationData[sKey]
                );

            });

            try {

                var oResult = await MapHelper.reverseGeocode(
                    oSelectedLocation.latitude,
                    oSelectedLocation.longitude
                );

                var oAddress = MapHelper.formatAddress(oResult);

                Object.keys(oAddress).forEach(function (sKey) {

                    oModel.setProperty(
                        "/address/" + sKey,
                        oAddress[sKey]
                    );

                });

                oModel.refresh(true);

                MessageToast.show("Delivery location selected successfully!");

                MapHelper.closeMap();

            } catch (oError) {

                console.error("Reverse geocoding error:", oError);

                MessageBox.warning(
                    "Coordinates saved, but address lookup failed. Please enter the address manually."
                );

                // Coordinates are already saved.

            }

        },
        // APPLY COUPON
        onApplyCoupon: async function () {

            var oModel = this.getView().getModel("checkout");

            var sCouponCode = oModel.getProperty("/couponCode");

            sCouponCode = (sCouponCode || "").trim().toUpperCase();

            if (!sCouponCode) {

                MessageToast.show("Please enter coupon code");

                return;
            }

            try {

                await this._refreshCheckoutSummary(sCouponCode);

                MessageToast.show("Coupon applied successfully!");

            } catch (error) {

                MessageBox.error(
                    typeof error === "string"
                        ? error
                        : "Unable to apply coupon"
                );

            }

        },

        // VALIDATE ADDRESS
        // VALIDATE ADDRESS
 
        _validateAddress: function () {

            var oModel = this.getView().getModel("checkout");
            var oAddress = oModel.getProperty("/address");

            var aRequiredFields = [
                "address_line1",
                "city",
                "pincode"
            ];

            for (var i = 0; i < aRequiredFields.length; i++) {

                var sField = aRequiredFields[i];

                if (!oAddress[sField] || !String(oAddress[sField]).trim()) {
                    MessageBox.warning("Please enter " + sField.replace(/_/g, " "));
                    return false;
                }
            }

            if (!oAddress.contact_mobile ||
                !/^[0-9]{10}$/.test(String(oAddress.contact_mobile))) {

                MessageBox.warning("Please enter a valid 10 digit mobile number");

                return false;
            }

            if (!/^[0-9]{6}$/.test(String(oAddress.pincode))) {
                MessageBox.warning("Please enter a valid 6 digit pincode");
                return false;
            }

            if (!oAddress.latitude || !oAddress.longitude) {
                MessageBox.warning("Please select your delivery location on the map");
                return false;
            }

            return true;
        },

        // CONTINUE TO PAYMENT
        onContinueToPayment: function () {

            if (!this._validateAddress()) {
                return;
            }

            var oModel = this.getView().getModel("checkout");

            oModel.setProperty("/step", 2);

            MessageToast.show("Proceeding to payment");
        },

        // EDIT ADDRESS
        onEditAddress: function () {

            this.getView().getModel("checkout").setProperty("/step", 1);
        },

        // PAYMENT SELECTION
        onPaymentSelection: function (oEvent) {

            var iIndex = oEvent.getParameter("selectedIndex");

            var oModel = this.getView()
                .getModel("checkout");

            var sPaymentMethod = iIndex === 0
                ? "cod"
                : "online";

            var oAvailable = oModel.getProperty(
                "/availablePaymentMethods"
            ) || {};

            if (
                sPaymentMethod === "cod" &&
                !oAvailable.cod
            ) {
                MessageBox.warning(
                    "Cash on Delivery is currently unavailable"
                );
                return;
            }

            if (
                sPaymentMethod === "online" &&
                !oAvailable.online
            ) {
                MessageBox.warning(
                    "Online payment is currently unavailable"
                );
                return;
            }

            oModel.setProperty(
                "/paymentIndex",
                iIndex
            );

            oModel.setProperty(
                "/paymentMethod",
                sPaymentMethod
            );

            this._refreshCheckoutSummary(
                oModel.getProperty("/couponCode") || ""
            ).catch(function (error) {

                MessageBox.error(
                    typeof error === "string"
                        ? error
                        : "Unable to update payment calculation"
                );

            });

        },
        onPaymentSelectionBK: function (oEvent) {

            var iIndex = oEvent.getParameter("selectedIndex");

            var oModel = this.getView().getModel("checkout");

            oModel.setProperty("/paymentIndex", iIndex);

            oModel.setProperty(
                "/paymentMethod",
                iIndex === 0 ? "cod" : "online"
            );
        },

        // BACK TO DELIVERY
        onBackToDelivery: function () {

            this.getView().getModel("checkout").setProperty("/step", 1);
        },

        // SUBMIT ORDER
        onSubmitOrderBK: function () {

            var oModel = this.getView().getModel("checkout");

            var aCart = this.getView()
                .getModel("cart")
                .getData();

            if (!aCart || aCart.length === 0) {
                MessageBox.warning("Your cart is empty");
                return;
            }

            var sPaymentMethod = oModel.getProperty("/paymentMethod");

            if (sPaymentMethod === "cod") {

                // Cash on Delivery
                this._placeOrder();

            } else if (sPaymentMethod === "online") {

                // Online payment
                this._placeOnlineOrder();

            }

        },
        _placeOnlineOrder: function () {

            var oModel = this.getView().getModel("checkout");

            // First create the order through your backend API.
            // After successful order creation, initiate your
            // payment gateway (Razorpay, Stripe, etc.).

            MessageToast.show("Initiating online payment...");

            // TODO:
            // 1. Create order in backend.
            // 2. Get payment order ID.
            // 3. Open payment gateway.
            // 4. Verify payment response.
            // 5. Update order payment status.
            // 6. Show success screen after confirmation.

        },


        // PLACE ORDER
        _placeOrder: function () {

            var oModel = this.getView().getModel("checkout");
            var oCartModel = this.getView().getModel("cart");

            var sOrderNumber = "ORD" + Date.now().toString().slice(-8);

            var oOrder = {
                order_number: sOrderNumber,
                order_status: "Confirmed",
                payment_status: "Pending",
                payment_method: "Cash on Delivery",

                subtotal: oModel.getProperty("/subtotal"),
                delivery_charge: oModel.getProperty("/deliveryCharge"),
                discount: oModel.getProperty("/couponDiscount"),
                total: oModel.getProperty("/total"),

                address: Object.assign(
                    {},
                    oModel.getProperty("/address")
                ),

                items: JSON.parse(JSON.stringify(oCartModel.getData())),

                created_at: new Date().toISOString()
            };

            oModel.setProperty("/order", oOrder);

            if (oModel.getProperty("/makeDefaultAddress")) {
                MessageToast.show("Address marked as default");
            }

            oModel.setProperty("/step", 2);

            MessageToast.show("Order placed successfully!");
        },

        // VIEW MY ORDERS
        onViewOrders: function () {

            var oRouter = this.getOwnerComponent().getRouter();

            oRouter.navTo("myOrders");
        },







































        _callPlaceOrderAPI: function (sPaymentType) {

            var that = this;

            var oModel = this.getView().getModel("checkout");

            var oAddress = oModel.getProperty("/address");

            var aCart = this.getCustomerCart();

            // Prepare product IDs and quantities
            var aItems = aCart.map(function (oItem) {

                return {
                    product_id: Number(
                        oItem.product_id || oItem.id
                    ),

                    qty: Number(
                        oItem.qty || oItem.quantity
                    )
                };

            });

            // Validate cart
            if (!aItems.length) {

                MessageBox.warning("Your cart is empty");

                return;
            }

            // Prepare final address from UI model
            // This includes manually edited address fields
            // and latest selected GPS coordinates.

            var oFinalAddress = {

                address_type: oAddress.address_type || "home",

                first_name: oAddress.first_name || "",

                last_name: oAddress.last_name || "",

                contact_name: oAddress.contact_name || "",

                contact_mobile: oAddress.contact_mobile || "",

                alternative_mobile: oAddress.alternative_mobile || null,

                address_line1: oAddress.address_line1 || "",

                address_line2: oAddress.address_line2 || null,

                landmark: oAddress.landmark || null,

                city: oAddress.city || "",

                state: oAddress.state || "",

                country: oAddress.country || "India",

                pincode: oAddress.pincode || "",

                latitude: oAddress.latitude || null,

                longitude: oAddress.longitude || null,

                map_location_url: oAddress.map_location_url || null,

                location_accuracy_meters:
                    oAddress.location_accuracy_meters || null,

                location_captured_at:
                    oAddress.location_captured_at || null,

                location_source:
                    oAddress.location_source || null,

                delivery_instructions:
                    oAddress.delivery_instructions || null

            };

            // Final request payload

            var oPayload = {

                user_id: Number(this._customer.id),

                payment_type: sPaymentType,

                coupon_code:
                    oModel.getProperty("/couponCode") || null,

                address: oFinalAddress,

                items: aItems

            };

            // Prevent duplicate order submissions

            var oButton = this.byId("placeOrderButton");

            if (oButton) {
                oButton.setEnabled(false);
            }

            MessageToast.show("Placing your order...");

            $.ajax({

                url: "/api/orders/placeOrder",

                type: "POST",

                contentType: "application/json",

                dataType: "json",

                data: JSON.stringify(oPayload),

                success: function (oResponse) {

                    if (!oResponse.success) {

                        MessageBox.error(
                            oResponse.message || "Unable to place order"
                        );

                        return;
                    }

                    var oOrder = oResponse.data;

                    // Save actual backend order details

                    oModel.setProperty("/order", {

                        order_id: oOrder.order_id,

                        order_number: oOrder.order_number,

                        order_status: oOrder.order_status,

                        payment_status: oOrder.payment_status,

                        payment_method: oOrder.payment_type,

                        payment_transaction_id:
                            oOrder.payment_transaction_id,

                        grand_total: oOrder.grand_total

                    });

                    // COD order

                    if (sPaymentType === "cod") {

                        oModel.setProperty("/step", 2);

                        MessageToast.show(
                            "Order placed successfully!"
                        );

                        // Clear cart only after successful order creation
                        sap.ui.getCore().setModel(
                            new JSONModel([]),
                            "checkOutCart"
                        );

                    }

                    // ONLINE order

                    else if (sPaymentType === "online") {

                        if (oOrder.payment_url) {

                            // Navigate to the payment page returned by backend.
                            // window.location.href = oOrder.payment_url;
                            // alert("Payment URL: " + oOrder.payment_url);
                            that._openPaymentResultDialog();
                        } else {

                            MessageBox.error(
                                "Order created, but payment URL was not received."
                            );

                        }

                    }

                },

                error: function (xhr) {

                    var sMessage =
                        xhr.responseJSON?.message ||
                        "Failed to place order. Please try again.";

                    MessageBox.error(sMessage);

                },

                complete: function () {

                    if (oButton) {
                        oButton.setEnabled(true);
                    }

                }

            });

        },
        onSubmitOrder: function () {

            var oModel = this.getView().getModel("checkout");

            var aCart = this.getView()
                .getModel("cart")
                .getData();

            if (!aCart || !aCart.length) {

                MessageBox.warning("Your cart is empty");

                return;
            }

            if (!this._validateAddress()) {
                return;
            }

            var sPaymentType = oModel.getProperty("/paymentMethod");

            if (sPaymentType !== "cod" &&
                sPaymentType !== "online") {

                MessageBox.warning("Please select a payment method");

                return;
            }

            this._callPlaceOrderAPI(sPaymentType);

        },



        // onGetOrderDetails

        onGetOrderDetails: function (iOrderId) {

            var that = this;

            $.ajax({

                url: "/api/orders/getOrderDetails",

                type: "POST",

                contentType: "application/json",

                dataType: "json",

                data: JSON.stringify({

                    user_id: Number(this._customer.id),

                    order_id: Number(iOrderId)

                }),

                success: function (oResponse) {

                    if (!oResponse.success) {

                        MessageBox.error(oResponse.message);

                        return;
                    }

                    var oOrderDetails = oResponse.data;

                    // Store complete order details

                    that.getView().setModel(
                        new JSONModel(oOrderDetails),
                        "orderDetails"
                    );

                    console.log("Complete Order Details:", oOrderDetails);

                },

                error: function (xhr) {

                    MessageBox.error(
                        xhr.responseJSON?.message ||
                        "Unable to fetch order details"
                    );

                }

            });

        },

        // this.onGetOrderDetails(
        //     this.getView()
        //         .getModel("checkout")
        //         .getProperty("/order/order_id")
        // );

        _openPaymentResultDialog: function () {

            var that = this;

            if (!this._oPaymentResultDialog) {

                this._oPaymentResultDialog =
                    sap.ui.xmlfragment(
                        this.getView().getId(),
                        "vayvaFDMSCustomerUI.view.fragment.PaymentResult",
                        this
                    );

                this.getView().addDependent(
                    this._oPaymentResultDialog
                );
            }

            this._oPaymentResultDialog.open();

        },

        onManualPaymentSuccess: function () {

            var that = this;

            var oModel = this.getView().getModel("checkout");

            var oOrder = oModel.getProperty("/order");

            var oPayload = {

                order_id: Number(oOrder.order_id),

                transaction_id: Number(
                    oOrder.payment_transaction_id
                ),

                gateway_payment_id:
                    "TEST_PAY_" + Date.now(),

                gateway_signature: "TEST_SIGNATURE"

            };

            $.ajax({

                url: "/api/orders/paymentSuccess",

                type: "POST",

                contentType: "application/json",

                dataType: "json",

                headers: {
                    "x-payment-callback-secret": "OKOKOK"
                },

                data: JSON.stringify(oPayload),

                success: function (oResponse) {

                    // UPDATE CHECKOUT MODEL
                    oModel.setProperty(
                        "/order/order_status",
                        "confirmed"
                    );

                    oModel.setProperty(
                        "/order/payment_status",
                        "paid"
                    );

                    oModel.setProperty(
                        "/order/paid_amount",
                        oOrder.grand_total
                    );

                    oModel.setProperty(
                        "/order/payment_due_amount",
                        0
                    );

                    oModel.setProperty(
                        "/order/order_status",
                        oResponse.data.order_status || "confirmed"
                    );

                    oModel.setProperty(
                        "/order/payment_status",
                        oResponse.data.payment_status || "paid"
                    );

                    // CLOSE PAYMENT POPUP
                    that._oPaymentResultDialog.close();

                    // CLEAR CART
                    sap.ui.getCore().setModel(
                        new JSONModel([]),
                        "checkOutCart"
                    );

                    // SHOW SUCCESS SCREEN
                    oModel.setProperty("/step", 2);

                    MessageBox.success(
                        "Order Placed Successfully!\nThank you for shopping with us."
                    );

                },

                error: function (xhr) {

                    MessageBox.error(
                        xhr.responseJSON?.message ||
                        "Payment success callback failed"
                    );

                }

            });

        },


        onManualPaymentFailed: function () {

            var that = this;

            var oOrder = this.getView()
                .getModel("checkout")
                .getProperty("/order");

            var oPayload = {

                order_id: Number(oOrder.order_id),

                transaction_id: Number(
                    oOrder.payment_transaction_id
                ),

                failure_reason: "Manual test payment declined"

            };

            $.ajax({

                url: "/api/orders/paymentFailed",

                type: "POST",

                contentType: "application/json",

                dataType: "json",

                headers: {
                    "x-payment-callback-secret": "OKOKOK"
                },

                data: JSON.stringify(oPayload),

                success: function (response) {

                    MessageBox.error(
                        "Payment failed!\nOrder payment status updated.",
                        {
                            onClose: function () {

                                that._oPaymentResultDialog.close();
                                that.onProceedToCustomerDashboard();
                            }
                        }
                    );


                },

                error: function (xhr) {

                    MessageBox.error(
                        xhr.responseJSON?.message ||
                        "Payment failure callback failed"
                    );

                }

            });

        },

        onProceedToCustomerDashboard: function () {



            this.getOwnerComponent()
                .getRouter()
                .navTo("CustomerDashboard");
        }


    });
});