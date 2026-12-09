package com.reycel.bikerental.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import com.reycel.bikerental.entity.Category;

public final class CategoryDtos {

    private CategoryDtos() {
    }

    public record CategoryRequest(
            @NotBlank(message = "Enter a category name.")
            @Size(max = 100, message = "Name can be at most 100 characters.")
            String name,

            @Size(max = 255, message = "Description can be at most 255 characters.")
            String description
    ) {
    }

    public record CategoryResponse(Integer id, String name, String description) {

        public static CategoryResponse from(Category category) {
            return new CategoryResponse(category.getId(), category.getName(), category.getDescription());
        }
    }
}
