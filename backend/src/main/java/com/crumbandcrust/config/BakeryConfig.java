package com.crumbandcrust.config;

import java.time.Clock;
import java.time.ZoneId;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@EnableConfigurationProperties(BakeryProperties.class)
public class BakeryConfig {

    @Bean
    public Clock bakeryClock(BakeryProperties properties) {
        return Clock.system(ZoneId.of(properties.timezone()));
    }
}
