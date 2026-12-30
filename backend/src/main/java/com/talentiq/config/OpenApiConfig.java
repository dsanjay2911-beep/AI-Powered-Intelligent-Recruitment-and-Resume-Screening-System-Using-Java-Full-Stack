package com.talentiq.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI talentIqOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("TalentIQ AI REST API")
                        .version("0.1.0")
                        .description("AI-Powered Intelligent Recruitment and Resume Screening System Using Java Full Stack")
                        .contact(new Contact().name("TalentIQ AI Academic Team")));
    }
}
