package org.cokeke.policysim.dtos;

import org.cokeke.policysim.models.*;
public record GetUserByEmailHashResponse(Email email, User user) {    }
