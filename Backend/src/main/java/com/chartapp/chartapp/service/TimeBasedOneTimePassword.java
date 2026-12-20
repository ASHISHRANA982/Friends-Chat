
package com.chartapp.chartapp.service;

import com.chartapp.chartapp.entity.User;
import com.chartapp.chartapp.exception.InvalidCredentials;
import com.chartapp.chartapp.exception.UserNotFound;
import com.chartapp.chartapp.repository.UserRepo;

import dev.samstevens.totp.code.CodeVerifier;
import dev.samstevens.totp.code.DefaultCodeGenerator;
import dev.samstevens.totp.code.DefaultCodeVerifier;
import dev.samstevens.totp.qr.QrData;
import dev.samstevens.totp.secret.DefaultSecretGenerator;
import dev.samstevens.totp.secret.SecretGenerator;
import dev.samstevens.totp.time.SystemTimeProvider;
import dev.samstevens.totp.code.HashingAlgorithm;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TimeBasedOneTimePassword {

    private static final int TOTP_PERIOD = 120;
    private static final int OTP_DIGITS = 6;

    private final SecretGenerator secretGenerator =
            new DefaultSecretGenerator();

    private final UserRepo userRepo;

    public TimeBasedOneTimePassword(UserRepo userRepo) {
        this.userRepo = userRepo;
    }

    public String getSecretKey() {
        return secretGenerator.generate();
    }

    public String getQrCodeUrl(String username, String secret) {

        QrData qrData = new QrData.Builder()
                .label(username)
                .issuer("Friends Chat")
                .secret(secret)
                .algorithm(HashingAlgorithm.SHA1)
                .period(TOTP_PERIOD)
                .digits(OTP_DIGITS)
                .build();

        return qrData.getUri();
    }

    public Boolean verifyCode(String secret, String code) {

        CodeVerifier verifier = new DefaultCodeVerifier(
                new DefaultCodeGenerator(),
                new SystemTimeProvider()
        );

        return verifier.isValidCode(secret, code);
    }

    @Transactional
    public boolean verifyCodeWithLogin(
            String secret,
            String code,
            int userId) {

        validateOtpFormat(code);

        User user = userRepo.findById(userId)
                .orElseThrow(() ->
                        new UserNotFound("User not found"));

        if (!verifyCode(secret, code)) {
            throw new InvalidCredentials(
                    "Incorrect Authenticator Code");
        }

        user.setSecretAuth(secret);
        userRepo.save(user);

        return true;
    }

    public User verifyCodeWithoutLogin(
            String code,
            String phoneNo) {

        validateOtpFormat(code);

        User user = userRepo.findByPhoneNo(phoneNo);

        if (user == null || user.getUserLogin() == null) {
            throw new UserNotFound("Invalid phoneNo validate once");
        }

        if (user.getSecretAuth() == null ||
                user.getSecretAuth().isEmpty()) {
            throw new RuntimeException(
                    "Multi Factor Authentication Not Enabled");
        }

        if (!verifyCode(user.getSecretAuth(), code)) {
            throw new InvalidCredentials(
                    "Incorrect Authenticator Code");
        }

        return user;
    }

    private void validateOtpFormat(String code) {

        if (code == null || !code.matches("\\d{6}")) {
            throw new InvalidCredentials(
                    "OTP must contain exactly 6 digits");
        }
    }
}
