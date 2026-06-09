package com.smartbank.account_service.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.smartbank.account_service.model.*;
import com.smartbank.account_service.repository.AccountRepository;
import com.smartbank.account_service.client.NotificationClient;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AccountService {

    private final AccountRepository repository;
    private final NotificationClient notificationClient;

    public Account createAccount(String username, AccountType type) {

        Account account = new Account();
        account.setAccountNumber("ACC" + System.currentTimeMillis());
        account.setUsername(username);
        account.setAccountType(type);
        account.setBalance(BigDecimal.ZERO);
        account.setStatus(AccountStatus.ACTIVE);

        Account saved = repository.save(account);

        try {
            notificationClient.sendNotification("ADMIN", new NotificationClient.NotificationRequest(
                    saved.getUsername(),
                    "Bank Account Created",
                    "Your bank account " + saved.getAccountNumber() + " (" + saved.getAccountType() + ") has been successfully created. Initial balance is $0.00."
            ));
        } catch (Exception ex) {
            System.err.println("Failed to send account creation notification: " + ex.getMessage());
        }

        return saved;
    }

    public Account getByAccountNumber(String accountNumber) {
        return repository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new RuntimeException("Account not found"));
    }

    @Transactional
    public Account credit(String accountNumber,
            BigDecimal amount,
            String loggedUser,
            String role) {

        if (amount.compareTo(BigDecimal.ZERO) <= 0)
            throw new RuntimeException("Invalid amount");

        Account account = getByAccountNumber(accountNumber);

        // validateOwnership(account, loggedUser, role);

        if (account.getStatus() != AccountStatus.ACTIVE)
            throw new RuntimeException("Account blocked");

        account.setBalance(account.getBalance().add(amount));

        return repository.save(account);
    }

    @Transactional
    public Account debit(String accountNumber,
            BigDecimal amount,
            String loggedUser,
            String role) {

        if (amount.compareTo(BigDecimal.ZERO) <= 0)
            throw new RuntimeException("Invalid amount");

        Account account = getByAccountNumber(accountNumber);

        validateOwnership(account, loggedUser, role);

        if (account.getStatus() != AccountStatus.ACTIVE)
            throw new RuntimeException("Account blocked");

        if (account.getBalance().compareTo(amount) < 0)
            throw new RuntimeException("Insufficient balance");

        account.setBalance(account.getBalance().subtract(amount));

        return repository.save(account);
    }

    public List<Account> getAccountsByUsername(String username) {
        return repository.findByUsername(username);
    }

    private void validateOwnership(Account account,
            String loggedUser,
            String role) {

        if (role.equalsIgnoreCase("ADMIN"))
            return;

        if (!account.getUsername().equalsIgnoreCase(loggedUser)) {
            throw new RuntimeException("You can only operate your own account");
        }
    }

    @Transactional
    public void deleteAccount(String accountNumber) {
        Account account = repository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new RuntimeException("Account not found: " + accountNumber));
        repository.delete(account);
    }

    @Transactional
    public Account updateStatus(String accountNumber, AccountStatus status) {
        Account account = getByAccountNumber(accountNumber);
        account.setStatus(status);
        return repository.save(account);
    }
}