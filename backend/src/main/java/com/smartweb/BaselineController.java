package com.smartweb;

import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClientException;

@RestController
@RequestMapping("/api")
public class BaselineController {
    private static final List<String> CATEGORIES = List.of("Laptops", "Mobiles", "Electronics", "Furniture", "Bikes", "Vehicles");
    private final BaselineService service;

    public BaselineController(BaselineService service) {
        this.service = service;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of("ok", true, "service", "smartweb-spring-baseline");
    }

    @GetMapping("/baseline")
    public BaselineService.Result baseline(@RequestParam(defaultValue = "20") int size,
                                            @RequestParam(defaultValue = "8") int blockSize,
                                            @RequestParam(defaultValue = "60000") int maxPrice,
                                            @RequestParam(defaultValue = "Laptops") String category) {
        if (size != 20 && size != 200 && size != 1000) throw new IllegalArgumentException("Size must be 20, 200 or 1000");
        if (blockSize != 4 && blockSize != 8 && blockSize != 16) throw new IllegalArgumentException("Block size must be 4, 8 or 16");
        if (maxPrice < 0 || maxPrice > 100000000) throw new IllegalArgumentException("Invalid price limit");
        if (!CATEGORIES.contains(category)) throw new IllegalArgumentException("Invalid category");
        return service.run(size, blockSize, maxPrice, category);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> invalid(IllegalArgumentException error) {
        return ResponseEntity.badRequest().body(Map.of("error", error.getMessage()));
    }

    @ExceptionHandler({RestClientException.class, IllegalStateException.class})
    public ResponseEntity<Map<String, String>> unavailable(Exception error) {
        return ResponseEntity.status(HttpStatus.BAD_GATEWAY).body(Map.of("error", "Catalogue service is unavailable"));
    }
}
