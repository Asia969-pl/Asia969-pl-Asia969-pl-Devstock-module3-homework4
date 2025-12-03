"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sseHandler = sseHandler;
exports.broadcastSSE = broadcastSSE;
const express_1 = __importDefault(require("express"));
const path = __importStar(require("path"));
const db_1 = require("./db");
const routes_1 = require("./routes");
(0, db_1.testConnection)();
const app = (0, express_1.default)();
console.log(app);
const PORT = 3000;
const frontEndDir = path.resolve(__dirname, "../frontend");
const clients = [];
function sseHandler(req, res) {
    res.writeHead(200, {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "Access-Control-Allow-Origin": "*",
    });
    clients.push(res);
    req.on("close", () => {
        const index = clients.indexOf(res);
        if (index !== -1)
            clients.splice(index, 1);
    });
}
function broadcastSSE(eventData) {
    const payload = `data: ${JSON.stringify(eventData)}\n\n`;
    clients.forEach((client) => {
        try {
            client.write(payload);
        }
        catch (err) {
            console.error("SSE client write error:", err);
        }
    });
}
app.use(express_1.default.json());
app.use(express_1.default.static(frontEndDir));
app.use(express_1.default.urlencoded({ extended: true }));
app.post("/login", routes_1.login);
app.post("/register", routes_1.register);
app.post("/logout", routes_1.logout);
app.get("/users", routes_1.getUsers);
app.get("/users/:id", routes_1.getUsers);
app.put("/users/:id", routes_1.updateUser);
app.delete("/users/:id", routes_1.deleteUser);
app.get("/cars", routes_1.getCars);
app.post("/cars", routes_1.addCar);
app.post("/cars/:id/buy", routes_1.buyCar);
app.delete("/cars/:id", routes_1.deleteCar);
app.get("*", (_req, res) => {
    res.sendFile(path.join(frontEndDir, "index.html"));
});
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
