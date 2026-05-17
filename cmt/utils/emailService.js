const nodemailer = require('nodemailer');

// Keep a reference to the transporter so we can initialize it lazily if using a test account
let transporter = null;

const getTransporter = async () => {
    if (transporter) return transporter;

    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
        // Use real credentials if provided
        transporter = nodemailer.createTransport({
            service: 'gmail', // Change if using another provider
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });
        console.log('Initialized email service with real credentials.');
    } else {
        // Fallback to Ethereal test account
        console.log('Email credentials not found in .env. Creating Ethereal test account...');
        const testAccount = await nodemailer.createTestAccount();
        transporter = nodemailer.createTransport({
            host: "smtp.ethereal.email",
            port: 587,
            secure: false, // true for 465, false for other ports
            auth: {
                user: testAccount.user, // generated ethereal user
                pass: testAccount.pass, // generated ethereal password
            },
        });
        console.log('Ethereal test account created successfully.');
    }
    return transporter;
};

/**
 * Sends a registration confirmation email to the user.
 * @param {string} userEmail - The email address of the user
 * @param {string} userName - The name of the user
 * @param {object} event - The event object (should contain title, date, venue at least)
 * @param {object} registrationData - The registration specifics (studentId, etc.)
 */
const sendRegistrationEmail = async (userEmail, userName, event, registrationData) => {
    try {
        const mailTransporter = await getTransporter();

        const formattedDate = new Date(event.date).toLocaleDateString() + ' at ' + new Date(event.date).toLocaleTimeString();

        const mailOptions = {
            from: `"Campus Event Portal" <${process.env.EMAIL_USER || 'test@example.com'}>`,
            to: userEmail,
            subject: `Registration Confirmation for ${event.title}`,
            text: `Hi ${userName},

Thank you for registering for ${event.title}!

Here are your registration details:
Event: ${event.title}
Date & Time: ${formattedDate}
Venue: ${event.venue}
Student ID: ${registrationData.studentId}
Department: ${registrationData.department}
Year: ${registrationData.year}

We look forward to seeing you there!

Best regards,
Campus Event Portal Team`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2>Registration Confirmation</h2>
                    <p>Hi <strong>${userName}</strong>,</p>
                    <p>Thank you for registering for <strong>${event.title}</strong>!</p>
                    
                    <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
                        <h3 style="margin-top: 0;">Event Details</h3>
                        <p><strong>Event:</strong> ${event.title}</p>
                        <p><strong>Date & Time:</strong> ${formattedDate}</p>
                        <p><strong>Venue:</strong> ${event.venue}</p>
                    </div>

                    <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
                        <h3 style="margin-top: 0;">Registration Details</h3>
                        <p><strong>Student ID:</strong> ${registrationData.studentId}</p>
                        <p><strong>Department:</strong> ${registrationData.department}</p>
                        <p><strong>Year:</strong> ${registrationData.year}</p>
                        <p><strong>College:</strong> ${registrationData.collegeName}</p>
                    </div>
                    
                    <p>We look forward to seeing you there!</p>
                    <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
                    <p style="font-size: 12px; color: #666;">This is an automated message from the Campus Event Portal Team. Please do not reply directly to this email.</p>
                </div>
            `
        };

        const info = await mailTransporter.sendMail(mailOptions);
        console.log('Registration email sent: %s', info.messageId);
        
        // Detailed log with preview link for Ethereal email
        if (!process.env.EMAIL_USER) {
            console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
        }
        
        return true;
    } catch (error) {
        console.error('Error sending registration email:', error);
        return false;
    }
};

module.exports = {
    sendRegistrationEmail
};
