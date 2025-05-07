package com.pidev.Pi.feedback;

import com.pidev.Pi.gemini.GeminiService;
import com.pidev.Pi.user.User;
import com.pidev.Pi.feedback.FeedbackRepository;
import com.pidev.Pi.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class FeedbackServiceImpl implements IFeedbackService {

    private final FeedbackRepository feedbackRepository;
    private final UserRepository userRepository;
    private final BadWordsChecker badWordsChecker;
    private final GeminiService geminiService;

    @Override
    public Feedback addFeedback(Feedback feedback, Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        feedback.setUser(user);
        feedback.setCreatedAt(LocalDateTime.now());
        return feedbackRepository.save(feedback);
    }

    @Override
    public Feedback addFeedbackMots(Feedback feedback, Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        try {
            String cleanedText = badWordsChecker.cleanProfanity(feedback.getContent());
            feedback.setContent(cleanedText);
        } catch (Exception e) {
            throw new RuntimeException("Erreur lors du nettoyage des propos : " + e.getMessage());
        }

        // Gemini analysis (moved to separate method)


        feedback.setUser(user);
        feedback.setCreatedAt(LocalDateTime.now());
        return feedbackRepository.save(feedback);
    }
    public String generateResponseFromGemini(Long feedbackId) {
        Feedback feedback = getFeedbackById(feedbackId);
        String feedbackContent = feedback.getContent();

        return geminiService.generateResponseSuggestion(feedbackContent);
    }




    @Override
    public List<Feedback> getAllFeedbacks() {
        return feedbackRepository.findAll();
    }

    @Override
    public List<Feedback> getAllFeedbacksValide() {
        return feedbackRepository.findByValideTrue();
    }

    @Override
    public Feedback getFeedbackById(Long id) {
        return feedbackRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Feedback not found"));
    }

    @Override
    public Feedback updateFeedback(Long id, Feedback feedback) {
        Feedback existingFeedback = getFeedbackById(id);
        existingFeedback.setContent(feedback.getContent());
        existingFeedback.setRating(feedback.getRating());
        return feedbackRepository.save(existingFeedback);
    }

    @Override
    public void deleteFeedback(Long id) {
        feedbackRepository.deleteById(id);
    }

    @Override
    public Feedback validateFeedback(Long id) {
        Feedback feedback = getFeedbackById(id);
        feedback.setValide(true);
        return feedbackRepository.save(feedback);
    }
}
