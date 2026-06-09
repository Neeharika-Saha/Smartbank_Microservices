package com.smartbank.transaction_service.dto;

import java.math.BigDecimal;

import lombok.Data;

@Data
public class AccountResponse {

	private Long id;
    private String accountNumber;
    private String username;

    private String accountType;  
    private BigDecimal balance;
    private String status;
}
