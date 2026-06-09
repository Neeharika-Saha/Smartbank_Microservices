package com.smartbank.account_service;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.smartbank.account_service.model.Account;
import com.smartbank.account_service.model.AccountStatus;
import com.smartbank.account_service.repository.AccountRepository;
import com.smartbank.account_service.service.AccountService;
import com.smartbank.account_service.client.NotificationClient;

import java.math.BigDecimal;
import java.util.Optional;

@ExtendWith(MockitoExtension.class)
class AccountServiceApplicationTests {

    @Mock
    private AccountRepository accountRepository;

    @Mock
    private NotificationClient notificationClient;

    @InjectMocks
    private AccountService accountService;

    @Test
    void testDeposit_Success() {
        // Arrange: Create a mock account with initial balance $100.00
        Account mockAccount = new Account();
        mockAccount.setAccountNumber("ACC123");
        mockAccount.setBalance(new BigDecimal("100.00"));
        mockAccount.setStatus(AccountStatus.ACTIVE);

        when(accountRepository.findByAccountNumber("ACC123")).thenReturn(Optional.of(mockAccount));
        when(accountRepository.save(any(Account.class))).thenReturn(mockAccount);

        // Act: Deposit $50.00
        Account updatedAccount = accountService.credit("ACC123", new BigDecimal("50.00"), "john_doe", "USER");

        // Assert: Verify new balance is $150.00
        assertNotNull(updatedAccount);
        assertEquals(new BigDecimal("150.00"), updatedAccount.getBalance());
        verify(accountRepository, times(1)).save(mockAccount);
    }
}
