package com.reycel.bikerental.service;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.reycel.bikerental.dto.RentalDtos.CreateRentalRequest;
import com.reycel.bikerental.dto.RentalDtos.RentalResponse;
import com.reycel.bikerental.dto.RentalDtos.UpdateRentalRequest;
import com.reycel.bikerental.entity.Bike;
import com.reycel.bikerental.entity.BikeStatus;
import com.reycel.bikerental.entity.Payment;
import com.reycel.bikerental.entity.PaymentStatus;
import com.reycel.bikerental.entity.Rental;
import com.reycel.bikerental.entity.RentalStatus;
import com.reycel.bikerental.exception.ApiException;
import com.reycel.bikerental.repository.BikeRepository;
import com.reycel.bikerental.repository.PaymentRepository;
import com.reycel.bikerental.repository.RentalRepository;
import com.reycel.bikerental.util.Codes;

@Service
@Transactional
public class RentalService {

    public static final ZoneId MANILA = ZoneId.of("Asia/Manila");

    private final RentalRepository rentals;
    private final BikeRepository bikes;
    private final PaymentRepository payments;

    public RentalService(RentalRepository rentals, BikeRepository bikes, PaymentRepository payments) {
        this.rentals = rentals;
        this.bikes = bikes;
        this.payments = payments;
    }

    /** Newest first, like the Rentals table. */
    @Transactional(readOnly = true)
    public List<RentalResponse> findAll(RentalStatus status) {
        Sort newestFirst = Sort.by(Sort.Direction.DESC, "id");
        List<Rental> found = status == null
                ? rentals.findAll(newestFirst)
                : rentals.findAllByStatus(status, newestFirst);

        Map<Integer, PaymentStatus> paymentStatuses = payments
                .findAllByRentalIdIn(found.stream().map(Rental::getId).toList()).stream()
                .collect(Collectors.toMap(p -> p.getRental().getId(), Payment::getPaymentStatus));

        return found.stream().map(r -> RentalResponse.from(r, paymentStatuses.get(r.getId()))).toList();
    }

    @Transactional(readOnly = true)
    public RentalResponse findById(Integer id) {
        return toResponse(getEntity(id));
    }

    public RentalResponse create(CreateRentalRequest request) {
        Bike bike = findBike(request.bikeId());
        if (bike.getStatus() != BikeStatus.AVAILABLE) {
            throw bikeNotAvailable(bike);
        }
        LocalDateTime rentalDate = request.rentalDate() == null
                ? LocalDateTime.now(MANILA).truncatedTo(ChronoUnit.MINUTES)
                : request.rentalDate();

        Rental rental = new Rental();
        rental.setBike(bike);
        rental.setCustomerName(request.customerName().trim());
        rental.setRentalDate(rentalDate);
        rental.setExpectedReturnDate(request.expectedReturnDate());
        rental.setTotalAmount(computeTotal(bike, rentalDate, request.expectedReturnDate()));
        rental.setStatus(RentalStatus.PENDING);
        bike.setStatus(BikeStatus.RENTED);

        return RentalResponse.from(rentals.save(rental), null);
    }

    public RentalResponse update(Integer id, UpdateRentalRequest request) {
        Rental rental = getEntity(id);
        Bike oldBike = rental.getBike();
        Bike newBike = oldBike.getId().equals(request.bikeId()) ? oldBike : findBike(request.bikeId());
        RentalStatus newStatus = request.status();

        BigDecimal newTotal = computeTotal(newBike, request.rentalDate(), request.expectedReturnDate());
        if (newTotal.compareTo(rental.getTotalAmount()) != 0 && payments.existsByRentalId(id)) {
            throw ApiException.conflict("expectedReturnDate",
                    "This rental already has a payment, so its bike and times can't change the total ("
                            + Codes.peso(rental.getTotalAmount()) + ").");
        }

        // Free the old bike first, then claim the new one (it may be the same bike).
        if (rental.getStatus().holdsBike()) {
            oldBike.setStatus(BikeStatus.AVAILABLE);
        }
        if (newStatus.holdsBike()) {
            if (newBike.getStatus() != BikeStatus.AVAILABLE) {
                throw bikeNotAvailable(newBike);
            }
            newBike.setStatus(BikeStatus.RENTED);
        }

        LocalDateTime actualReturn = null;
        if (newStatus.isReturned()) {
            actualReturn = request.actualReturnDate() != null
                    ? request.actualReturnDate()
                    : LocalDateTime.now(MANILA).truncatedTo(ChronoUnit.MINUTES);
            if (actualReturn.isBefore(request.rentalDate())) {
                throw ApiException.badRequest("actualReturnDate", "Actual return can't be before the rental date.");
            }
        }

        rental.setBike(newBike);
        rental.setCustomerName(request.customerName().trim());
        rental.setRentalDate(request.rentalDate());
        rental.setExpectedReturnDate(request.expectedReturnDate());
        rental.setActualReturnDate(actualReturn);
        rental.setTotalAmount(newTotal);
        rental.setStatus(newStatus);

        return toResponse(rental);
    }

    public void delete(Integer id) {
        Rental rental = getEntity(id);
        if (payments.existsByRentalId(id)) {
            throw ApiException.conflict(null,
                    "%s has a payment, so it can't be deleted.".formatted(Codes.rental(id)));
        }
        if (rental.getStatus().holdsBike()) {
            rental.getBike().setStatus(BikeStatus.AVAILABLE);
        }
        rentals.delete(rental);
    }

    public Rental getEntity(Integer id) {
        return rentals.findById(id)
                .orElseThrow(() -> ApiException.notFound("Rental %s was not found.".formatted(Codes.rental(id))));
    }

    /** Hourly rate x rented hours, with any started hour counted as a full hour. */
    private BigDecimal computeTotal(Bike bike, LocalDateTime start, LocalDateTime end) {
        if (!end.isAfter(start)) {
            throw ApiException.badRequest("expectedReturnDate", "Expected return must be after the rental date.");
        }
        long minutes = Duration.between(start, end).toMinutes();
        long hours = Math.max(1, (minutes + 59) / 60);
        return Codes.money(bike.getHourlyRate().multiply(BigDecimal.valueOf(hours)));
    }

    private Bike findBike(Integer bikeId) {
        return bikes.findById(bikeId)
                .orElseThrow(() -> ApiException.badRequest("bikeId", "Choose a bike that exists."));
    }

    private ApiException bikeNotAvailable(Bike bike) {
        return ApiException.conflict("bikeId",
                "%s is %s. Choose an available bike."
                        .formatted(Codes.bike(bike.getId()), bike.getStatus().name().toLowerCase()));
    }

    private RentalResponse toResponse(Rental rental) {
        PaymentStatus paymentStatus = payments.findByRentalId(rental.getId())
                .map(Payment::getPaymentStatus)
                .orElse(null);
        return RentalResponse.from(rental, paymentStatus);
    }
}
