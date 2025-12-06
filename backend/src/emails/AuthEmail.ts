import { transport } from "../config/nodemailer"

type EmailType = {
  name: string
  email: string
  token: string
}

export class AuthEmail {
  static sendConfirmationEmail = async (user: EmailType) => {
    const email = await transport.sendMail({
      from: 'Inkari <no-reply@inkari.shop>',
      to: user.email,
      subject: 'Inkari - Confirma tu cuenta',
      html: `
        <p>Hola ${user.name}, has creado tu cuenta en Inkari, ya esta casi lista</p>
        <p>Visita el siguiente enlace:</p>
        <a href="${process.env.FRONTEND_URL}/auth/confirm-account">Confirma Cuenta</a>
        <p>e ingresa el codigo: <b>${user.token}</b></p>
      `
    })
  }

  static sendPasswordResetToken = async (user: EmailType) => {
    const email = await transport.sendMail({
      from: 'Inkari <no-reply@inkari.shop>',
      to: user.email,
      subject: 'Inkari - Reestrablece tu password',
      html: `
        <p>Hola ${user.name}, has solicitado reestablecer tu password</p>
        <p>Visita el siguiente enlace:</p>
        <a href="${process.env.FRONTEND_URL}/auth/new-password">Reestablecer password</a>
        <p>e ingresa el codigo: <b>${user.token}</b></p>
      `
    })
  }
}