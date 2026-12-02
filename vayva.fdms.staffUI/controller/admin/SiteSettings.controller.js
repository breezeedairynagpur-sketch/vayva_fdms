sap.ui.define([
    "../BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/Dialog",
    "sap/m/VBox",
    "sap/m/HBox",
    "sap/m/Label",
    "sap/m/Input",
    "sap/m/Switch",
    "sap/m/Button",
    "sap/m/Text",
    "sap/m/TimePicker",
    "sap/m/Toolbar",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/core/HTML",
    "sap/ui/core/routing/History"
], function (
    BaseController,
    JSONModel,
    MessageBox,
    MessageToast,
    Dialog,
    VBox,
    HBox,
    Label,
    Input,
    Switch,
    Button,
    Text,
    TimePicker,
    Toolbar,
    Filter,
    FilterOperator,
    HTML,
    History
) {
    "use strict";

    return BaseController.extend(
        "vayvaFDMSStaffUI.controller.admin.SiteSettings",
        {
            API: "/api/site-settings/admin",

            formatter: {
    toBoolean: function (value) {
        return value === true ||
            value === 1 ||
            value === "1" ||
            value === "true";
    },

    statusText: function (value) {
        return (
            value === true ||
            value === 1 ||
            value === "1" ||
            value === "true"
        ) ? "Active" : "Disabled";
    },

    statusState: function (value) {
        return (
            value === true ||
            value === 1 ||
            value === "1" ||
            value === "true"
        ) ? "Success" : "Error";
    },

    defaultText: function (value) {
        return (
            value === true ||
            value === 1 ||
            value === "1" ||
            value === "true"
        ) ? "Default" : "-";
    }
},

            /* SESSION */

            getUserDetail: function () {
                try {
                    const session = sessionStorage.getItem(
                        "VAYVA_STAFF_USER_SESSION"
                    );

                    return session
                        ? JSON.parse(session)
                        : null;
                } catch (e) {
                    return null;
                }
            },

            onInit: function () {
                const session = this.getUserDetail();

                this.users = session && session.user
                    ? session.user
                    : null;

                if (!this.users || !this.users.id) {
                    MessageBox.error("User session not found");
                    return;
                }

                if (
                    String(this.users.role).toLowerCase() !== "admin"
                ) {
                    MessageBox.error("Admin access required");
                    return;
                }

                this.getView().setModel(
                    new JSONModel({}),
                    "settings"
                );

                this.getView().setModel(
                    new JSONModel({ items: [] }),
                    "pincodes"
                );

                this.getView().setModel(
                    new JSONModel({ items: [] }),
                    "stores"
                );

                this._loadAll();
            let bLoggedIn = this.setUpdateLoginUIFlag();
                if (!bLoggedIn) {
                    this.getOwnerComponent().getRouter().navTo("home");
                }
                var oRouter = this.getOwnerComponent().getRouter();		
                oRouter.getRoute("SiteSettings").attachPatternMatched(this._onRouteMatched, this);
            },
            _onRouteMatched:function(){
                let bLoggedIn = this.setUpdateLoginUIFlag();
                if (!bLoggedIn) {
                    this.getOwnerComponent().getRouter().navTo("home");
                }
            },

            getSession: function () {
                return this.users
                    ? { user: this.users }
                    : null;
            },

            onNavBack: function () {
                const history = History.getInstance();

                if (history.getPreviousHash() !== undefined) {
                    window.history.go(-1);
                } else {
                    this.getOwnerComponent()
                        .getRouter()
                        .navTo("RouteAdminDashboard", {}, true);
                }
            },

            /* REQUEST */

            _request: async function (url, options) {
                options = options || {};

                const user = this.users;

                if (!user || !user.id) {
                    throw new Error("User session not found");
                }

                if (
                    String(user.role).toLowerCase() !== "admin"
                ) {
                    throw new Error("Admin access required");
                }

                const method = options.method || "GET";

                const headers = Object.assign(
                    {
                        "Content-Type": "application/json"
                    },
                    options.headers || {}
                );

                if (method === "GET") {
                    headers["x-user-detail"] =
                        encodeURIComponent(JSON.stringify(user));
                }

                let body = options.body;

                if (method !== "GET" && body !== undefined) {
                    if (typeof body === "string") {
                        body = JSON.parse(body);
                    }

                    body = Object.assign({}, body || {}, {
                        user: user
                    });

                    body.adminId = user.id;
                    body.adminRole = user.role;
                    body.adminName = user.full_name;
                    body.adminEmail = user.email;

                    body = JSON.stringify(body);
                }

                const response = await fetch(url, {
                    ...options,
                    method: method,
                    headers: headers,
                    body: method === "GET" ? undefined : body,
                    credentials: "include"
                });

                let result = {};

                try {
                    result = await response.json();
                } catch (e) {
                    result = {};
                }

                if (!response.ok) {
                    throw new Error(
                        result.message || "API request failed"
                    );
                }

                return result;
            },

            /* NORMALIZATION */

            _normalizeSettings: function (data) {
                data = Object.assign({}, data || {});

                const boolFields = [
                    "orders_enabled",
                    "free_delivery_enabled",
                    "cod_charge_enabled",
                    "allow_cod",
                    "allow_online_payment"
                ];

                boolFields.forEach(function (field) {
                    data[field] =
                        data[field] === true ||
                        data[field] === 1 ||
                        data[field] === "1";
                });

                return data;
            },

            _normalizeArray: function (response) {
                if (Array.isArray(response)) {
                    return response;
                }

                if (response && Array.isArray(response.data)) {
                    return response.data;
                }

                if (response && Array.isArray(response.items)) {
                    return response.items;
                }

                if (
                    response &&
                    response.data &&
                    Array.isArray(response.data.items)
                ) {
                    return response.data.items;
                }

                return [];
            },

            _loadAll: async function () {
                try {
                    await Promise.all([
                        this._loadSettings(),
                        this._loadPincodes(),
                        this._loadStores()
                    ]);
                } catch (error) {
                    MessageBox.error(error.message);
                }
            },

            _loadSettings: async function () {
                const response = await this._request(
                    this.API + "/settings",
                    { method: "GET" }
                );

                const data = this._normalizeSettings(
                    response.data || response
                );

                this.getView()
                    .getModel("settings")
                    .setData(data);
            },

            _loadPincodes: async function () {
                const response = await this._request(
                    this.API + "/pincodes",
                    { method: "GET" }
                );

                const items = this._normalizeArray(response);

                items.forEach(function (item) {
                    item.delivery_available =
                        item.delivery_available === true ||
                        item.delivery_available === 1 ||
                        item.delivery_available === "1";
                });

                this.getView()
                    .getModel("pincodes")
                    .setData({ items: items });
            },

            _loadStores: async function () {
                const response = await this._request(
                    this.API + "/stores",
                    { method: "GET" }
                );

                const items = this._normalizeArray(response);

                items.forEach(function (item) {
                    item.is_active =
                        item.is_active === true ||
                        item.is_active === 1 ||
                        item.is_active === "1";

                    item.is_default =
                        item.is_default === true ||
                        item.is_default === 1 ||
                        item.is_default === "1";
                });

                this.getView()
                    .getModel("stores")
                    .setData({ items: items });
            },

            /* SETTINGS */

            onSettingsChanged: function () {},

            onSaveSettings: async function () {
                const data = Object.assign(
                    {},
                    this.getView()
                        .getModel("settings")
                        .getData()
                );

                const fields = [
                    "standard_delivery_charge",
                    "cod_charge",
                    "minimum_order_amount",
                    "free_delivery_minimum",
                    "maximum_order_amount"
                ];

                fields.forEach(function (field) {
                    if (data[field] === "" || data[field] == null) {
                        data[field] = null;
                    } else {
                        data[field] = Number(data[field]);
                    }
                });

                try {
                    const response = await this._request(
                        this.API + "/settings",
                        {
                            method: "PUT",
                            body: data
                        }
                    );

                    this.getView()
                        .getModel("settings")
                        .setData(
                            this._normalizeSettings(response.data)
                        );

                    MessageToast.show("Settings saved successfully");
                } catch (error) {
                    MessageBox.error(error.message);
                }
            },

            /* PINCODE CRUD */

            onAddPincode: function () {
                this._openPincodeDialog();
            },

            onEditPincode: function (event) {
                const context = event.getSource()
                    .getBindingContext("pincodes");

                this._openPincodeDialog(context.getObject());
            },

            _openPincodeDialog: function (item) {
                item = item || {};

                const editing = !!item.id;

                const fields = {
                    pincode: new Input({
                        value: item.pincode || "",
                        maxLength: 6
                    }),

                    area_name: new Input({
                        value: item.area_name || ""
                    }),

                    city: new Input({
                        value: item.city || ""
                    }),

                    state: new Input({
                        value: item.state || "Tamil Nadu"
                    }),

                    country: new Input({
                        value: item.country || "India"
                    }),

                    estimated_delivery_days: new Input({
                        type: "Number",
                        value: String(
                            item.estimated_delivery_days || 1
                        )
                    }),

                    delivery_note: new Input({
                        value: item.delivery_note || ""
                    }),

                    delivery_available: new Switch({
                        state: item.delivery_available !== false &&
                            item.delivery_available !== 0 &&
                            item.delivery_available !== "0"
                    })
                };

                const content = new VBox({
                    width: "100%",
                    items: [
                        new Label({ text: "PIN Code" }),
                        fields.pincode,

                        new Label({ text: "Area Name" }),
                        fields.area_name,

                        new Label({ text: "City" }),
                        fields.city,

                        new Label({ text: "State" }),
                        fields.state,

                        new Label({ text: "Country" }),
                        fields.country,

                        new Label({ text: "Estimated Delivery Days" }),
                        fields.estimated_delivery_days,

                        new Label({ text: "Delivery Note" }),
                        fields.delivery_note,

                        new HBox({
                            alignItems: "Center",
                            items: [
                                new Label({
                                    text: "Delivery Available",
                                    width: "12rem"
                                }),
                                fields.delivery_available
                            ]
                        })
                    ]
                }).addStyleClass("sapUiSmallMargin");

                const dialog = new Dialog({
                    title: editing ? "Edit PIN Code" : "Add PIN Code",
                    contentWidth: "30rem",
                    content: [content],

                    beginButton: new Button({
                        text: "Save",
                        type: "Emphasized",
                        press: async function () {
                            const data = {
                                pincode: fields.pincode.getValue().trim(),
                                area_name: fields.area_name.getValue(),
                                city: fields.city.getValue().trim(),
                                state: fields.state.getValue(),
                                country: fields.country.getValue(),
                                estimated_delivery_days: Number(
                                    fields.estimated_delivery_days.getValue()
                                ),
                                delivery_note: fields.delivery_note.getValue(),
                                delivery_available:
                                    fields.delivery_available.getState()
                            };

                            if (!/^\d{6}$/.test(data.pincode)) {
                                MessageBox.error(
                                    "PIN code must be exactly 6 digits"
                                );
                                return;
                            }

                            if (!data.city) {
                                MessageBox.error("City is required");
                                return;
                            }

                            try {
                                const url = editing
                                    ? this.API + "/pincodes/" + item.id
                                    : this.API + "/pincodes";

                                await this._request(url, {
                                    method: editing ? "PUT" : "POST",
                                    body: data
                                });

                                dialog.close();
                                dialog.destroy();

                                await this._loadPincodes();

                                MessageToast.show(
                                    editing
                                        ? "PIN code updated"
                                        : "PIN code added"
                                );
                            } catch (error) {
                                MessageBox.error(error.message);
                            }
                        }.bind(this)
                    }),

                    endButton: new Button({
                        text: "Cancel",
                        press: function () {
                            dialog.close();
                            dialog.destroy();
                        }
                    })
                });

                this.getView().addDependent(dialog);
                dialog.open();
            },

            onTogglePincodeStatus: async function (event) {
                const item = event.getSource()
                    .getBindingContext("pincodes")
                    .getObject();

                try {
                    await this._request(
                        this.API + "/pincodes/" + item.id + "/status",
                        {
                            method: "PATCH",
                            body: {
                                delivery_available: !item.delivery_available
                            }
                        }
                    );

                    await this._loadPincodes();

                    MessageToast.show("PIN code status updated");
                } catch (error) {
                    MessageBox.error(error.message);
                }
            },

            onDeletePincode: function (event) {
                const item = event.getSource()
                    .getBindingContext("pincodes")
                    .getObject();

                MessageBox.confirm(
                    "Delete PIN code " + item.pincode + "?",
                    {
                        onClose: async function (action) {
                            if (action !== MessageBox.Action.OK) {
                                return;
                            }

                            try {
                                await this._request(
                                    this.API + "/pincodes/" + item.id,
                                    { method: "DELETE" }
                                );

                                await this._loadPincodes();

                                MessageToast.show("PIN code deleted");
                            } catch (error) {
                                MessageBox.error(error.message);
                            }
                        }.bind(this)
                    }
                );
            },

            onPincodeSearch: function (event) {
                const value = event.getParameter("newValue") || "";

                const filters = value
                    ? [new Filter({
                        filters: [
                            new Filter(
                                "pincode",
                                FilterOperator.Contains,
                                value
                            ),
                            new Filter(
                                "area_name",
                                FilterOperator.Contains,
                                value
                            ),
                            new Filter(
                                "city",
                                FilterOperator.Contains,
                                value
                            )
                        ],
                        and: false
                    })]
                    : [];

                this.byId("pincodeTable")
                    .getBinding("items")
                    .filter(filters);
            },

            /* STORE CRUD */

            onAddStore: function () {
                this._openStoreDialog();
            },

            onEditStore: function (event) {
                const item = event.getSource()
                    .getBindingContext("stores")
                    .getObject();

                this._openStoreDialog(item);
            },

            _openStoreDialog: function (item) {
                item = item || {};

                const editing = !!item.id;

                const fields = {
                    store_name: new Input({
                        value: item.store_name || ""
                    }),

                    store_code: new Input({
                        value: item.store_code || ""
                    }),

                    contact_phone: new Input({
                        value: item.contact_phone || ""
                    }),

                    contact_email: new Input({
                        value: item.contact_email || ""
                    }),

                    address_line1: new Input({
                        value: item.address_line1 || ""
                    }),

                    address_line2: new Input({
                        value: item.address_line2 || ""
                    }),

                    landmark: new Input({
                        value: item.landmark || ""
                    }),

                    city: new Input({
                        value: item.city || ""
                    }),

                    state: new Input({
                        value: item.state || ""
                    }),

                    pincode: new Input({
                        value: item.pincode || "",
                        maxLength: 6
                    }),

                    country: new Input({
                        value: item.country || "India"
                    }),

                    latitude: new Input({
                        value: item.latitude != null
                            ? String(item.latitude)
                            : "",
                        placeholder: "Latitude",
                        width: "12rem"
                    }),

                    longitude: new Input({
                        value: item.longitude != null
                            ? String(item.longitude)
                            : "",
                        placeholder: "Longitude",
                        width: "12rem"
                    }),

                    opening_time: new TimePicker({
                        value: item.opening_time || "09:00:00",
                        valueFormat: "HH:mm:ss",
                        displayFormat: "HH:mm:ss",
                        width: "100%"
                    }),

                    closing_time: new TimePicker({
                        value: item.closing_time || "22:00:00",
                        valueFormat: "HH:mm:ss",
                        displayFormat: "HH:mm:ss",
                        width: "100%"
                    }),

                    notes: new Input({
                        value: item.notes || ""
                    }),

                    is_default: new Switch({
                        state: !!item.is_default
                    }),

                    is_active: new Switch({
                        state: item.is_active !== false &&
                            item.is_active !== 0 &&
                            item.is_active !== "0"
                    })
                };

                const mapButton = new Button({
                    text: "Select on Map",
                    icon: "sap-icon://map",
                    type: "Emphasized",
                    press: function () {
                        this._openStoreMap(
                            fields.latitude,
                            fields.longitude
                        );
                    }.bind(this)
                });

                const coordinateBox = new VBox({
                    width: "100%",
                    items: [
                        new HBox({
                            alignItems: "Center",
                            wrap: "Wrap",
                            gap: "0.5rem",
                            items: [
                                fields.latitude,
                                fields.longitude
                            ]
                        }),
                        mapButton,
                        new Text({
                            text: "Select the store location on the map or enter coordinates manually."
                        })
                    ]
                });

                const content = new VBox({
                    width: "100%",
                    items: [
                        new Label({ text: "Store Name" }),
                        fields.store_name,

                        new Label({ text: "Store Code" }),
                        fields.store_code,

                        new Label({ text: "Contact Phone" }),
                        fields.contact_phone,

                        new Label({ text: "Contact Email" }),
                        fields.contact_email,

                        new Label({ text: "Address Line 1" }),
                        fields.address_line1,

                        new Label({ text: "Address Line 2" }),
                        fields.address_line2,

                        new Label({ text: "Landmark" }),
                        fields.landmark,

                        new Label({ text: "City" }),
                        fields.city,

                        new Label({ text: "State" }),
                        fields.state,

                        new Label({ text: "PIN Code" }),
                        fields.pincode,

                        new Label({ text: "Country" }),
                        fields.country,

                        new Label({ text: "Store Location" }),
                        coordinateBox,

                        new Label({ text: "Opening Time" }),
                        fields.opening_time,

                        new Label({ text: "Closing Time" }),
                        fields.closing_time,

                        new Label({ text: "Notes" }),
                        fields.notes,

                        new HBox({
                            alignItems: "Center",
                            items: [
                                new Label({
                                    text: "Default Store",
                                    width: "12rem"
                                }),
                                fields.is_default
                            ]
                        }),

                        new HBox({
                            alignItems: "Center",
                            items: [
                                new Label({
                                    text: "Store Active",
                                    width: "12rem"
                                }),
                                fields.is_active
                            ]
                        })
                    ]
                }).addStyleClass("sapUiSmallMargin");

                const dialog = new Dialog({
                    title: editing ? "Edit Store" : "Add Store",
                    contentWidth: "38rem",
                    content: [content],

                    beginButton: new Button({
                        text: "Save",
                        type: "Emphasized",

                        press: async function () {
                            const latitudeValue =
                                fields.latitude.getValue().trim();

                            const longitudeValue =
                                fields.longitude.getValue().trim();

                            const data = {
                                store_name:
                                    fields.store_name.getValue().trim(),

                                store_code:
                                    fields.store_code.getValue().trim(),

                                contact_phone:
                                    fields.contact_phone.getValue().trim(),

                                contact_email:
                                    fields.contact_email.getValue().trim(),

                                address_line1:
                                    fields.address_line1.getValue().trim(),

                                address_line2:
                                    fields.address_line2.getValue().trim(),

                                landmark:
                                    fields.landmark.getValue().trim(),

                                city:
                                    fields.city.getValue().trim(),

                                state:
                                    fields.state.getValue().trim(),

                                pincode:
                                    fields.pincode.getValue().trim(),

                                country:
                                    fields.country.getValue().trim(),

                                latitude: latitudeValue === ""
                                    ? null
                                    : Number(latitudeValue),

                                longitude: longitudeValue === ""
                                    ? null
                                    : Number(longitudeValue),

                                opening_time:
                                    fields.opening_time.getValue() || null,

                                closing_time:
                                    fields.closing_time.getValue() || null,

                                notes:
                                    fields.notes.getValue().trim(),

                                is_default:
                                    fields.is_default.getState(),

                                is_active:
                                    fields.is_active.getState()
                            };

                            if (
                                !data.store_name ||
                                !data.store_code ||
                                !data.address_line1 ||
                                !data.city ||
                                !data.state
                            ) {
                                MessageBox.error(
                                    "Please fill all required store fields"
                                );
                                return;
                            }

                            if (!/^\d{6}$/.test(data.pincode)) {
                                MessageBox.error(
                                    "Store PIN code must be 6 digits"
                                );
                                return;
                            }

                            if (
                                (data.latitude === null) !==
                                (data.longitude === null)
                            ) {
                                MessageBox.error(
                                    "Enter both latitude and longitude"
                                );
                                return;
                            }

                            if (data.latitude !== null) {
                                if (
                                    !Number.isFinite(data.latitude) ||
                                    data.latitude < -90 ||
                                    data.latitude > 90
                                ) {
                                    MessageBox.error(
                                        "Invalid latitude. Must be between -90 and 90."
                                    );
                                    return;
                                }

                                if (
                                    !Number.isFinite(data.longitude) ||
                                    data.longitude < -180 ||
                                    data.longitude > 180
                                ) {
                                    MessageBox.error(
                                        "Invalid longitude. Must be between -180 and 180."
                                    );
                                    return;
                                }
                            }

                            try {
                                const url = editing
                                    ? this.API + "/stores/" + item.id
                                    : this.API + "/stores";

                                await this._request(url, {
                                    method: editing ? "PUT" : "POST",
                                    body: data
                                });

                                dialog.close();
                                dialog.destroy();

                                await this._loadStores();

                                MessageToast.show(
                                    editing
                                        ? "Store updated successfully"
                                        : "Store added successfully"
                                );
                            } catch (error) {
                                MessageBox.error(error.message);
                            }
                        }.bind(this)
                    }),

                    endButton: new Button({
                        text: "Cancel",
                        press: function () {
                            dialog.close();
                            dialog.destroy();
                        }
                    })
                });

                this.getView().addDependent(dialog);
                dialog.open();
            },

            /* MAP PICKER */

            _openStoreMap: function (
                latitudeInput,
                longitudeInput
            ) {
                const latValue = latitudeInput.getValue().trim();
                const lngValue = longitudeInput.getValue().trim();

                const hasLat = latValue !== "";
                const hasLng = lngValue !== "";

                const validExisting =
                    hasLat &&
                    hasLng &&
                    Number.isFinite(Number(latValue)) &&
                    Number.isFinite(Number(lngValue)) &&
                    Number(latValue) >= -90 &&
                    Number(latValue) <= 90 &&
                    Number(lngValue) >= -180 &&
                    Number(lngValue) <= 180;

                const initialLat = validExisting
                    ? Number(latValue)
                    : 9.9252;

                const initialLng = validExisting
                    ? Number(lngValue)
                    : 78.1198;

                let selectedLat = initialLat;
                let selectedLng = initialLng;
                let map = null;
                let marker = null;

                const mapId = "storeMap_" +
                    Math.random().toString(36).substring(2, 10);

                const mapHtml = new HTML({
                    content:
                        '<div id="' + mapId + '"' +
                        ' style="width:100%;height:420px;' +
                        'min-height:420px"></div>'
                });

                const coordinateText = new Text({
                    text:
                        "Latitude: " + initialLat.toFixed(6) +
                        " | Longitude: " + initialLng.toFixed(6)
                });

                const dialog = new Dialog({
                    title: "Select Store Location",
                    contentWidth: "50rem",
                    contentHeight: "36rem",
                    verticalScrolling: true,
                    horizontalScrolling: false,

                    content: [
                        new VBox({
                            width: "100%",
                            items: [
                                new Text({
                                    text: "Click the map or drag the marker to select the store location."
                                }),
                                mapHtml,
                                coordinateText
                            ]
                        }).addStyleClass("sapUiSmallMargin")
                    ],

                    beginButton: new Button({
                        text: "Use This Location",
                        type: "Emphasized",
                        press: function () {
                            latitudeInput.setValue(
                                selectedLat.toFixed(7)
                            );

                            longitudeInput.setValue(
                                selectedLng.toFixed(7)
                            );

                            dialog.close();
                            dialog.destroy();
                        }
                    }),

                    endButton: new Button({
                        text: "Cancel",
                        press: function () {
                            dialog.close();
                            dialog.destroy();
                        }
                    }),

                    afterOpen: function () {
                        if (typeof L === "undefined") {
                            MessageBox.error(
                                "Leaflet map library is not loaded. Please load Leaflet first."
                            );
                            return;
                        }

                        map = L.map(mapId).setView(
                            [initialLat, initialLng],
                            16
                        );

                        L.tileLayer(
                            "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
                            {
                                maxZoom: 19,
                                attribution:
                                    "&copy; OpenStreetMap contributors"
                            }
                        ).addTo(map);

                        marker = L.marker(
                            [initialLat, initialLng],
                            { draggable: true }
                        ).addTo(map);

                        const update = function (lat, lng) {
                            selectedLat = lat;
                            selectedLng = lng;

                            coordinateText.setText(
                                "Latitude: " + lat.toFixed(7) +
                                " | Longitude: " + lng.toFixed(7)
                            );
                        };

                        map.on("click", function (event) {
                            marker.setLatLng(event.latlng);

                            update(
                                event.latlng.lat,
                                event.latlng.lng
                            );
                        });

                        marker.on("dragend", function (event) {
                            const position =
                                event.target.getLatLng();

                            update(
                                position.lat,
                                position.lng
                            );
                        });

                        setTimeout(function () {
                            map.invalidateSize();
                        }, 300);

                        if (!validExisting &&
                            navigator.geolocation) {

                            navigator.geolocation.getCurrentPosition(
                                function (position) {
                                    const lat =
                                        position.coords.latitude;

                                    const lng =
                                        position.coords.longitude;

                                    map.setView([lat, lng], 16);
                                    marker.setLatLng([lat, lng]);

                                    update(lat, lng);
                                },
                                function () {
                                    // Keep the fallback location.
                                },
                                {
                                    enableHighAccuracy: true,
                                    timeout: 10000
                                }
                            );
                        }
                    },

                    afterClose: function () {
                        if (map) {
                            map.remove();
                            map = null;
                        }
                    }
                });

                this.getView().addDependent(dialog);
                dialog.open();
            },

            /* STORE STATUS */

            onToggleStoreStatus: async function (event) {
                const item = event.getSource()
                    .getBindingContext("stores")
                    .getObject();

                try {
                    await this._request(
                        this.API + "/stores/" + item.id + "/status",
                        {
                            method: "PATCH",
                            body: {
                                is_active: !item.is_active
                            }
                        }
                    );

                    await this._loadStores();

                    MessageToast.show("Store status updated");
                } catch (error) {
                    MessageBox.error(error.message);
                }
            },

            onSetDefaultStore: async function (event) {
                const item = event.getSource()
                    .getBindingContext("stores")
                    .getObject();

                if (item.is_default) {
                    MessageToast.show(
                        "This is already the default store"
                    );
                    return;
                }

                MessageBox.confirm(
                    "Set " + item.store_name +
                    " as the default store?",
                    {
                        onClose: async function (action) {
                            if (
                                action !== MessageBox.Action.OK
                            ) {
                                return;
                            }

                            try {
                                await this._request(
                                    this.API + "/stores/" +
                                    item.id + "/default",
                                    {
                                        method: "PATCH",
                                        body: {}
                                    }
                                );

                                await this._loadStores();

                                MessageToast.show(
                                    "Default store updated"
                                );
                            } catch (error) {
                                MessageBox.error(error.message);
                            }
                        }.bind(this)
                    }
                );
            },

            onDeleteStore: function (event) {
                const item = event.getSource()
                    .getBindingContext("stores")
                    .getObject();

                if (item.is_default) {
                    MessageBox.error(
                        "Set another store as default before deleting this store."
                    );
                    return;
                }

                MessageBox.confirm(
                    "Delete store " + item.store_name + "?",
                    {
                        onClose: async function (action) {
                            if (
                                action !== MessageBox.Action.OK
                            ) {
                                return;
                            }

                            try {
                                await this._request(
                                    this.API + "/stores/" + item.id,
                                    { method: "DELETE" }
                                );

                                await this._loadStores();

                                MessageToast.show("Store deleted");
                            } catch (error) {
                                MessageBox.error(error.message);
                            }
                        }.bind(this)
                    }
                );
            },

            /* STORE SEARCH */

            onStoreSearch: function (event) {
                const value =
                    event.getParameter("newValue") || "";

                const filters = value
                    ? [new Filter({
                        filters: [
                            new Filter(
                                "store_name",
                                FilterOperator.Contains,
                                value
                            ),
                            new Filter(
                                "store_code",
                                FilterOperator.Contains,
                                value
                            ),
                            new Filter(
                                "city",
                                FilterOperator.Contains,
                                value
                            ),
                            new Filter(
                                "pincode",
                                FilterOperator.Contains,
                                value
                            )
                        ],
                        and: false
                    })]
                    : [];

                this.byId("storeTable")
                    .getBinding("items")
                    .filter(filters);
            },
            


            
        }
    );
});