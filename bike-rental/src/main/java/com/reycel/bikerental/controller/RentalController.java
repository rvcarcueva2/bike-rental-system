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

import com.reycel.bikerental.dto.RentalDtos.CreateRentalRequest;
import com.reycel.bikerental.dto.RentalDtos.RentalResponse;
import com.reycel.bikerental.dto.RentalDtos.UpdateRentalRequest;
import com.reycel.bikerental.entity.RentalStatus;
import com.reycel.bikerental.service.RentalService;

@RestController
@RequestMapping("/api/rentals")
public class RentalController {

    private final RentalService service;

    public RentalController(RentalService service) {
        this.service = service;
    }

    /** GET /api/rentals?status=PENDING (optional) */
    @GetMapping
    public List<RentalResponse> findAll(@RequestParam(required = false) RentalStatus status) {
        return service.findAll(status);
    }

    @GetMapping("/{id}")
    public RentalResponse findById(@PathVariable Integer id) {
        return service.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RentalResponse create(@Valid @RequestBody CreateRentalRequest request) {
        return service.create(request);
    }

    @PutMapping("/{id}")
    public RentalResponse update(@PathVariable Integer id, @Valid @RequestBody UpdateRentalRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Integer id) {
        service.delete(id);
    }
}
