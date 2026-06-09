package com.smartbank.transaction_service.client;

import java.math.BigDecimal;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;

import com.smartbank.transaction_service.dto.AccountResponse;

@FeignClient(name = "account-service")
public interface AccountClient {

    @GetMapping("/api/accounts/{accountNumber}")
    AccountResponse getAccount(@PathVariable("accountNumber") String accountNumber,
                       @RequestHeader("X-User-Name") String username,
                       @RequestHeader("X-User-Role") String role);

    @PostMapping("/api/accounts/{accountNumber}/debit")
    AccountResponse debit(@PathVariable("accountNumber") String accountNumber,
                  @RequestParam("amount") BigDecimal amount,
                  @RequestHeader("X-User-Name") String username,
                  @RequestHeader("X-User-Role") String role);

    @PostMapping("/api/accounts/{accountNumber}/credit")
    AccountResponse credit(@PathVariable("accountNumber") String accountNumber,
                   @RequestParam("amount") BigDecimal amount,
                   @RequestHeader("X-User-Name") String username,
                   @RequestHeader("X-User-Role") String role);
}