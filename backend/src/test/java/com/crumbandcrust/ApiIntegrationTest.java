package com.crumbandcrust;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.startsWith;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String tomorrowAt(String time) {
        return LocalDate.now().plusDays(1).format(DateTimeFormatter.ISO_LOCAL_DATE) + "T" + time + ":00";
    }

    @Test
    void menuReturnsSeededItems() throws Exception {
        mockMvc.perform(get("/api/menu"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(6))))
                .andExpect(jsonPath("$[0].name").exists())
                .andExpect(jsonPath("$[0].price").exists());
    }

    @Test
    void createOrderCalculatesTotalsAndAppearsInAdminList() throws Exception {
        // Item 4 = Classic Butter Croissant (₹100.00), Item 7 = Almond Cinnamon Swirl (₹50.00)
        Map<String, Object> payload = Map.of(
                "customerName", "Ananya Rao",
                "phone", "9876543210",
                "pickupTime", tomorrowAt("10:30"),
                "items", List.of(
                        Map.of("menuItemId", 4, "quantity", 2),
                        Map.of("menuItemId", 7, "quantity", 1)
                )
        );

        String responseBody = mockMvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.reference", startsWith("CC-")))
                .andExpect(jsonPath("$.subtotal").value(250.00))
                .andExpect(jsonPath("$.tax").value(12.50))
                .andExpect(jsonPath("$.total").value(262.50))
                .andReturn()
                .getResponse()
                .getContentAsString();

        String reference = objectMapper.readTree(responseBody).get("reference").asText();

        mockMvc.perform(get("/api/admin/orders"))
                .andExpect(status().isUnauthorized());

        String adminBody = mockMvc.perform(get("/api/admin/orders")
                        .with(httpBasic("test-owner", "test-only-password")))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();

        var orders = objectMapper.readTree(adminBody);
        boolean found = false;
        for (var node : orders) {
            if (reference.equals(node.get("reference").asText())) {
                found = true;
                org.junit.jupiter.api.Assertions.assertEquals(
                        0,
                        node.get("total").decimalValue().compareTo(new java.math.BigDecimal("262.50"))
                );
            }
        }
        org.junit.jupiter.api.Assertions.assertTrue(found, "Expected order " + reference + " in admin list");
    }

    @Test
    void rejectsEmptyCartAndInvalidFields() throws Exception {
        Map<String, Object> payload = Map.of(
                "customerName", "   ",
                "phone", "1234567890",
                "pickupTime", tomorrowAt("07:00"),
                "items", List.of()
        );

        mockMvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.customerName").exists())
                .andExpect(jsonPath("$.fieldErrors.phone").exists())
                .andExpect(jsonPath("$.fieldErrors.items").exists());
    }

    @Test
    void rejectsPickupOutsideBakeryHours() throws Exception {
        Map<String, Object> payload = Map.of(
                "customerName", "Karthik",
                "phone", "8765432109",
                "pickupTime", tomorrowAt("21:00"),
                "items", List.of(Map.of("menuItemId", 1, "quantity", 1))
        );

        mockMvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.pickupTime").exists());
    }

    @Test
    void rejectsQuantityOverTwentyAcrossDuplicateLines() throws Exception {
        Map<String, Object> payload = Map.of(
                "customerName", "Meera",
                "phone", "7654321098",
                "pickupTime", tomorrowAt("12:00"),
                "items", List.of(
                        Map.of("menuItemId", 1, "quantity", 15),
                        Map.of("menuItemId", 1, "quantity", 6)
                )
        );

        mockMvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.items").exists());
    }

    @Test
    void idempotencyKeyReturnsSameOrderWithoutDuplicate() throws Exception {
        Map<String, Object> payload = Map.of(
                "customerName", "Vikram",
                "phone", "6543210987",
                "pickupTime", tomorrowAt("15:00"),
                "items", List.of(Map.of("menuItemId", 4, "quantity", 1))
        );

        String first = mockMvc.perform(post("/api/orders")
                        .header("Idempotency-Key", "idem-test-key-001")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        String second = mockMvc.perform(post("/api/orders")
                        .header("Idempotency-Key", "idem-test-key-001")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        String ref1 = objectMapper.readTree(first).get("reference").asText();
        String ref2 = objectMapper.readTree(second).get("reference").asText();
        org.junit.jupiter.api.Assertions.assertEquals(ref1, ref2);
    }
}
