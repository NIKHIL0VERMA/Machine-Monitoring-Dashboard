"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var dotenv_1 = require("dotenv");
var axios_1 = require("axios");
(0, dotenv_1.config)();
var API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001';
var ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@example.com';
var ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin';
var UPDATE_INTERVAL_TEMP_MS = parseInt(process.env.UPDATE_INTERVAL_TEMP_MS || '5000'); // Default 5 seconds
var UPDATE_INTERVAL_ENERGY_MS = parseInt(process.env.UPDATE_INTERVAL_ENERGY_MS || '10000'); // Default 10 seconds
var NUM_MACHINES_TO_UPDATE = parseInt(process.env.NUM_MACHINES_TO_UPDATE || '3'); // Default 3 machines
var authToken = null;
function login() {
    return __awaiter(this, void 0, void 0, function () {
        var response, error_1;
        var _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, axios_1.default.post("".concat(API_BASE_URL, "/login"), {
                            email: ADMIN_EMAIL,
                            password: ADMIN_PASSWORD,
                        })];
                case 1:
                    response = _b.sent();
                    authToken = response.data.access_token;
                    console.log('Worker logged in successfully!');
                    return [3 /*break*/, 3];
                case 2:
                    error_1 = _b.sent();
                    console.error('Worker login failed:', ((_a = error_1.response) === null || _a === void 0 ? void 0 : _a.data) || error_1.message);
                    process.exit(1);
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    });
}
function getMachines() {
    return __awaiter(this, void 0, void 0, function () {
        var response, error_2;
        var _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, axios_1.default.get("".concat(API_BASE_URL, "/machines"), {
                            headers: {
                                Authorization: "Bearer ".concat(authToken),
                            },
                        })];
                case 1:
                    response = _b.sent();
                    return [2 /*return*/, response.data];
                case 2:
                    error_2 = _b.sent();
                    console.error('Failed to fetch machines:', ((_a = error_2.response) === null || _a === void 0 ? void 0 : _a.data) || error_2.message);
                    return [2 /*return*/, []];
                case 3: return [2 /*return*/];
            }
        });
    });
}
function startWorker() {
    return __awaiter(this, void 0, void 0, function () {
        var allMachines, machinesToUpdate;
        var _this = this;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, login()];
                case 1:
                    _a.sent();
                    return [4 /*yield*/, getMachines()];
                case 2:
                    allMachines = _a.sent();
                    if (allMachines.length === 0) {
                        console.log('No machines found to update.');
                        return [2 /*return*/];
                    }
                    machinesToUpdate = allMachines.slice(0, NUM_MACHINES_TO_UPDATE);
                    console.log("Starting worker to update ".concat(machinesToUpdate.length, " machines..."));
                    setInterval(function () {
                        machinesToUpdate.forEach(function (machine) { return __awaiter(_this, void 0, void 0, function () {
                            var newTemperature, error_3;
                            var _a;
                            return __generator(this, function (_b) {
                                switch (_b.label) {
                                    case 0:
                                        _b.trys.push([0, 2, , 3]);
                                        newTemperature = Math.floor(Math.random() * (100 - 20 + 1)) + 20;
                                        return [4 /*yield*/, axios_1.default.post("".concat(API_BASE_URL, "/machines/").concat(machine.id, "/update"), { temperature: newTemperature }, { headers: { Authorization: "Bearer ".concat(authToken) } })];
                                    case 1:
                                        _b.sent();
                                        console.log("Updated machine ".concat(machine.name, " (ID: ").concat(machine.id, ") - Temp: ").concat(newTemperature, "\u00B0C"));
                                        return [3 /*break*/, 3];
                                    case 2:
                                        error_3 = _b.sent();
                                        console.error("Failed to update temperature for machine ".concat(machine.name, " (ID: ").concat(machine.id, "):"), ((_a = error_3.response) === null || _a === void 0 ? void 0 : _a.data) || error_3.message);
                                        return [3 /*break*/, 3];
                                    case 3: return [2 /*return*/];
                                }
                            });
                        }); });
                    }, UPDATE_INTERVAL_TEMP_MS);
                    // Update energy consumption at UPDATE_INTERVAL_ENERGY_MS
                    setInterval(function () {
                        machinesToUpdate.forEach(function (machine) { return __awaiter(_this, void 0, void 0, function () {
                            var newEnergyConsumption, error_4;
                            var _a;
                            return __generator(this, function (_b) {
                                switch (_b.label) {
                                    case 0:
                                        _b.trys.push([0, 2, , 3]);
                                        newEnergyConsumption = Math.floor(Math.random() * (1000 - 100 + 1)) + 100;
                                        return [4 /*yield*/, axios_1.default.post("".concat(API_BASE_URL, "/machines/").concat(machine.id, "/update"), { energyConsumption: newEnergyConsumption }, { headers: { Authorization: "Bearer ".concat(authToken) } })];
                                    case 1:
                                        _b.sent();
                                        console.log("Updated machine ".concat(machine.name, " (ID: ").concat(machine.id, ") - Energy: ").concat(newEnergyConsumption, " kWh"));
                                        return [3 /*break*/, 3];
                                    case 2:
                                        error_4 = _b.sent();
                                        console.error("Failed to update energy consumption for machine ".concat(machine.name, " (ID: ").concat(machine.id, "):"), ((_a = error_4.response) === null || _a === void 0 ? void 0 : _a.data) || error_4.message);
                                        return [3 /*break*/, 3];
                                    case 3: return [2 /*return*/];
                                }
                            });
                        }); });
                    }, UPDATE_INTERVAL_ENERGY_MS);
                    return [2 /*return*/];
            }
        });
    });
}
startWorker();
