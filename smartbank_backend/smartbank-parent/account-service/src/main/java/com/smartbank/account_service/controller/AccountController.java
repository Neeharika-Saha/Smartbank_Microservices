package com.smartbank.account_service.controller;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;

import com.smartbank.account_service.model.Account;
import com.smartbank.account_service.model.AccountType;
import com.smartbank.account_service.model.AccountStatus;
import com.smartbank.account_service.service.AccountService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/accounts")
@RequiredArgsConstructor
public class AccountController {

    private final AccountService service;

    @PostMapping
    public Account create(
            @RequestHeader("X-User-Name") String loggedInUser,
            @RequestHeader("X-User-Role") String role,
            @RequestParam AccountType type,
            @RequestParam(value = "username", required = false) String targetUsername) {

        String owner = loggedInUser;
        if (targetUsername != null && !targetUsername.trim().isEmpty()) {
            if (!"ADMIN".equals(role)) {
                throw new RuntimeException("Access Denied: Only ADMIN can create accounts on behalf of other users");
            }
            owner = targetUsername;
        }

        return service.createAccount(owner, type);
    }

    @GetMapping("/user/{username}")
    public List<Account> getByUser(@PathVariable String username,
            @RequestHeader("X-User-Name") String loggedUser,
            @RequestHeader("X-User-Role") String role) {
        if (!"ADMIN".equals(role) && !loggedUser.equals(username)) {
            throw new RuntimeException("You can only view your own accounts");
        }
        return service.getAccountsByUsername(username);
    }

    @GetMapping("/{accountNumber}")
    public Account get(@PathVariable String accountNumber,
            @RequestHeader("X-User-Name") String username,
            @RequestHeader("X-User-Role") String role) {

        Account account = service.getByAccountNumber(accountNumber);

        // Ownership validation
        if (!role.equals("ADMIN") &&
                !account.getUsername().equals(username)) {
            throw new RuntimeException("You can only view your own account");
        }

        return account;
    }

    @PostMapping("/{accountNumber}/credit")
    public Account credit(@PathVariable String accountNumber,
            @RequestParam BigDecimal amount,
            @RequestHeader("X-User-Name") String username,
            @RequestHeader("X-User-Role") String role) {

        return service.credit(accountNumber, amount, username, role);
    }

    @PostMapping("/{accountNumber}/debit")
    public Account debit(@PathVariable String accountNumber,
            @RequestParam BigDecimal amount,
            @RequestHeader("X-User-Name") String username,
            @RequestHeader("X-User-Role") String role) {

        return service.debit(accountNumber, amount, username, role);
    }

    @DeleteMapping("/{accountNumber}")
    public ResponseEntity<?> delete(@PathVariable String accountNumber,
            @RequestHeader("X-User-Name") String username,
            @RequestHeader("X-User-Role") String role) {

        if (!"ADMIN".equals(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Access Denied: Only ADMIN can delete bank accounts.");
        }

        service.deleteAccount(accountNumber);
        return ResponseEntity.ok("Bank account " + accountNumber + " deleted successfully.");
    }

    @PostMapping("/{accountNumber}/status")
    public Account updateStatus(@PathVariable String accountNumber,
            @RequestParam AccountStatus status,
            @RequestHeader("X-User-Role") String role) {

        if (!"ADMIN".equals(role)) {
            throw new RuntimeException("Access Denied: Only ADMIN can change account status");
        }

        return service.updateStatus(accountNumber, status);
    }
}
