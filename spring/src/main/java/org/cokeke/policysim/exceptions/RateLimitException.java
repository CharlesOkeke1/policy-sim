package org.cokeke.policysim.exceptions;

public class RateLimitException extends RuntimeException {
    public RateLimitException(String message) { super(message); }
}