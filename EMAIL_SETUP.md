# Email notifications setup

This version of your girlfriend-question website sends you an email when the final YES or NO answer is selected.

## 1. Create an EmailJS account
1. Go to https://www.emailjs.com/ and create a free account.
2. Add an Email Service and connect the mailbox you want the notification sent to.
3. Create an Email Template.

## 2. Configure the email template
Set the template's **To Email** field to `{{to_email}}`.
Use this as the message body:

A response was submitted on your girlfriend-question website.

Answer: {{answer}}
Her name: {{her_name}}
Date and time: {{date_time}}
Website: {{page_url}}

Save the template.

## 3. Add your EmailJS values
Open `index.html`. In the `window.CONFIG` block, replace:
- `YOUR_EMAILJS_PUBLIC_KEY`
- `YOUR_EMAILJS_SERVICE_ID`
- `YOUR_EMAILJS_TEMPLATE_ID`
- `YOUR_EMAIL_ADDRESS`

Use the Public Key from your EmailJS account, the Service ID from your email service, and the Template ID from your template. `YOUR_EMAIL_ADDRESS` is the inbox where you want to receive notifications.

## 4. Deploy and test
Upload all three files (`index.html`, `script.js`, `style.css`) to your website host. Test both final answers using the published HTTPS website.

Important:
- The email is sent only when a final answer is selected. The first few NO-button dodges do not send an email.
- Do not put your email account password or any private API key in the website.
- EmailJS's public key is designed for browser use. Enable the provider's available domain/origin restrictions and abuse protections.
- A website opened as a local file may be restricted by browser/network settings; test from the deployed website.
- The visitor needs an internet connection. Email delivery can fail, so check the browser console and EmailJS dashboard if no email arrives.
