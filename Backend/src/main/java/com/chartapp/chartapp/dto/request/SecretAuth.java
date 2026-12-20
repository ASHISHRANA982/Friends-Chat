package com.chartapp.chartapp.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record SecretAuth(

        @NotBlank(message = "secret code required")
        @Size(min = 6,max = 6, message = "secret code must be 6 digit")
        String code,
        @NotBlank(message = "Phone number is required")
        @Pattern(
                regexp = "^[6-9]\\d{9}$",
                message = "Invalid phone number"
        )
        String phoneNo,
        @NotBlank(message = "Password is required")
        @Pattern(
                regexp = "^(?=.*[A-Za-z])(?=.*[0-9])(?=.*[@#$%^&+=!]).{8,}$",
                message = "Password must be at least 8 characters and contain a letter, number and special character"
        )
        String password
) {}
