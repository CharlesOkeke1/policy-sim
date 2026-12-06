package org.cokeke.policysim.requests;

public record ChangePasswordRequest(String newPassword, String deviceInfo, String location) {}
