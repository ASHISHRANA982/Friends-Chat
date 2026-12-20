package com.chartapp.chartapp.controller;

import com.chartapp.chartapp.dto.request.SecretAuth;
import com.chartapp.chartapp.entity.User;
import com.chartapp.chartapp.exception.InvalidCredentials;
import com.chartapp.chartapp.exception.SuccessClass;
import com.chartapp.chartapp.repository.UserRepo;
import com.chartapp.chartapp.security.GetSecurityId;
import com.chartapp.chartapp.service.TimeBasedOneTimePassword;
import com.chartapp.chartapp.service.UserLoginService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class PasswordAuthenticatorController {

    private final TimeBasedOneTimePassword timeBasedOneTimePassword;
    private final GetSecurityId getSecurityId;
    private final UserLoginService userLoginService;
    private final UserRepo userRepo;

    public PasswordAuthenticatorController(
            TimeBasedOneTimePassword timeBasedOneTimePassword,
            GetSecurityId getSecurityId,
            UserLoginService userLoginService,
            UserRepo userRepo) {

        this.timeBasedOneTimePassword = timeBasedOneTimePassword;
        this.getSecurityId = getSecurityId;
        this.userLoginService = userLoginService;
        this.userRepo = userRepo;
    }


    public record AuthResponse(String uri,String secret) {
    }


    @PreAuthorize("hasAuthority('USER')")
    @PostMapping("/getAuthQr")
    public ResponseEntity<SuccessClass> getQrCode(
            HttpServletRequest request) {

        int userId = getSecurityId.SecurityIdChecker(request);

        User user = userRepo.findById(userId)
                .orElseThrow(() ->
                        new InvalidCredentials("Invalid user credentials"));

        if (user.getSecretAuth() != null) {
            throw new InvalidCredentials(
                    "Two-factor authentication is already enabled"
            );
        }

        String secret = timeBasedOneTimePassword.getSecretKey();

        user.setPendingSecretAuth(secret);
        userRepo.save(user);

        String uri = timeBasedOneTimePassword.getQrCodeUrl(
                user.getUserLogin().getUsername(),
                secret
        );

        AuthResponse response = new AuthResponse(uri,secret);

        return ResponseEntity.ok(
                SuccessClass.success(
                        "QR code generated successfully",
                        response
                )
        );
    }


    public record RegisterAuth(

            @NotBlank(message = "Secret code required")
            @Pattern(
                    regexp = "\\d{6}",
                    message = "Secret code must contain 6 digits"
            )
            String code

    ) {
    }
    @PreAuthorize("hasAuthority('USER')")
    @PostMapping("/registerSecretAuth")
    public ResponseEntity<SuccessClass> registerSecretAuth(
            @Valid @RequestBody RegisterAuth registerAuth,
            HttpServletRequest request) {
        int userId = getSecurityId.SecurityIdChecker(request);

        User user = userRepo.findById(userId)
                .orElseThrow(() ->
                        new InvalidCredentials("Invalid user credentials"));

        String pendingSecret = user.getPendingSecretAuth();

        if (pendingSecret == null) {
            throw new InvalidCredentials(
                    "Please generate the QR code first"
            );
        }

        timeBasedOneTimePassword.verifyCodeWithLogin(
                pendingSecret,
                registerAuth.code(),
                userId
        );

        return ResponseEntity.ok(
                SuccessClass.success(
                        "Two-factor authentication enabled successfully",
                        null
                )
        );
    }


    @PostMapping("/forgetPasswordAuthCode")
    public ResponseEntity<SuccessClass> validateCode(
            @Valid @RequestBody SecretAuth secretAuth) {

        User user= timeBasedOneTimePassword.verifyCodeWithoutLogin(
                secretAuth.code(),
                secretAuth.phoneNo()
        );


        String message = userLoginService.forgetPassword(
                user.getUserLogin().getUsername(),
                secretAuth.password()
        );

        return ResponseEntity.ok(
                SuccessClass.success(message, null)
        );
    }
}

