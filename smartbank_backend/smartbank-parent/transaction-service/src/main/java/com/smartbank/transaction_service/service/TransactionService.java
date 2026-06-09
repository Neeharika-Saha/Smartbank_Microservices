package com.smartbank.transaction_service.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.smartbank.transaction_service.client.AccountClient;
import com.smartbank.transaction_service.client.NotificationClient;
import com.smartbank.transaction_service.dto.AccountResponse;
import com.smartbank.transaction_service.entity.Transaction;
import com.smartbank.transaction_service.entity.TransactionStatus;
import com.smartbank.transaction_service.entity.TransactionType;
import com.smartbank.transaction_service.repository.TransactionRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TransactionService {

    private final TransactionRepository repository;
    private final AccountClient accountClient;
    private final NotificationClient notificationClient;

    @Transactional
    public Transaction transfer(String from,
            String to,
            BigDecimal amount,
            String username,
            String role) {

        if (from.equals(to))
            throw new IllegalArgumentException("Cannot transfer to the same account");

        if (amount.compareTo(BigDecimal.ZERO) <= 0)
            throw new IllegalArgumentException("Amount must be greater than zero");

        Transaction tx = new Transaction();
        tx.setFromAccount(from);
        tx.setToAccount(to);
        tx.setAmount(amount);
        tx.setType(TransactionType.TRANSFER);
        tx.setTimestamp(LocalDateTime.now());

        AccountResponse senderAcc;
        try {
            // Step 1: Debit from source account
            senderAcc = accountClient.debit(from, amount, username, role);
        } catch (Exception e) {
            tx.setStatus(TransactionStatus.FAILED);
            repository.save(tx);
            throw new RuntimeException("Transfer failed: could not debit account " + from + ". " + e.getMessage());
        }

        AccountResponse receiverAcc;
        try {
            // Step 2: Credit to destination account
            receiverAcc = accountClient.credit(to, amount, username, role);
        } catch (Exception e) {
            // Compensation: reverse the debit
            try {
                accountClient.credit(from, amount, username, role);
            } catch (Exception compensationEx) {
                // Compensation itself failed — flag for manual intervention
                tx.setStatus(TransactionStatus.FAILED);
                repository.save(tx);
                throw new RuntimeException(
                        "CRITICAL: Transfer partially failed. Debit was made but could not be reversed. Manual intervention required.");
            }
            tx.setStatus(TransactionStatus.FAILED);
            repository.save(tx);
            throw new RuntimeException("Transfer failed: could not credit account " + to + ". Debit reversed.");
        }

        tx.setStatus(TransactionStatus.SUCCESS);
        Transaction savedTx = repository.save(tx);

        // Dispatch notifications for successful transfer
        try {
            // Notification for sender
            notificationClient.sendNotification("ADMIN", new NotificationClient.NotificationRequest(
                    senderAcc.getUsername(),
                    "Account Debited",
                    "Your account " + from + " was debited $" + amount + ". New balance is $" + senderAcc.getBalance() + "."
            ));

            // Notification for receiver
            notificationClient.sendNotification("ADMIN", new NotificationClient.NotificationRequest(
                    receiverAcc.getUsername(),
                    "Account Credited",
                    "You received $" + amount + " from " + senderAcc.getUsername() + " into account " + to + ". New balance is $" + receiverAcc.getBalance() + "."
            ));
        } catch (Exception ex) {
            System.err.println("Failed to send transfer notifications: " + ex.getMessage());
        }

        return savedTx;
    }

    @Transactional
    public Transaction deposit(String accountNumber,
            BigDecimal amount,
            String username,
            String role) {

        if (amount.compareTo(BigDecimal.ZERO) <= 0)
            throw new IllegalArgumentException("Amount must be greater than zero");

        // Validate account ownership: standard users can only deposit into their own account
        if (!"ADMIN".equalsIgnoreCase(role)) {
            try {
                com.smartbank.transaction_service.dto.AccountResponse account = accountClient.getAccount(accountNumber, username, role);
                if (account == null || !account.getUsername().equalsIgnoreCase(username)) {
                    throw new RuntimeException("Transaction Denied: You can only deposit into your own account");
                }
            } catch (Exception e) {
                throw new RuntimeException("Transaction Denied: You can only deposit into your own account");
            }
        }

        Transaction tx = new Transaction();
        tx.setToAccount(accountNumber);
        tx.setAmount(amount);
        tx.setType(TransactionType.DEPOSIT);
        tx.setTimestamp(LocalDateTime.now());

        try {
            AccountResponse acc = accountClient.credit(accountNumber, amount, username, role);
            tx.setStatus(TransactionStatus.SUCCESS);

            // Dispatch notification
            try {
                notificationClient.sendNotification("ADMIN", new NotificationClient.NotificationRequest(
                        acc.getUsername(),
                        "Account Credited",
                        "Your account " + accountNumber + " was credited $" + amount + " via deposit. New balance is $" + acc.getBalance() + "."
                ));
            } catch (Exception ex) {
                System.err.println("Failed to send deposit notification: " + ex.getMessage());
            }
        } catch (Exception e) {
            tx.setStatus(TransactionStatus.FAILED);
            repository.save(tx);
            throw new RuntimeException("Deposit failed: " + e.getMessage());
        }

        return repository.save(tx);
    }

    @Transactional
    public Transaction withdraw(String accountNumber,
            BigDecimal amount,
            String username,
            String role) {

        if (amount.compareTo(BigDecimal.ZERO) <= 0)
            throw new IllegalArgumentException("Amount must be greater than zero");

        Transaction tx = new Transaction();
        tx.setFromAccount(accountNumber);
        tx.setAmount(amount);
        tx.setType(TransactionType.WITHDRAW);
        tx.setTimestamp(LocalDateTime.now());

        try {
            AccountResponse acc = accountClient.debit(accountNumber, amount, username, role);
            tx.setStatus(TransactionStatus.SUCCESS);

            // Dispatch notification
            try {
                notificationClient.sendNotification("ADMIN", new NotificationClient.NotificationRequest(
                        acc.getUsername(),
                        "Account Debited",
                        "Your account " + accountNumber + " was debited $" + amount + " via withdrawal. New balance is $" + acc.getBalance() + "."
                ));
            } catch (Exception ex) {
                System.err.println("Failed to send withdraw notification: " + ex.getMessage());
            }
        } catch (Exception e) {
            tx.setStatus(TransactionStatus.FAILED);
            repository.save(tx);
            throw new RuntimeException("Withdraw failed: " + e.getMessage());
        }

        return repository.save(tx);
    }

    public List<Transaction> getHistory(String accountNumber, String username, String role) {
        return repository.findByFromAccountOrToAccountOrderByTimestampDesc(accountNumber, accountNumber);
    }
}
