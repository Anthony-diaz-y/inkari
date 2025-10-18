import { Request, Response } from "express"
import { AuthEmail } from "../emails/AuthEmail"
import User from "../models/User"
import { checkPassword, hashPassword } from "../utils/auth"
import { generateJWT } from "../utils/jwt"
import { generateToken } from "../utils/token"


export class AuthController {

  static createAccount = async (req: Request, res: Response) => {

    const { email, password } = req.body

    const userExists = await User.findOne({
      where: {
        email
      }
    })

    if (userExists) {
      res.status(409).json({ error: 'Email ya registrado' })
      return
    }

    try {
      const user = new User(req.body)
      user.password = await hashPassword(password)
      user.token = generateToken()
      await user.save()

      await AuthEmail.sendConfirmationEmail({
        name: user.name,
        email: user.email,
        token: user.token
      })

      res.json('Cuenta creada')
    } catch (error) {
      console.log(error)
      res.status(500).json({ error: 'Hubo un error' })
    }

  }

  static confirmAccount = async (req: Request, res: Response) => {
    const { token } = req.body

    const user = await User.findOne({
      where: {
        token
      }
    })

    if (!user) {
      res.status(401).json({ error: 'Token no valido' })
      return
    }

    user.confirmed = true
    user.token = null
    await user.save()

    res.json('Cuenta confirmada')
  }

  static login = async (req: Request, res: Response) => {
    const { email, password } = req.body

    const user = await User.findOne({ // SELECT * FROM USER WHERE EMAIL = EMAIL
      where: {
        email
      }
    })

    if (!user) {
      res.status(404).json({ error: "Usuario no encontrado" }) // 404: Not found
      return
    }

    if (!user.confirmed) {
      res.status(403).json({ error: "La cuenta no ha sido confirmada" })
      return
    }

    const isPasswordCorrect = await checkPassword(password, user.password)

    if (!isPasswordCorrect) {
      res.status(401).json({ error: "Password incorrecto" })
      return
    }

    const token = generateJWT(user.id)

    res.json(token)
  }

  static forgotPassword = async (req: Request, res: Response) => {
    const { email } = req.body

    const user = await User.findOne({
      where: {
        email
      }
    })

    if (!user) {
      res.status(404).json({ error: "Usuario no encontrado" })
      return
    }

    user.token = generateToken()

    await user.save()

    await AuthEmail.sendPasswordResetToken({ name: user.name, email: user.email, token: user.token })

    res.json('Revisa tu email para instrucciones')
  }

  static validateToken = async (req: Request, res: Response) => {
    const { token } = req.body

    const tokenExists = await User.findOne({
      where: {
        token
      }
    })

    if (!tokenExists) {
      res.status(404).json({ error: 'Token no valido' })
      return
    }

    res.json('Token valido')

  }

  static resetPasswordWithToken = async (req: Request, res: Response) => {
    const { token } = req.params
    const { password } = req.body

    const user = await User.findOne({
      where: {
        token
      }
    })

    if (!user) {
      res.status(404).json({ error: 'Token no valido' })
      return
    }

    user.password = await hashPassword(password)
    user.token = null

    await user.save()

    res.json('Password reestablecido correctamente')
  }

  static user = async (req: Request, res: Response) => {
    res.json(req.user)
  }

  static updateCurrentUserPassword = async (req: Request, res: Response) => {
    const { current_password, new_password } = req.body
    const { id } = req.user

    const user = await User.findByPk(id)

    const isPasswordCorrect = await checkPassword(current_password, user.password)

    if (!isPasswordCorrect) {
      res.status(401).json({ error: "El password actual es incorrecto" })
      return
    }

    user.password = await hashPassword(new_password)

    await user.save()

    res.json('El password se modifico correctamente')
  }

  static checkPassword = async (req: Request, res: Response) => {
    const { password } = req.body
    const { id } = req.user

    const user = await User.findByPk(id)

    const isPasswordCorrect = await checkPassword(password, user.password)

    if (!isPasswordCorrect) {
      res.status(401).json({ error: "El password actual es incorrecto" })
      return
    }

    res.json('Password Correcto')
  }
}