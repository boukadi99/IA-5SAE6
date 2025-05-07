package com.pidev.Pi.feedback;

import com.pidev.Pi.user.User;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Feedback {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;

    @Column(nullable = false)
    private String content;
    @Column(nullable = false)
    private boolean valide; // Ajout de l'attribut
    private int rating; // You can set a range (e.g., 1-5)

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private boolean anonymous; // Ajout de l'attribut

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user; // Assuming feedback is linked to a user

    @PrePersist
    public void prePersist() {
        this.createdAt = LocalDateTime.now();

    }
}

