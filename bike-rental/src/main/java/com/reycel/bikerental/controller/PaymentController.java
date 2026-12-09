package com.reycel.bikerental.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

import com.reycel.bikerental.dto.PaymentDtos.CreatePaymentRequest;
import com.reycel.bikerental.dto.PaymentDtos.PaymentResponse;
import com.reycel.bikerental.dto.PaymentDtos.SettleExtensionRequest;
import com.reycel.bikerental.dto.PaymentDtos.SettleOverdueRequest;
import com.reycel.bikerental.dto.PaymentDtos.UpdatePaymentRequest;
import com.reycel.bikerental.entity.PaymentStatus;
import com.reycel.bikerental.service.PaymentService;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService service;

    public PaymentController(PaymentService service) {
        this.service = service;
    }

    /** GET /api/payments?status=PARTIAL (optional) */
    @GetMapping
    public List<PaymentResponse> findAll(@RequestParam(required = false) PaymentStatus status) {
        return service.findAll(status);
    }

    @GetMapping("/{id}")
    public PaymentResponse findById(@PathVariable Integer id) {
        return service.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PaymentResponse create(@Valid @RequestBody CreatePaymentRequest request) {
        return service.create(request);
    }

    @PutMapping("/{id}")
    public PaymentResponse update(@PathVariable Integer id, @Valid @RequestBody UpdatePaymentRequest request) {
        return service.update(id, request);
    }

    @PostMapping("/{id}/settle-extension")
    public PaymentResponse settleExtension(@PathVariable Integer id,
                                           @Valid @RequestBody SettleExtensionRequest request) {
        return service.settleExtension(id, request);
    }

    @PostMapping("/{id}/settle-overdue")
    public PaymentResponse settleOverdue(@PathVariable Integer id, @Valid @RequestBody SettleOverdueRequest request) {
        return service.settleOverdue(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Integer id) {
        service.delete(id);
    }
}
