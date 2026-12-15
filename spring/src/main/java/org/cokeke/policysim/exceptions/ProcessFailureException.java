package org.cokeke.policysim.exceptions;

public class ProcessFailureException extends RuntimeException {
    public int code;

    public ProcessFailureException(String message) {
        super(message);
    }

    public ProcessFailureException(String message, int code) {
        super(message);
        this.code = code;
    }
}