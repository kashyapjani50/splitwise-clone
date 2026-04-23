package com.splitwise.controller;

import com.splitwise.dto.request.ParseTextRequest;
import com.splitwise.dto.response.ApiResponse;
import com.splitwise.dto.response.ParsedExpenseResponse;
import com.splitwise.service.NLPParserService;
import com.splitwise.service.OCRService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/parse")
@RequiredArgsConstructor
@Tag(name = "AI Parsing", description = "NLP and OCR expense auto-detection")
@SecurityRequirement(name = "bearerAuth")
public class ParseController {

    private final NLPParserService nlpParserService;
    private final OCRService ocrService;

    @PostMapping("/text")
    @Operation(summary = "Parse expense details from free text (SMS/voice)")
    public ResponseEntity<ApiResponse<ParsedExpenseResponse>> parseText(
            @Valid @RequestBody ParseTextRequest request) {
        return ResponseEntity.ok(ApiResponse.success(
                nlpParserService.parseExpenseFromText(request.getText())));
    }

    @PostMapping("/receipt")
    @Operation(summary = "Extract expense from receipt image (OCR)")
    public ResponseEntity<ApiResponse<ParsedExpenseResponse>> parseReceipt(
            @RequestParam("file") MultipartFile file) throws Exception {
        return ResponseEntity.ok(ApiResponse.success(ocrService.extractExpenseFromReceipt(file)));
    }
}
