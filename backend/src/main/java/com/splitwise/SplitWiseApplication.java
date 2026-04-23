package com.splitwise;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
@EnableAsync
public class SplitWiseApplication {
//    Entry Point
    public static void main(String[] args) {
        SpringApplication.run(SplitWiseApplication.class, args);
    }
}
