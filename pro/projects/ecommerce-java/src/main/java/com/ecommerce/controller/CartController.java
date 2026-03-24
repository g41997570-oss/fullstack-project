package com.ecommerce.controller;

import com.ecommerce.model.CartItem;
import com.ecommerce.model.Product;
import com.ecommerce.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin("*")
public class CartController {

    private List<CartItem> cart = new ArrayList<>();

    @Autowired
    private ProductRepository productRepository;

    @GetMapping
    public List<CartItem> getCart() {
        return cart;
    }

    @PostMapping("/add/{productId}")
    public List<CartItem> addToCart(@PathVariable Long productId) {
        // check if product exists in cart
        for (CartItem item : cart) {
            if (item.getProduct().getId().equals(productId)) {
                item.setQuantity(item.getQuantity() + 1);
                return cart;
            }
        }
        
        // If not mapped, fetch from database and add
        Product product = productRepository.findById(productId).orElseThrow(() -> new RuntimeException("Product not found"));
        cart.add(new CartItem(product, 1));
        return cart;
    }

    @PostMapping("/update/{productId}")
    public List<CartItem> updateCart(@PathVariable Long productId, @RequestParam int change) {
        for (int i = 0; i < cart.size(); i++) {
            CartItem item = cart.get(i);
            if (item.getProduct().getId().equals(productId)) {
                int newQty = item.getQuantity() + change;
                if (newQty <= 0) {
                    cart.remove(i);
                } else {
                    item.setQuantity(newQty);
                }
                break;
            }
        }
        return cart;
    }

    @DeleteMapping("/remove/{productId}")
    public List<CartItem> removeFromCart(@PathVariable Long productId) {
        cart.removeIf(item -> item.getProduct().getId().equals(productId));
        return cart;
    }

    @PostMapping("/clear")
    public List<CartItem> postClearCart() {
        cart.clear();
        return cart;
    }

    // Keeping original generic endpoints just in case
    @PostMapping
    public List<CartItem> addToCart(@RequestBody CartItem item) {
        cart.add(item);
        return cart;
    }

    @DeleteMapping
    public String clearCart() {
        cart.clear();
        return "Cart cleared";
    }
}