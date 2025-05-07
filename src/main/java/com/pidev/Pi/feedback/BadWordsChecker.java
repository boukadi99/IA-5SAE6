package com.pidev.Pi.feedback;

import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.Map;

@Service
public class BadWordsChecker {

    private static final String API_KEY = "u4Iz+h1T0expI9KFqSfVpw==nC8MkuvAFigScWEN";


    public String cleanProfanity(String text) throws Exception {
        String encodedText = java.net.URLEncoder.encode(text, "UTF-8");
        URL url = new URL("https://api.api-ninjas.com/v1/profanityfilter?text=" + encodedText);

        HttpURLConnection connection = (HttpURLConnection) url.openConnection();
        connection.setRequestProperty("accept", "application/json");
        connection.setRequestProperty("X-Api-Key", API_KEY); // Ajoute la clé API ici

        InputStream responseStream = connection.getInputStream();
        ObjectMapper mapper = new ObjectMapper();
        JsonNode root = mapper.readTree(responseStream);

        return root.path("censored").asText(); // ✅ Champ correct
    }


}
