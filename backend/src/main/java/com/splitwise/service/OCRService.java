package com.splitwise.service;

import com.splitwise.dto.response.ParsedExpenseResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import net.sourceforge.tess4j.Tesseract;
import net.sourceforge.tess4j.TesseractException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.IOException;

@Service
@RequiredArgsConstructor
@Slf4j
public class OCRService {

    private final NLPParserService nlpParserService;

    @Value("${app.ocr.tessdata-path}")
    private String tessdataPath;

    public ParsedExpenseResponse extractExpenseFromReceipt(MultipartFile file)
            throws IOException, TesseractException {

        if (file.isEmpty()) throw new IllegalArgumentException("File is empty");

        BufferedImage image = ImageIO.read(file.getInputStream());
        if (image == null) throw new IllegalArgumentException("Unable to read image. Supported formats: JPG, PNG, BMP, TIFF");

        String extractedText;
        try {
            Tesseract tesseract = new Tesseract();
            tesseract.setDatapath(tessdataPath);
            tesseract.setLanguage("eng");
            tesseract.setPageSegMode(6); // Assume uniform block of text
            tesseract.setOcrEngineMode(1); // LSTM
            extractedText = tesseract.doOCR(image);
            log.info("OCR extracted {} characters", extractedText != null ? extractedText.length() : 0);
        } catch (TesseractException e) {
            log.warn("OCR failed, using filename as fallback: {}", e.getMessage());
            extractedText = file.getOriginalFilename() != null
                    ? file.getOriginalFilename().replaceAll("[._-]", " ") : "Receipt";
        }

        return nlpParserService.parseExpenseFromText(extractedText);
    }
}
