import dotenv from "dotenv"
dotenv.config()

if(!process.env.MONGO_URI){
    throw new Error("MONGO_URI is not defined in the .env file")
}

if(!process.env.JWT_SECRET){
    throw new Error("JWT_SECRET is not defined in the .env file")
}

if(!process.env.GOOGLE_CLIENT_ID)
{
    throw new Error("GOOGLE_CLIENT_ID is not defined in the .env file")
}

if(!process.env.GOOGLE_CLIENT_SECRET)
{
    throw new Error("GOOGLE_CLIENT_SECRET is not defined in the .env file")
}

if(!process.env.IMAGEKIT_PRIVATE_KEY)
{
    throw new Error("IMAGEKIT_PRIVATE_KEY is not defined in the .env file")
}

if(!process.env.REDIS_HOST)
{
    throw new Error("REDIS_HOST is not defined in the .env file")
}

if(!process.env.REDIS_PORT)
{
    throw new Error("REDIS_PORT is not defined in the .env file")
}

if(!process.env.REDIS_USERNAME)
{
    throw new Error("REDIS_USERNAME is not defined in the .env file")
}

if(!process.env.REDIS_PASSWORD)
{
    throw new Error("REDIS_PASSWORD is not defined in the .env file")
}

if (process.env.REDIS_TLS === undefined) {
    throw new Error("REDIS_TLS is not defined in the .env file");
}

if(!process.env.SMTP_REFRESH_TOKEN)
{
    throw new Error("Google SMTP Refresh token is not defined in the .env file")
}

if(!process.env.SMTP_CLIENT_SECRET)
{
    throw new Error("Google SMTP Refresh token is not defined in the .env file")
}

if(!process.env.SMTP_CLIENT_ID)
{
    throw new Error("Google SMTP Refresh token is not defined in the .env file")
}

if(!process.env.SMTP_EMAIL)
{
    throw new Error("Google SMTP Refresh token is not defined in the .env file")
}

if(!process.env.OTP_SECRET)
{
    throw new Error("OTP service key is not defined in the .env file ")
}


export const config ={
    mongoURI: process.env.MONGO_URI,
    jwtSecret: process.env.JWT_SECRET,
    GOOGLE_CLIENT_ID:process.env.GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET:process.env.GOOGLE_CLIENT_SECRET,
    IMAGEKIT_PRIVATE_KEY:process.env.IMAGEKIT_PRIVATE_KEY,
    REDIS_HOST:process.env.REDIS_HOST,
    REDIS_PORT: Number(process.env.REDIS_PORT),
    REDIS_USERNAME:process.env.REDIS_USERNAME,
    REDIS_PASSWORD:process.env.REDIS_PASSWORD,
    REDIS_TLS:process.env.REDIS_TLS,
    SMTP_REFRESH_TOKEN:process.env.SMTP_REFRESH_TOKEN,
    SMTP_CLIENT_SECRET:process.env.SMTP_CLIENT_SECRET,
    SMTP_CLIENT_ID:process.env.SMTP_CLIENT_ID,
    SMTP_EMAIL:process.env.SMTP_EMAIL,
    OTP_SECRET:process.env.OTP_SECRET


}