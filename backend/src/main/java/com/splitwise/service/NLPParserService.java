package com.splitwise.service;

import com.splitwise.dto.response.ParsedExpenseResponse;
import com.splitwise.entity.enums.ExpenseCategory;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * NLP-based expense text parser using regex and keyword matching.
 * Extracts: amount, category, and description from free-text like SMS or voice input.
 */
@Service
@Slf4j
public class NLPParserService {

    private static final Pattern AMOUNT_PATTERN = Pattern.compile(
            "(?:Rs\\.?|₹|INR|\\$|USD)?\\s*(\\d{1,7}(?:[,\\d]*)?(?:\\.\\d{1,2})?)",
            Pattern.CASE_INSENSITIVE);

    private static final Map<ExpenseCategory, String[]> CATEGORY_KEYWORDS = Map.ofEntries(
            Map.entry(ExpenseCategory.FOOD, new String[]{
                    "food", "restaurant", "dinner", "lunch", "breakfast", "pizza","burger","meal",
                    "eat","snack","coffee","cafe","bakery","biryani","thali","swiggy","zomato"}),
            Map.entry(ExpenseCategory.TRANSPORT, new String[]{
                    "uber","ola","taxi","cab","bus","train","metro","auto","petrol","fuel",
                    "flight","rapido","rickshaw","irctc","booking","toll"}),
            Map.entry(ExpenseCategory.ACCOMMODATION, new String[]{
                    "hotel","airbnb","hostel","stay","rent","accommodation","lodge","oyo"}),
            Map.entry(ExpenseCategory.ENTERTAINMENT, new String[]{
                    "movie","cinema","concert","show","ticket","game","netflix","spotify","prime"}),
            Map.entry(ExpenseCategory.GROCERIES, new String[]{
                    "grocery","groceries","supermarket","vegetables","fruits","milk","bread",
                    "big bazaar","dmart","reliance fresh"}),
            Map.entry(ExpenseCategory.UTILITIES, new String[]{
                    "electricity","water","gas","wifi","internet","phone","utility","bill","recharge"}),
            Map.entry(ExpenseCategory.HEALTH, new String[]{
                    "medicine","doctor","hospital","pharmacy","medical","health","clinic","apollo"}),
            Map.entry(ExpenseCategory.RENT, new String[]{"rent","housing","apartment","flat","pg"}),
            Map.entry(ExpenseCategory.SUBSCRIPTION, new String[]{
                    "subscription","netflix","spotify","amazon","youtube","hotstar","membership"}),
            Map.entry(ExpenseCategory.TRAVEL, new String[]{
                    "travel","trip","vacation","holiday","tour","makemytrip","cleartrip"})
    );

    public ParsedExpenseResponse parseExpenseFromText(String text) {
        String cleanText = text.trim();
        BigDecimal amount = extractAmount(cleanText);
        ExpenseCategory category = detectCategory(cleanText);
        String description = extractDescription(cleanText, amount);

        return ParsedExpenseResponse.builder()
                .description(description)
                .amount(amount)
                .category(category)
                .confidence(amount != null ? "HIGH" : "LOW")
                .originalText(cleanText)
                .build();
    }

    private BigDecimal extractAmount(String text) {
        Matcher matcher = AMOUNT_PATTERN.matcher(text);
        BigDecimal maxAmount = null;
        while (matcher.find()) {
            try {
                String numStr = matcher.group(1).replace(",", "");
                BigDecimal val = new BigDecimal(numStr);
                if (val.compareTo(BigDecimal.ZERO) > 0 && val.compareTo(new BigDecimal("1000000")) < 0) {
                    if (maxAmount == null || val.compareTo(maxAmount) > 0) maxAmount = val;
                }
            } catch (NumberFormatException ignored) {}
        }
        return maxAmount;
    }

    private ExpenseCategory detectCategory(String text) {
        String lower = text.toLowerCase();
        for (Map.Entry<ExpenseCategory, String[]> entry : CATEGORY_KEYWORDS.entrySet()) {
            for (String kw : entry.getValue()) {
                if (lower.contains(kw)) return entry.getKey();
            }
        }
        return ExpenseCategory.OTHER;
    }

    private String extractDescription(String text, BigDecimal amount) {
        String desc = text.replaceAll("(?:Rs\\.?|₹|INR|\\$)?\\s*\\d+(?:[,\\d]*)?(?:\\.\\d{1,2})?", "").trim();
        desc = desc.replaceAll("\\s+", " ").trim();
        if (desc.isEmpty()) return amount != null ? "Expense of ₹" + amount : text;
        // Capitalize first letter
        return Character.toUpperCase(desc.charAt(0)) + desc.substring(1);
    }
}
