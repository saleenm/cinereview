import { SITE_URL } from '@/lib/site'

export const GET = () => Response.redirect(`${SITE_URL}/og.png`, 302)
