package com.ecommerce.config;

import com.ecommerce.model.Product;
import com.ecommerce.model.User;
import com.ecommerce.repository.ProductRepository;
import com.ecommerce.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    @Override
    public void run(String... args) throws Exception {
        // Clear old items to enforce fresh seed payload
        productRepository.deleteAll();

        // Seed Default Admin User
        if (userRepository.findByEmail("admin@nexgen.com").isEmpty()) {
            User admin = new User(null, "System Admin", "admin@nexgen.com", "admin123", "ADMIN");
            userRepository.save(admin);
            System.out.println("✅ Default Admin user created: admin@nexgen.com / admin123");
        }

        // 15 realistic Flipkart-style products
        // Electronics
        productRepository.save(new Product(null, "Apple iPhone 15 Pro Max", "Electronics", 1199.00, "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400&q=80", "Bestseller", "Tomorrow", true, 4.9, 3205));
        productRepository.save(new Product(null, "Samsung Galaxy S24 Ultra", "Electronics", 1299.00, "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400&q=80", "New", "2 Days", true, 4.8, 1420));
        productRepository.save(new Product(null, "Sony WH-1000XM5 Noise Cancelling", "Electronics", 348.00, "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=400&q=80", "15% OFF", "Tomorrow", true, 4.7, 850));
        productRepository.save(new Product(null, "Dell XPS 15 OLED Laptop", "Electronics", 1499.00, "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=400&q=80", null, "3 Days", true, 4.6, 410));
        productRepository.save(new Product(null, "Apple Watch Series 9", "Electronics", 399.00, "https://images.unsplash.com/photo-1434493789847-2f02bca0ac5e?w=400&q=80", "Deal of the Day", "Tomorrow", true, 4.8, 2200));
        
        // Fashion
        productRepository.save(new Product(null, "Men's Premium Cotton T-Shirt", "Fashion", 24.99, "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&q=80", "Trending", "3 Days", false, 4.3, 2100));
        productRepository.save(new Product(null, "Levi's Classic Denim Jacket", "Fashion", 79.99, "https://images.unsplash.com/photo-1516257984-b1b4d707412e?w=400&q=80", "Hot", "Tomorrow", true, 4.6, 540));
        productRepository.save(new Product(null, "Nike Air Force 1 Sneakers", "Fashion", 129.99, "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80", "Bestseller", "2 Days", true, 4.8, 4200));
        productRepository.save(new Product(null, "Adidas Dri-FIT Training Shorts", "Fashion", 34.00, "https://images.unsplash.com/photo-1591195853828-11db59a68bc0?w=400&q=80", null, "Tomorrow", true, 4.5, 874));

        // Home Appliances
        productRepository.save(new Product(null, "Dyson V15 Absolute Vacuum", "Home", 699.00, "https://images.unsplash.com/photo-1558317374-067fb5f30001?w=400&q=80", "Sale", "Tomorrow", true, 4.7, 890));
        productRepository.save(new Product(null, "Philips 3200 Series Espresso Machine", "Home", 549.00, "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=400&q=80", "Top Rated", "3 Days", true, 4.9, 1150));
        productRepository.save(new Product(null, "LG 65-Inch 4K Smart OLED TV", "Home", 1499.00, "https://images.unsplash.com/photo-1593784991095-a205069470b6?w=400&q=80", "Deal of the Day", "Tomorrow", true, 4.7, 620));

        // Sports & Fitness
        productRepository.save(new Product(null, "Bowflex SelectTech 552 Dumbbells", "Sports", 399.99, "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=400&q=80", "Limited Stock", "4 Days", false, 4.8, 1305));
        productRepository.save(new Product(null, "Manduka PRO Yoga Mat", "Sports", 129.99, "https://images.unsplash.com/photo-1592432678016-e910b452f9a2?w=400&q=80", null, "2 Days", false, 4.6, 890));
        productRepository.save(new Product(null, "Hydro Flask Stainless Steel Bottle", "Sports", 39.95, "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&q=80", "Bestseller", "Tomorrow", true, 4.8, 5400));
    }
}
