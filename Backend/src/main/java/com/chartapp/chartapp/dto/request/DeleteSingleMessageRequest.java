package com.chartapp.chartapp.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record DeleteSingleMessageRequest(

        @NotNull(message = "invalid request missing something")
        @Positive(message = "number must be greater than 0")
        int receiverId,
        @NotNull(message = "invalid request missing something")
        @Positive(message = "number must be greater than 0")
        int messageId

) {}
