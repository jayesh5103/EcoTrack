package com.ecotrack.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Global CORS Configuration for EcoTrack.
 * Allows the Phase 1 frontend (running on localhost:8000 or Capacitor apps)
 * to communicate seamlessly with the Spring Boot REST endpoints.
 */
@Configuration
public class CorsConfig {

    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/**")
                        .allowedOriginPatterns(
                                "http://localhost:*",
                                "http://127.0.0.1:*",
                                "http://172.29.*.*:*",
                                "http://192.168.*.*:*",
                                "http://10.*.*.*:*",
                                "https://*.loca.lt",
                                "https://*.lhr.life",
                                "capacitor://localhost",
                                "http://localhost",
                                "https://localhost"
                        )
                        .allowedMethods("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS")
                        .allowedHeaders("*")
                        .allowCredentials(true)
                        .maxAge(3600);
            }
        };
    }
}
