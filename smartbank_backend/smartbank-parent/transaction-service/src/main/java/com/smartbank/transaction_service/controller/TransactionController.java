package com.smartbank.transaction_service.controller;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.smartbank.transaction_service.entity.Transaction;
import com.smartbank.transaction_service.service.TransactionService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService service;

    @PostMapping("/transfer")
    public Transaction transfer(
            @RequestParam String from,
            @RequestParam String to,
            @RequestParam BigDecimal amount,
            @RequestHeader("X-User-Name") String username,
            @RequestHeader("X-User-Role") String role) {

        return service.transfer(from, to, amount, username, role);
    }
    
    @PostMapping("/deposit")
    public Transaction deposit(
            @RequestParam String accountNumber,
            @RequestParam BigDecimal amount,
            @RequestHeader("X-User-Name") String username,
            @RequestHeader("X-User-Role") String role) {

        return service.deposit(accountNumber, amount, username, role);
    }
    
    @PostMapping("/withdraw")
    public Transaction withdraw(
            @RequestParam String accountNumber,
            @RequestParam BigDecimal amount,
            @RequestHeader("X-User-Name") String username,
            @RequestHeader("X-User-Role") String role) {

        return service.withdraw(accountNumber, amount, username, role);
    }

    @GetMapping("/{accountNumber}")
    public List<Transaction> history(
            @PathVariable String accountNumber,
            @RequestHeader("X-User-Name") String username,
            @RequestHeader("X-User-Role") String role) {

    	return service.getHistory(accountNumber, username, role);
    }
}
