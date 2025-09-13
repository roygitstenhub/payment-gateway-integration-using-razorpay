import express from "express";
import data from "./courses.json" with { type: "json" };
import orders from "./orders.json" with {type: "json"};
import cors from "cors";
import Razorpay from "razorpay"
import { writeFile } from "fs/promises"

const rzpInstance = new Razorpay({
  key_id: '',
  key_secret: ''
})

const app = express();
app.use(
  cors({
    origin: "http://localhost:5173",
  })
);
app.use(express.json())

app.get("/", (req, res) => {
  res.json(data);
});

app.post("/create/order", async (req, res) => {
  const { id, name, amount } = req.body
  const order = await rzpInstance.orders.create({
    amount: amount * 100, currency: "INR",
    notes: {
      courseId: id,
      courseName: name
    }
  })
  res.json({ orderId: order.id })
})

app.post('/complete/order', async (req, res) => {
  const { orderId, courseId, courseName, username, contact } = req.body
  const order = await rzpInstance.orders.fetch(orderId)
  if (!order) {
    return res.json({ error: "Invalid Order id", status: "failed" })
  }
  if (order.status === "paid") {
    orders.push({
      courseId,
      username,
      courseName,
      contact,
      orderStatus: "paid"
    })
    writeFile('./orders.json', JSON.stringify(orders, null, 2))
    return res.json({ message: "Order Created", status: "success" })
  }
  res.status(404).json({ error: "Order Incomplete", status: "failed" })
})

app.listen(4000, () => {
  console.log("Server started port 4000 ");
});
