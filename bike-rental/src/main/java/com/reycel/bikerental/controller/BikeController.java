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

import com.reycel.bikerental.dto.BikeDtos.BikeRequest;
import com.reycel.bikerental.dto.BikeDtos.BikeResponse;
import com.reycel.bikerental.entity.BikeStatus;
import com.reycel.bikerental.service.BikeService;

@RestController
@RequestMapping("/api/bikes")
public class BikeController {

    private final BikeService service;

    public BikeController(BikeService service) {
        this.service = service;
    }

    /** GET /api/bikes?status=AVAILABLE&amp;categoryId=1 (both optional) */
    @GetMapping
    public List<BikeResponse> findAll(@RequestParam(required = false) BikeStatus status,
                                      @RequestParam(required = false) Integer categoryId) {
        return service.findAll(status, categoryId);
    }

    @GetMapping("/{id}")
    public BikeResponse findById(@PathVariable Integer id) {
        return service.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BikeResponse create(@Valid @RequestBody BikeRequest request) {
        return service.create(request);
    }

    @PutMapping("/{id}")
    public BikeResponse update(@PathVariable Integer id, @Valid @RequestBody BikeRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Integer id) {
        service.delete(id);
    }
}
