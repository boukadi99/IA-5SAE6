package com.pidev.Pi.feedback;



import com.pidev.Pi.feedback.Feedback;
import com.pidev.Pi.feedback.IFeedbackService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin(origins = "http://localhost:4200")
@RequestMapping("/feedbacks")
@RequiredArgsConstructor
public class FeedbackController {

    private final IFeedbackService feedbackService;

    @PostMapping("/add/{userId}")
    public ResponseEntity<Feedback> addFeedback(@RequestBody Feedback feedback, @PathVariable Long userId) {
        return ResponseEntity.ok(feedbackService.addFeedbackMots(feedback, userId));
    }

    @GetMapping("/gemini-response/{id}")
    public ResponseEntity<String> getGeminiResponse(@PathVariable Long id) {
        String response = feedbackService.generateResponseFromGemini(id);
        return ResponseEntity.ok(response);
    }


    @GetMapping("/all")
    public ResponseEntity<List<Feedback>> getAllFeedbacks() {
        return ResponseEntity.ok(feedbackService.getAllFeedbacks());
    }
    @GetMapping("/allValide")
    public ResponseEntity<List<Feedback>> getAllFeedbacksValide() {
        return ResponseEntity.ok(feedbackService.getAllFeedbacksValide());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Feedback> getFeedbackById(@PathVariable Long id) {
        return ResponseEntity.ok(feedbackService.getFeedbackById(id));
    }

    @PutMapping("/update/{id}")
    public ResponseEntity<Feedback> updateFeedback(@PathVariable Long id, @RequestBody Feedback feedback) {
        return ResponseEntity.ok(feedbackService.updateFeedback(id, feedback));
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<Void> deleteFeedback(@PathVariable Long id) {
        feedbackService.deleteFeedback(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/validate/{id}")
    public ResponseEntity<Feedback> validateFeedback(@PathVariable Long id) {
        Feedback validated = feedbackService.validateFeedback(id);
        return ResponseEntity.ok(validated);
    }
}

