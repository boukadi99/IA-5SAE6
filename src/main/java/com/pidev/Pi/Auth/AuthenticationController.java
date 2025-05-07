package com.pidev.Pi.Auth;

import com.pidev.Pi.user.User;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.mail.MessagingException;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "http://localhost:4200") // Allow requests from Angular frontend

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
 public class AuthenticationController {
    @Autowired

     AuthenticationService service;


    @PostMapping("/register")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public ResponseEntity<?> register
            (@RequestBody @Valid RegistrationRequest request
            ) throws Throwable {
        service.registerProf(request);
        return ResponseEntity.accepted().build();
    }
    @PostMapping("/registerAdmin")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public ResponseEntity<?> registerAdmin
            (@RequestBody @Valid RegistrationRequest request
            ) throws Throwable {
        service.registerAdmin(request);
        return ResponseEntity.accepted().build();
    }

    @PostMapping("/registerEtudiant")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public ResponseEntity<?> registerEtudiant
            (@RequestBody @Valid RegistrationRequest request
            ) throws Throwable {
        service.registerEtudiant(request);
        return ResponseEntity.accepted().build();


    }
    @PostMapping("/authenticate")
     public ResponseEntity<AuthenticationResponse> authenticate(
              @RequestBody @Valid AuthenticationRequest request
    ) {
        return ResponseEntity.ok(service.authenticate(request));
    }

    @GetMapping("/getAll")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(service.getAllUsers());
    }

    @GetMapping("/activate-account")
    public void confirm(
            @RequestParam String token
    ) throws MessagingException {
        service.activateAccount(token);
    }


}
