export default function handler(req, res) {
  res.status(200).json({
    default_lang: 'pt-BR',
    allow_guest: true,
    invite_only: false,
    signed_in: false,
    password_login: true,
    gzip_body: false,
  })
}
