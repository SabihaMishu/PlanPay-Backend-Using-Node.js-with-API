const sgMail = require('@sendgrid/mail');

const sendEmail = async (options) => {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);

  const msg = {
    to: options.email,
    from: process.env.DEFAULT_FROM_EMAIL, // Updated from DEFAULT_FROM_EMAIL
    subject: options.subject,
    text: options.message,
    html: options.html,
  };

  try {
    await sgMail.send(msg);
  } catch (error) {
    console.error('SendGrid error:', error.response ? error.response.body : error.message);
    throw new Error('Email sending failed');
  }
};

module.exports = sendEmail;