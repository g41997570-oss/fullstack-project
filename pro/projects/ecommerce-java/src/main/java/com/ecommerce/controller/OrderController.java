package com.ecommerce.controller;

import com.ecommerce.model.Address;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

class OrderRequest {
    private Address address;
    public Address getAddress() { return address; }
    public void setAddress(Address address) { this.address = address; }
}

@RestController
@RequestMapping("/api/orders")
@CrossOrigin("*")
public class OrderController {

    @PostMapping("/checkout")
    public ResponseEntity<?> checkout(@RequestBody OrderRequest orderRequest) {
        // Mock secure payment processing
        try {
            Thread.sleep(1000); // simulate payment gateway delay
        } catch (InterruptedException e) {
            e.printStackTrace();
        }
        
        return ResponseEntity.ok().body("{\"status\": \"success\", \"message\": \"Payment processed and order placed successfully.\"}");
    }
}
