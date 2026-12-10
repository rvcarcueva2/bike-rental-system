package com.reycel.bikerental.service;

import java.util.List;
import java.util.Locale;

import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.reycel.bikerental.dto.BikeDtos.BikeRequest;
import com.reycel.bikerental.dto.BikeDtos.BikeResponse;
import com.reycel.bikerental.entity.Bike;
import com.reycel.bikerental.entity.BikeStatus;
import com.reycel.bikerental.entity.Category;
import com.reycel.bikerental.exception.ApiException;
import com.reycel.bikerental.repository.BikeRepository;
import com.reycel.bikerental.repository.CategoryRepository;
import com.reycel.bikerental.repository.RentalRepository;
import com.reycel.bikerental.util.Codes;

@Service
@Transactional
public class BikeService {

    private final BikeRepository bikes;
    private final CategoryRepository categories;
    private final RentalRepository rentals;

    public BikeService(BikeRepository bikes, CategoryRepository categories, RentalRepository rentals) {
        this.bikes = bikes;
        this.categories = categories;
        this.rentals = rentals;
    }

    /** Newest first, like the Bikes table. Both filters are optional. */
    @Transactional(readOnly = true)
    public List<BikeResponse> findAll(BikeStatus status, Integer categoryId) {
        Specification<Bike> spec = Specification.unrestricted();
        if (status != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("status"), status));
        }
        if (categoryId != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("category").get("id"), categoryId));
        }
        return bikes.findAll(spec, Sort.by(Sort.Direction.DESC, "id")).stream().map(BikeResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public BikeResponse findById(Integer id) {
        return BikeResponse.from(getEntity(id));
    }

    public BikeResponse create(BikeRequest request) {
        BikeStatus status = request.status() == null ? BikeStatus.AVAILABLE : request.status();
        if (status == BikeStatus.RENTED) {
            throw rentedIsManaged();
        }
        Bike bike = new Bike();
        apply(bike, request);
        bike.setStatus(status);
        return BikeResponse.from(bikes.save(bike));
    }

    public BikeResponse update(Integer id, BikeRequest request) {
        Bike bike = getEntity(id);
        apply(bike, request);
        BikeStatus requested = request.status();
        if (requested != null && requested != bike.getStatus()) {
            // RENTED is set and cleared only by rentals, so a bike on a rental can't be freed by hand.
            if (bike.getStatus() == BikeStatus.RENTED) {
                throw ApiException.badRequest("status",
                        "%s is on a rental. It becomes Available when that rental is Completed."
                                .formatted(Codes.bike(id)));
            }
            if (requested == BikeStatus.RENTED) {
                throw rentedIsManaged();
            }
            bike.setStatus(requested);
        }
        return BikeResponse.from(bike);
    }

    public void delete(Integer id) {
        Bike bike = getEntity(id);
        if (bike.getStatus() != BikeStatus.AVAILABLE) {
            throw ApiException.conflict(null,
                    "%s's status is %s. Only Available bikes can be deleted."
                            .formatted(Codes.bike(id), statusLabel(bike.getStatus())));
        }
        if (rentals.existsByBikeId(id)) {
            throw ApiException.conflict(null,
                    "%s has rental records, so it can't be deleted. Set it to Maintenance instead."
                            .formatted(Codes.bike(id)));
        }
        bikes.delete(bike);
    }

    /** RENTED → "Rented", as the screens show it. */
    private static String statusLabel(BikeStatus status) {
        String name = status.name();
        return name.charAt(0) + name.substring(1).toLowerCase(Locale.ROOT);
    }

    public Bike getEntity(Integer id) {
        return bikes.findById(id)
                .orElseThrow(() -> ApiException.notFound("Bike %s was not found.".formatted(Codes.bike(id))));
    }

    private void apply(Bike bike, BikeRequest request) {
        Category category = categories.findById(request.categoryId())
                .orElseThrow(() -> ApiException.badRequest("categoryId", "Choose a category that exists."));
        bike.setCategory(category);
        bike.setName(request.name().trim());
        bike.setBrand(request.brand().trim());
        bike.setModel(request.model().trim());
        bike.setHourlyRate(Codes.money(request.hourlyRate()));
        bike.setDailyRate(request.dailyRate() == null ? null : Codes.money(request.dailyRate()));
    }

    private ApiException rentedIsManaged() {
        return ApiException.badRequest("status",
                "A bike becomes Rented only through a rental. Choose Available or Maintenance.");
    }
}
