const express = require("express");
const router = express.Router();
const Cart = require("../models/Cart");

// POST /api/cart - Add a product to cart
router.post("/", async (req, res) => {
  try {
    const { userName, productId, quantity } = req.body;

    // Check if the same user already has this product in cart
    let existingItem = await Cart.findOne({ userName, productId });
    if (existingItem) {
      existingItem.quantity += quantity || 1;
      const updatedItem = await existingItem.save();
      return res.status(200).json(updatedItem);
    }

    const cartItem = new Cart({
      userName,
      productId,
      quantity: quantity || 1,
    });

    const savedItem = await cartItem.save();
    res.status(201).json(savedItem);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// GET /api/cart/:userName - Retrieve cart items of a user
router.get("/:userName", async (req, res) => {
  try {
    const cartItems = await Cart.find({
      userName: req.params.userName,
    }).populate("productId");
    res.status(200).json(cartItems);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/cart/:id - Update product quantity
router.put("/:id", async (req, res) => {
  try {
    const updatedItem = await Cart.findByIdAndUpdate(
      req.params.id,
      { quantity: req.body.quantity },
      { new: true, runValidators: true },
    );
    if (!updatedItem) {
      return res.status(404).json({ message: "Cart item not found" });
    }
    res.status(200).json(updatedItem);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE /api/cart/:id - Remove an item from cart
router.delete("/:id", async (req, res) => {
  try {
    const deletedItem = await Cart.findByIdAndDelete(req.params.id);
    if (!deletedItem) {
      return res.status(404).json({ message: "Cart item not found" });
    }
    res.status(200).json({ message: "Item removed from cart successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
