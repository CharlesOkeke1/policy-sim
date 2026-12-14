package org.cokeke.policysim.controllers;

import java.util.List;

import org.cokeke.policysim.common.ApiResponse;
import org.cokeke.policysim.common.Environment;
import org.cokeke.policysim.models.Token;
import org.cokeke.policysim.security.AuthContextHolder;
import org.cokeke.policysim.security.EnvConfig;
import org.cokeke.policysim.services.TokenService;
import org.springframework.http.ResponseEntity;
import io.swagger.v3.oas.annotations.Hidden;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api")
@Tag(name = "Tokens", description = "Handles all token operations for user authentication")

public class TokenController {
    private final TokenService tokenService;
    private final AuthContextHolder holder;

    public TokenController(TokenService tokenService, AuthContextHolder holder) {
        this.tokenService = tokenService;
        this.holder = holder;
    }

    // @Hidden
    // @GetMapping(Environment.GET_TOKENS)
    // public ResponseEntity<ApiResponse<List<Token>>> getAllTokens() {
    //     List<Token> tokens = tokenService.getAllTokens();

    //     return ResponseEntity.ok(ApiResponse.ok(tokens));
    // }

    // @Hidden
    // @DeleteMapping(Environment.GET_TOKENS)
    // public ResponseEntity<ApiResponse<String>> deleteAllTokens() {
    //     tokenService.deleteAllTokens();

    //     return ResponseEntity.ok(ApiResponse.ok("All tokens successfully deleted."));
    // }

    @GetMapping(Environment.GET_USER_TOKEN)
    public ResponseEntity<ApiResponse<String>> getUserToken() {
        Token t = tokenService.findByUserId(holder.getCurrentUserId());
        return ResponseEntity.ok(ApiResponse.ok(t.getToken())); 
    }

}