import { transporter } from "../config/nodemailer.js"

export const sendEmails= async({to,subject,html})=>{
    try {
        const info = await transporter.sendMail({
            from:process.env.SMTP_FROM,
            to:to,
            subject:subject,
            html:html
        })
        console.log("Info send emails : ",info)
    } catch (error) {
          console.error("Error while sending mail:", error);
    }
}