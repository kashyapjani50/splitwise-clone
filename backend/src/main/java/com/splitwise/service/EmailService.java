package com.splitwise.service;

import com.splitwise.entity.Expense;
import com.splitwise.entity.Payment;
import com.splitwise.entity.User;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    @Async
    public void sendExpenseNotification(User user, Expense expense) {
        try {
            MimeMessage msg = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(msg, true, "UTF-8");
            helper.setFrom(fromEmail);
            helper.setTo(user.getEmail());
            helper.setSubject("[SplitWise] New expense: " + expense.getDescription());
            helper.setText(buildExpenseHtml(user, expense), true);
            mailSender.send(msg);
        } catch (Exception e) {
            log.warn("Failed to send expense email to {}: {}", user.getEmail(), e.getMessage());
        }
    }

    @Async
    public void sendPaymentNotification(Payment payment) {
        try {
            MimeMessage msg = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(msg, true, "UTF-8");
            helper.setFrom(fromEmail);
            helper.setTo(payment.getPayee().getEmail());
            helper.setSubject("[SplitWise] Payment received from " + payment.getPayer().getName());
            helper.setText(buildPaymentHtml(payment), true);
            mailSender.send(msg);
        } catch (Exception e) {
            log.warn("Failed to send payment email: {}", e.getMessage());
        }
    }

    @Async
    public void sendRecurringReminder(User user, Expense expense) {
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(fromEmail);
            msg.setTo(user.getEmail());
            msg.setSubject("[SplitWise] Recurring expense reminder: " + expense.getDescription());
            msg.setText("Your recurring expense \"" + expense.getDescription()
                    + "\" of ₹" + expense.getTotalAmount() + " is due soon.\nVisit: " + frontendUrl);
            mailSender.send(msg);
        } catch (Exception e) {
            log.warn("Failed to send reminder email: {}", e.getMessage());
        }
    }

    private String buildExpenseHtml(User user, Expense expense) {
        return """
            <html><body style='font-family:Inter,sans-serif;max-width:600px;margin:auto;background:#f8f9fa;padding:20px'>
            <div style='background:linear-gradient(135deg,#667eea,#764ba2);color:white;padding:24px;border-radius:12px 12px 0 0'>
              <h2 style='margin:0'>💰 New Expense Added</h2>
            </div>
            <div style='background:white;padding:24px;border-radius:0 0 12px 12px;box-shadow:0 4px 20px rgba(0,0,0,0.08)'>
              <p style='color:#666'>Hi <strong>%s</strong>,</p>
              <p><strong>%s</strong> added a new expense to your group:</p>
              <div style='background:#f8f9fa;padding:16px;border-radius:8px;border-left:4px solid #667eea;margin:16px 0'>
                <h3 style='margin:0 0 8px;color:#333'>%s</h3>
                <p style='margin:4px 0;color:#555'>Amount: <strong style='color:#667eea'>₹%s</strong></p>
                <p style='margin:4px 0;color:#555'>Category: %s</p>
              </div>
              <a href='%s' style='display:inline-block;background:linear-gradient(135deg,#667eea,#764ba2);color:white;padding:12px 24px;border-radius:8px;text-decoration:none;margin-top:16px'>View on SplitWise</a>
            </div>
            </body></html>
            """.formatted(user.getName(), expense.getPaidBy().getName(),
                    expense.getDescription(), expense.getTotalAmount(),
                    expense.getCategory(), frontendUrl);
    }

    private String buildPaymentHtml(Payment payment) {
        return """
            <html><body style='font-family:Inter,sans-serif;max-width:600px;margin:auto;background:#f8f9fa;padding:20px'>
            <div style='background:linear-gradient(135deg,#11998e,#38ef7d);color:white;padding:24px;border-radius:12px 12px 0 0'>
              <h2 style='margin:0'>✅ Payment Received</h2>
            </div>
            <div style='background:white;padding:24px;border-radius:0 0 12px 12px;box-shadow:0 4px 20px rgba(0,0,0,0.08)'>
              <p>Hi <strong>%s</strong>,</p>
              <p><strong>%s</strong> just paid you:</p>
              <div style='text-align:center;padding:24px;background:#f8f9fa;border-radius:8px;margin:16px 0'>
                <h1 style='color:#11998e;margin:0'>₹%s</h1>
              </div>
              <a href='%s' style='display:inline-block;background:linear-gradient(135deg,#11998e,#38ef7d);color:white;padding:12px 24px;border-radius:8px;text-decoration:none'>View on SplitWise</a>
            </div>
            </body></html>
            """.formatted(payment.getPayee().getName(), payment.getPayer().getName(),
                    payment.getAmount(), frontendUrl);
    }
}
