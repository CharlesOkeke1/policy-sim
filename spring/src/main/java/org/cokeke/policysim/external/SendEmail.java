package org.cokeke.policysim.external;

import java.util.List;
import java.util.Map;

import org.cokeke.policysim.exceptions.EmailSendException;
import org.cokeke.policysim.security.EnvConfig;

import io.mailtrap.client.MailtrapClient;
import io.mailtrap.config.MailtrapConfig;
import io.mailtrap.factory.MailtrapClientFactory;
import io.mailtrap.model.request.emails.Address;
import io.mailtrap.model.request.emails.MailtrapMail;

public class SendEmail {
    private static final String TOKEN = EnvConfig.get("MAILTRAP_API_TOKEN");
    private static final String SUPPORT_EMAIL = EnvConfig.get("SUPPORT_EMAIL");
    private static final MailtrapConfig config = new MailtrapConfig.Builder()
            .token(TOKEN)
            .build();
    private static final MailtrapClient client = MailtrapClientFactory.createMailtrapClient(config);

    public static void contactSupoort(
        String senderEmail, 
        String title,
        String subject,
        String content
    ) {        
        final MailtrapMail mail = MailtrapMail.builder()
            .from(new Address(SUPPORT_EMAIL, "PolicySim Support"))
            .to(List.of(new Address(SUPPORT_EMAIL)))
            .replyTo(new Address(senderEmail, title))
            .subject(subject)
            .text(content)
            .category("Support")
            .build();

        try {
            System.out.println(client.send(mail));
        } catch (Exception e) {
            System.out.println(e);
            throw new EmailSendException(e.getMessage());
        }
    
    }

    public static void signUp(
        String userEmail, 
        String userName
    ) {        
        final MailtrapMail mail = MailtrapMail.builder()
            .from(new Address(SUPPORT_EMAIL, "PolicySim Support"))
            .to(List.of(new Address(userEmail)))
            .templateUuid(EnvConfig.get("MAILTRAP_SIGNUP_TEMPLATE"))
            .templateVariables(Map.of(
                "first_name", userName
            ))
            .build();

        try {
            System.out.println(client.send(mail));
        } catch (Exception e) {
            System.out.println(e);
            throw new EmailSendException(e.getMessage());
        }
    
    }

    public static void resetPassword(
        String userEmail, 
        String resetUrl, 
        String userName,
        String expiresIn
    ) {        
        final MailtrapMail mail = MailtrapMail.builder()
            .from(new Address(SUPPORT_EMAIL, "PolicySim Support"))
            .to(List.of(new Address(userEmail)))
            .templateUuid(EnvConfig.get("MAILTRAP_RESET_PASSWORD_TEMPLATE"))
            .templateVariables(Map.of(
                "first_name", userName,
                "expires_in", expiresIn,
                "reset_url", resetUrl
            ))
            .build();

        try {
            System.out.println(client.send(mail));
        } catch (Exception e) {
            System.out.println(e);
            throw new EmailSendException(e.getMessage());
        }
    }

    public static void confirmResetPassword(
        String userEmail, 
        String userName,
        String device,
        String location,
        String changedAt
    ) {        
        final MailtrapMail mail = MailtrapMail.builder()
            .from(new Address(SUPPORT_EMAIL, "PolicySim Support"))
            .to(List.of(new Address(userEmail)))
            .templateUuid(EnvConfig.get("MAILTRAP_PASSWORD_CHANGE_SUCCESS_TEMPLATE"))
            .templateVariables(Map.of(
                "first_name", userName,
                "device", device,
                "location", location,
                "changed_at", changedAt
            ))
            .build();

        try {
            System.out.println(client.send(mail));
        } catch (Exception e) {
            System.out.println(e);
            throw new EmailSendException(e.getMessage());
        }
    }

    public static void deleteAccount(
        String userEmail, 
        String firstname,
        String userName,
        String restore_until,
        String changedAt
    ) {        
        final MailtrapMail mail = MailtrapMail.builder()
            .from(new Address(SUPPORT_EMAIL, "PolicySim Support"))
            .to(List.of(new Address(userEmail)))
            .templateUuid(EnvConfig.get("MAILTRAP_ACCOUNT_DELETED_TEMPLATE"))
            .templateVariables(Map.of(
                "first_name", firstname,
                "username", userName,
                "deleted_at", changedAt,
                "restore_until", restore_until
            ))
            .build();

        try {
            System.out.println(client.send(mail));
        } catch (Exception e) {
            System.out.println(e);
            throw new EmailSendException(e.getMessage());
        }
    }
}