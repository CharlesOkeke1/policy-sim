package org.cokeke.policysim.dtos;

public record UserRatingDTO(
    Long userId,
    Double rating
) {}