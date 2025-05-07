package com.pidev.Pi.gemini;

import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service
public class GeminiService {

    private static final String API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AIzaSyCV6ihUAjYKuiv3D_MeHPXIRjwItEh1ENo";

    public String generateResponseSuggestion(String description) {
        // Define a strict and specific prompt for Gemini
        String prompt = "You are a professional customer support assistant. A user submitted the following feedback:\n\n"
                + description + "\n\n"
                + "Please generate a clear, polite, and professional response in French. Your response should:\n"
                + "- Acknowledge the user's feedback\n"
                + "- Address the main issue mentioned in the feedback\n"
                + "- Ask for the following technical details (if relevant to the feedback):\n"
                + "    * The exact error message (if any)\n"
                + "    * Operating system used\n"
                + "    * Web browser and version\n"
                + "    * Since when the issue occurs\n"
                + "    * Any troubleshooting steps already tried\n"
                + "- Provide basic troubleshooting suggestions (e.g., restart device, check internet)\n"
                + "- End with a polite closing and offer further assistance\n\n"
                + "Write the full response in French, using professional paragraphs and without bullet lists or placeholders. "
                + "Return only the response without any explanation or formatting. The response should be tailored to the specific content of the user's feedback.";

        try {
            RestTemplate restTemplate = new RestTemplate();

            Map<String, Object> contentMap = Map.of("parts", List.of(Map.of("text", prompt)));
            Map<String, Object> requestBody = Map.of("contents", List.of(contentMap));

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

            ResponseEntity<Map> response = restTemplate.postForEntity(API_URL, entity, Map.class);
            List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.getBody().get("candidates");

            if (candidates != null && !candidates.isEmpty()) {
                Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
                List<Map<String, String>> parts = (List<Map<String, String>>) content.get("parts");
                String rawText = parts.get(0).get("text");

                // Clean the raw Gemini response (remove markdown and unnecessary artifacts)
                String cleanedResponse = rawText
                        .replaceAll("\\*\\*", "")          // Remove bold markdown
                        .replaceAll("\\[.*?\\]", "")       // Remove placeholders like [Your Name]
                        .replaceAll("\n{2,}", "\n\n")      // Normalize paragraph spacing
                        .trim();

                return cleanedResponse;
            }

        } catch (Exception e) {
            e.printStackTrace();
        }

        return "Could not generate suggestion.";
    }

}