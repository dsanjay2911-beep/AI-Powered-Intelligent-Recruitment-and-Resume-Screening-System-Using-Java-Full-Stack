package com.talentiq;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class TalentIQApplication {

    public static void main(String[] args) {
        SpringApplication.run(TalentIQApplication.class, args);
    }
}
