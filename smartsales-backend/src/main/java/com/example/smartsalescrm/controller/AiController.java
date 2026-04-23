package com.example.smartsalescrm.controller;

import com.example.smartsalescrm.ai.AiService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final AiService aiService;

    public AiController(AiService aiService) {
        this.aiService = aiService;
    }

    @GetMapping("/lead-summary/{leadId}")
    public ResponseEntity<Map<String, String>> summarizeLead(@PathVariable Long leadId) {
        String summary = aiService.summarizeLeadNotes(leadId);
        return ResponseEntity.ok(Map.of("summary", summary));
    }
}
