package com.crumbandcrust.exception;

import java.util.Map;

public class OrderValidationException extends RuntimeException {
    private final Map<String, String> fieldErrors;

    public OrderValidationException(String message, Map<String, String> fieldErrors) {
        super(message);
        this.fieldErrors = fieldErrors;
    }

    public Map<String, String> getFieldErrors() {
        return fieldErrors;
    }
}
