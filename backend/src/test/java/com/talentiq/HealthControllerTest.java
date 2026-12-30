package com.talentiq;

import com.talentiq.config.SecurityConfig;
import com.talentiq.controller.HealthController;
import com.talentiq.dto.HealthStatusResponse;
import com.talentiq.security.CustomUserDetailsService;
import com.talentiq.security.JwtService;
import com.talentiq.security.RestAccessDeniedHandler;
import com.talentiq.security.RestAuthenticationEntryPoint;
import com.talentiq.service.HealthService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.Map;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(HealthController.class)
@Import(SecurityConfig.class)
class HealthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private HealthService healthService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private CustomUserDetailsService customUserDetailsService;

    @MockitoBean
    private RestAuthenticationEntryPoint restAuthenticationEntryPoint;

    @MockitoBean
    private RestAccessDeniedHandler restAccessDeniedHandler;

    @Test
    void basicHealthEndpointReturnsUp() throws Exception {
        HealthStatusResponse response = new HealthStatusResponse(
                "UP",
                "TalentIQ AI Backend",
                "0.1.0",
                "development",
                Instant.now(),
                Map.of()
        );
        when(healthService.getBasicHealth()).thenReturn(response);

        mockMvc.perform(get("/api/v1/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("UP"))
                .andExpect(jsonPath("$.data.service").value("TalentIQ AI Backend"));
    }

    @Test
    void detailedHealthEndpointReturnsComponentStatuses() throws Exception {
        HealthStatusResponse response = new HealthStatusResponse(
                "UP",
                "TalentIQ AI Backend",
                "0.1.0",
                "development",
                Instant.now(),
                Map.of(
                        "mongodb", new HealthStatusResponse.ComponentStatus("UP", "Connected"),
                        "aiService", new HealthStatusResponse.ComponentStatus("UP", "Reachable")
                )
        );
        when(healthService.getDetailedHealth()).thenReturn(response);

        mockMvc.perform(get("/api/v1/health/details"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("UP"))
                .andExpect(jsonPath("$.data.components.mongodb.status").value("UP"))
                .andExpect(jsonPath("$.data.components.aiService.status").value("UP"));
    }
}
