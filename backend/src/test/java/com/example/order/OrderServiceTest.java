package com.example.order;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    // Team: Rahaf Al-Khatib and Ruaa Saati
    static final String STUDENT_ID = "202310324";   // Rahaf Al-Khatib
    static final String STUDENT_ID_2 = "202310135"; // Ruaa Saati
    static final String TEAM_ID = STUDENT_ID + "-" + STUDENT_ID_2;

    @Mock
    PaymentGateway gateway;

    @InjectMocks
    OrderService service;

    // ---------- happy path ----------

    @Test
    void successfulCheckoutReturnsPaidAndCorrectTotal() {
        when(gateway.charge(TEAM_ID, 60.0)).thenReturn(true);

        Order order = service.checkout(TEAM_ID, 2, 30);

        assertEquals("PAID", order.getStatus());
        assertEquals(60.0, order.getTotal(), 0.001);
        assertNotNull(order.getId());
        verify(gateway).charge(TEAM_ID, 60.0);
    }

    @Test
    void declinedPaymentReturnsFailed() {
        when(gateway.charge(TEAM_ID, 60.0)).thenReturn(false);

        Order order = service.checkout(TEAM_ID, 2, 30);

        assertEquals("FAILED", order.getStatus());
        verify(gateway).charge(TEAM_ID, 60.0);
    }

    // ---------- invalid input: the gateway must never be called ----------

    @Test
    void missingCustomerIdIsRejected() {
        assertThrows(IllegalArgumentException.class,
                () -> service.checkout(null, 2, 30));
        verifyNoInteractions(gateway);
    }

    @Test
    void blankCustomerIdIsRejected() {
        assertThrows(IllegalArgumentException.class,
                () -> service.checkout("  ", 2, 30));
        verifyNoInteractions(gateway);
    }

    @Test
    void zeroQuantityIsRejected() {
        // Defect 1: the original code only checked quantity < 0
        assertThrows(IllegalArgumentException.class,
                () -> service.checkout(TEAM_ID, 0, 30));
        verifyNoInteractions(gateway);
    }

    @Test
    void negativeQuantityIsRejected() {
        assertThrows(IllegalArgumentException.class,
                () -> service.checkout(TEAM_ID, -1, 30));
        verifyNoInteractions(gateway);
    }

    @Test
    void zeroUnitPriceIsRejected() {
        assertThrows(IllegalArgumentException.class,
                () -> service.checkout(TEAM_ID, 2, 0));
        verifyNoInteractions(gateway);
    }

    @Test
    void negativeUnitPriceIsRejected() {
        assertThrows(IllegalArgumentException.class,
                () -> service.checkout(TEAM_ID, 2, -5));
        verifyNoInteractions(gateway);
    }

    // ---------- discount boundary ----------

    @Test
    void subtotalOfExactly100GetsNoDiscount() {
        // Defect 2: the original code used >= 100 instead of > 100
        when(gateway.charge(TEAM_ID, 100.0)).thenReturn(true);

        Order order = service.checkout(TEAM_ID, 2, 50);

        assertEquals(100.0, order.getTotal(), 0.001);
        verify(gateway).charge(TEAM_ID, 100.0);
    }

    @Test
    void subtotalJustAbove100GetsTenPercentDiscount() {
        when(gateway.charge(TEAM_ID, 90.9)).thenReturn(true);

        Order order = service.checkout(TEAM_ID, 1, 101);

        assertEquals(90.9, order.getTotal(), 0.001);
        verify(gateway).charge(TEAM_ID, 90.9);
    }
}
