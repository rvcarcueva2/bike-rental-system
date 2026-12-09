package com.reycel.bikerental.service;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.reycel.bikerental.dto.CategoryDtos.CategoryRequest;
import com.reycel.bikerental.dto.CategoryDtos.CategoryResponse;
import com.reycel.bikerental.entity.Category;
import com.reycel.bikerental.exception.ApiException;
import com.reycel.bikerental.repository.BikeRepository;
import com.reycel.bikerental.repository.CategoryRepository;

@Service
@Transactional
public class CategoryService {

    private final CategoryRepository categories;
    private final BikeRepository bikes;

    public CategoryService(CategoryRepository categories, BikeRepository bikes) {
        this.categories = categories;
        this.bikes = bikes;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> findAll() {
        return categories.findAll(Sort.by("id")).stream().map(CategoryResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public CategoryResponse findById(Integer id) {
        return CategoryResponse.from(getEntity(id));
    }

    public CategoryResponse create(CategoryRequest request) {
        String name = request.name().trim();
        if (categories.existsByNameIgnoreCase(name)) {
            throw duplicateName(name);
        }
        Category category = new Category();
        apply(category, request);
        return CategoryResponse.from(categories.save(category));
    }

    public CategoryResponse update(Integer id, CategoryRequest request) {
        Category category = getEntity(id);
        String name = request.name().trim();
        if (categories.existsByNameIgnoreCaseAndIdNot(name, id)) {
            throw duplicateName(name);
        }
        apply(category, request);
        return CategoryResponse.from(category);
    }

    public void delete(Integer id) {
        Category category = getEntity(id);
        if (bikes.existsByCategoryId(id)) {
            throw ApiException.conflict(null, "This category still has bikes, so it can't be deleted.");
        }
        categories.delete(category);
    }

    Category getEntity(Integer id) {
        return categories.findById(id)
                .orElseThrow(() -> ApiException.notFound("Category %d was not found.".formatted(id)));
    }

    private void apply(Category category, CategoryRequest request) {
        category.setName(request.name().trim());
        String description = request.description();
        category.setDescription(description == null || description.isBlank() ? null : description.trim());
    }

    private ApiException duplicateName(String name) {
        return ApiException.conflict("name", "A category named \"%s\" already exists.".formatted(name));
    }
}
