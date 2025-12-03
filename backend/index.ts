import express, { Request, Response } from "express";

import * as path from "path";
import { testConnection } from "./db";
import {
  getUsers,
  getCars,
  login,
  register,
  updateUser,
  deleteUser,
  addCar,
  deleteCar,
  logout,
  buyCar,
} from "./routes";

testConnection();

const app = express()
console.log(app)
const PORT = 3000;
const frontEndDir = path.resolve(__dirname, "../frontend");

const clients: Response[] = [];

export function sseHandler(req: Request, res: Response) {
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
    "Access-Control-Allow-Origin": "*",
  });

  clients.push(res);

  req.on("close", () => {
    const index = clients.indexOf(res);
    if (index !== -1) clients.splice(index, 1);
  });
}

export function broadcastSSE(eventData: any) {
  const payload = `data: ${JSON.stringify(eventData)}\n\n`;
  clients.forEach((client) => {
    try {
      client.write(payload);
    } catch (err) {
      console.error("SSE client write error:", err);
    }
  });
}

app.use(express.json());
app.use(express.static(frontEndDir));
app.use(express.urlencoded({ extended: true }));

app.post("/login", login);
app.post("/register", register);
app.post("/logout", logout);

app.get("/users", getUsers);
app.get("/users/:id", getUsers);
app.put("/users/:id", updateUser);
app.delete("/users/:id", deleteUser);

app.get("/cars", getCars);
app.post("/cars", addCar);
app.post("/cars/:id/buy", buyCar);
app.delete("/cars/:id", deleteCar);

app.get("*", (_req, res) => {
  res.sendFile(path.join(frontEndDir, "index.html"));
});


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
