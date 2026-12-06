package org.cokeke.policysim.exceptions;

public class ExpiredRequestException extends RuntimeException {
    public ExpiredRequestException(String msg) { super(msg); }
}
