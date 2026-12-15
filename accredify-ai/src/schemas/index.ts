import {z} from 'zod'
import {isVvceEmail} from '../utils'
import {VVCE_EMAIL_DOMAIN} from '../config'
export const emailField=z.string().min(1,'Email is required').refine(isVvceEmail,`Use your official VVCE email (@${VVCE_EMAIL_DOMAIN}). Personal and other-institution emails are not allowed.`)
export const loginSchema=z.object({email:emailField,password:z.string().min(1,'Password is required'),remember:z.boolean().optional()})
export const staffSchema=z.object({name:z.string().min(2,'Enter full name'),email:emailField,dept:z.string().min(2,'Enter a department')})
